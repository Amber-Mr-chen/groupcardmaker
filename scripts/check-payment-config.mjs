import assert from 'node:assert/strict';
import { accountsApi } from '../backend/accounts.mjs';

const request = (path, env) => accountsApi(new Request(`https://example.invalid/api/pay/${path}`), env);
for (const [environment, mode, prefix] of [['preview','test','PAYMENT_TEST_'],['production','live','PAYMENT_']]) {
  const env = { SHIPSITE_ENVIRONMENT: environment, SHIPSITE_PROJECT_ID: 'fixture', WAFFO_STORE_ID: 'fixture-store' };
  const other = prefix === 'PAYMENT_' ? 'PAYMENT_TEST_' : 'PAYMENT_';
  env[other+'MERCHANT_ID'] = 'other';
  env[other+'PRIVATE_KEY'] = 'other';
  for (const field of ['MERCHANT_ID','PRIVATE_KEY']) {
    assert.equal((await (await request('status',env)).json()).keysBound, false);
    env[prefix+field] = 'fixture-only';
  }
  const status = await request('status',env);
  assert.equal(status.headers.get('Cache-Control'),'no-store');
  assert.deepEqual(await status.json(), {keysBound:true,mode,project:'fixture',products:{},ready:false});
  assert.equal((await (await request('plan',env)).json()).billing_ready,false);
  for (const plan of ['single','team','team-annual']) {
    const result = await request(`checkout?plan=${plan}`,env);
    assert.equal(result.status,503);
    assert.equal(result.headers.has('Location'),false);
  }
}
