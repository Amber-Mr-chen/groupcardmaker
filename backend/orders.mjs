export const tiers = {
  single: { cents: 499, period: 'once' },
  team: { cents: 2245, period: 'month' },
  'team-annual': { cents: 22450, period: 'year' }
};

export function configuration(env) {
  const live = env.SHIPSITE_ENVIRONMENT === 'production';
  const merchantId = (live ? env.PAYMENT_MERCHANT_ID : env.PAYMENT_TEST_MERCHANT_ID)?.trim();
  const privateKey = (live ? env.PAYMENT_PRIVATE_KEY : env.PAYMENT_TEST_PRIVATE_KEY)?.replace(/\\n/g,'\n').trim();
  const products = {};
  // Only provision verified project/store products in the corresponding environment.
  for (const tier of Object.keys(tiers)) {
    const id = env['WAFFO_PRODUCT_' + tier.toUpperCase().replaceAll('-', '_')]?.trim();
    if (id) products[tier] = id;
  }
  const keysBound = Boolean(merchantId && privateKey);
  return {
    mode: live ? 'live' : 'test', project: env.SHIPSITE_PROJECT_ID,
    store: env.WAFFO_STORE_ID, merchantId, privateKey, products, keysBound,
    // Credentials alone cannot enable sales before verified fulfillment is connected.
    ready: false
  };
}

export function checkoutSelection(config, url) {
  const tier = url.searchParams.get('plan');
  if (!Object.hasOwn(tiers,tier) || url.searchParams.getAll('plan').length !== 1) throw Error('unknown_plan');
  const {period, cents} = tiers[tier];
  for (const name of ['period','interval']) {
    if (url.searchParams.getAll(name).some(value => value !== period)) throw Error('wrong_interval');
  }
  const product = config.products[tier];
  if (!product) throw Error('missing_price');
  return {tier, period, cents, product};
}

export async function saveOrder(db, config, buyer, tier, product) {
  if (!buyer || !product || !Object.hasOwn(tiers,tier)) throw Error('Invalid order');
  const id = crypto.randomUUID();
  const {period,cents} = tiers[tier];
  await db.prepare(`INSERT INTO checkout_orders
    (id,buyer,project,store,mode,tier,period,cents,currency,product,created_at)
    VALUES (?,?,?,?,?,?,?,?,'USD',?,?)`).bind(id,buyer,config.project,config.store,
      config.mode,tier,period,cents,product,Date.now()).run();
  return id;
}

// Only accept a normalized snapshot read from the provider, never browser input.
export async function settle(db, config, buyer, order, snapshot) {
  if (!order || !buyer || order.buyer !== buyer || !snapshot ||
      order.store !== config.store || order.mode !== config.mode || order.project !== config.project ||
      !order.provider_order || !Object.hasOwn(tiers,order.tier) ||
      order.cents !== tiers[order.tier].cents || order.period !== tiers[order.tier].period ||
      order.currency !== 'USD' || snapshot.status !== 'paid' || snapshot.discount !== 0 ||
      snapshot.refunded !== 0 || !Number.isSafeInteger(snapshot.paid_at) || snapshot.paid_at <= 0 ||
      (order.period !== 'once' && (!Number.isSafeInteger(snapshot.paid_until) || snapshot.paid_until <= Date.now())) ||
      ['id','project','store','mode','tier','period','cents','currency','product','provider_order'].some(k=>snapshot[k] !== order[k])) return false;
  const [result] = await db.batch([
    db.prepare(`UPDATE checkout_orders SET state='paid',paid_at=?,paid_until=?
      WHERE id=? AND buyer=? AND provider_order=? AND state='pending'`).bind(snapshot.paid_at,
        order.period==='once'?null:snapshot.paid_until,order.id,buyer,order.provider_order),
    db.prepare(`INSERT OR IGNORE INTO checkout_events(store,mode,provider_order,kind,cents)
      SELECT store,mode,provider_order,'purchase',cents FROM checkout_orders WHERE id=? AND state='paid'`).bind(order.id)
  ]);
  return result.meta.changes === 1;
}
