import assert from 'node:assert/strict';
import {accountsApi} from '../backend/accounts.mjs';

// Offline only: the wrong environment's keys must never enable payments.
for (const preview of [true,false]) {
  const env={SHIPSITE_ENVIRONMENT:preview?'preview':'production',SHIPSITE_PROJECT_ID:'fixture',WAFFO_STORE_ID:'fixture'};
  const get=path=>accountsApi(new Request(`https://example.invalid/api/pay/${path}`,{headers:{Accept:'application/json'}}),env);
  for(const test of [!preview,preview]) {
    const prefix=test?'PAYMENT_TEST_':'PAYMENT_';
    env[prefix+'MERCHANT_ID']='offline-merchant';
    env[prefix+'PRIVATE_KEY']='offline-key';
    const status=await (await get('status')).json();
    assert.equal(status.keysBound,test===preview);
    assert.equal(status.mode,test!==preview?'setup':preview?'test':'live');
    assert.equal(status.project,'fixture');
    assert.deepEqual(status.products,{});
    assert.equal(status.ready,false);
    assert.equal(JSON.stringify(status).includes('offline-'),false);
    assert.equal((await (await get('plan')).json()).billing_ready,false);
    const checkout=await get('checkout?plan=single');
    assert.equal(checkout.status,503);
    assert.equal((await checkout.json()).error,status.reason);
  }
}
