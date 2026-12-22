export const tiers = {
  single: { cents:499, period:'once' },
  team: { cents:2245, period:'month' },
  'team-annual': { cents:22450, period:'year' }
};

export function paymentConfig(env) {
  const live = env.SHIPSITE_ENVIRONMENT === 'production';
  const merchantId = live ? env.PAYMENT_MERCHANT_ID : env.PAYMENT_TEST_MERCHANT_ID;
  const privateKey = live ? env.PAYMENT_PRIVATE_KEY : env.PAYMENT_TEST_PRIVATE_KEY;
  return {merchantId, privateKey: privateKey?.replace(/\\n/g,'\n'), mode:live?'live':'test',
    keysBound:Boolean(merchantId && privateKey), project:env.SHIPSITE_PROJECT_ID, store:env.WAFFO_STORE_ID};
}
// No product mappings can be enabled until the site's Waffo store and
// prices have been verified. Bound credentials alone do not enable sales.
export function paymentStatus(env) {
  const { keysBound, mode, project, store } = paymentConfig(env);
  const products = [];
  return { keysBound, mode, project, products,
    ready: Boolean(keysBound && project && store && products.length) };
}
