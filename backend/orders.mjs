export const tiers = {
  single: { cents: 499, period: 'once' },
  team: { cents: 2245, period: 'month' },
  'team-annual': { cents: 22450, period: 'year' }
};

export function configuration(env) {
  const live = env.SHIPSITE_ENVIRONMENT === 'production';
  const prefix = live ? 'PAYMENT_' : 'PAYMENT_TEST_';
  return {
    mode: live ? 'live' : 'test', project: env.SHIPSITE_PROJECT_ID,
    store: env.WAFFO_STORE_ID, merchantId: env[prefix+'MERCHANT_ID'],
    privateKey: env[prefix+'PRIVATE_KEY']?.replace(/\\n/g,'\n').trim()
  };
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
