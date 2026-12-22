import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {accountsApi} from '../backend/accounts.mjs';

// Exercise the handler offline, with two tabs sharing a browser cookie jar.
const db = new DatabaseSync(':memory:');
for (const migration of ['0002_accounts','0003_user_picture']) {
  db.exec(readFileSync(`migrations/${migration}.sql`, 'utf8'));
}
const env = {
  GOOGLE_CLIENT_ID:'fixture', GOOGLE_CLIENT_SECRET:'fixture',
  DB:{prepare(sql){
    const stmt = db.prepare(sql);
    return {bind:(...args)=>({first:()=>stmt.get(...args),run:()=>stmt.run(...args)})};
  }}
};
let exchanges = 0;
globalThis.fetch = async url => {
  if (url.endsWith('/token')) {
    exchanges++;
    return Response.json({access_token:'fixture'});
  }
  return Response.json({sub:'fixture',email_verified:true,email:'test@example.com'});
};
for (const order of [[0,1],[1,0]]) {
  const jar = new Map(), states = [];
  async function call(path) {
    const Cookie = [...jar].map(([k,v])=>`${k}=${v}`).join('; ');
    const res = await accountsApi(new Request(`https://example.com/api/auth/google/${path}`,{headers:{Cookie}}),env);
    for (const line of res.headers.getSetCookie()) {
      const [key,value] = line.split(';')[0].split('=');
      if (value) jar.set(key,value); else jar.delete(key);
    }
    return res;
  }
  for (let i=0;i<2;i++) {
    const res = await call(`start?returnTo=/card${i}`);
    states.push(new URL(res.headers.get('location')).searchParams.get('state'));
  }
  for (const i of order) {
    const res = await call(`callback?code=fixture&state=${states[i]}`);
    assert.equal(res.headers.get('location'),`https://example.com/card${i}`);
  }
}
assert.equal(exchanges,4);
assert.equal(db.prepare('SELECT count(*) AS n FROM auth_states').get().n,0);
db.close();
