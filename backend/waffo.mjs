// Credential presence is not evidence of a verified catalog. Never fall back
// across environments, even if a Worker happens to have both pairs bound.
export function waffoConfig(env) {
  const live = env.SHIPSITE_ENVIRONMENT === 'production';
  const test = env.SHIPSITE_ENVIRONMENT === 'preview';
  const merchant = live ? env.PAYMENT_MERCHANT_ID : test ? env.PAYMENT_TEST_MERCHANT_ID : undefined;
  const key = live ? env.PAYMENT_PRIVATE_KEY : test ? env.PAYMENT_TEST_PRIVATE_KEY : undefined;
  const keysBound = Boolean(merchant?.trim() && key?.trim());
  const project = env.SHIPSITE_PROJECT_ID;
  const store = env.WAFFO_STORE_ID;
  const products = {};
  const ready = Boolean(keysBound && project && store && products.single && products.team && products['team-annual']);
  return {merchant, key, store, status: {keysBound, mode: live ? 'live' : test ? 'test' : 'setup', project, products, ready}};
}
