// Exercise the production bridge offline. No request leaves the test.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import ts from 'typescript';
const config = JSON.parse(readFileSync('lib/site-config.json','utf8'));
const code = ts.transpileModule(readFileSync('components/Analytics.tsx','utf8'), {compilerOptions:{module:ts.ModuleKind.CommonJS, target:ts.ScriptTarget.ES2022, jsx:ts.JsxEmit.ReactJSX}}).outputText;
const location = new URL('https://groupcardmaker.online/?privateQuery#privateToken');
const calls = [], window = new EventTarget(), exports = {};
let consent = null, permitted = true;
const modules = {
  react:{useEffect:f=>f()}, 'next/navigation':{usePathname:()=>location.pathname},
  '../lib/site-config.json':{__esModule:true,default:config}, 'react/jsx-runtime':{},
  '../lib/shipsite-events':{mayReport:()=>permitted,allowMeasurement(){},pageView(){}}
};
const storage = {getItem:()=>consent,removeItem(){}};
runInNewContext(code,{require:id=>modules[id],exports,process:{env:{NEXT_PUBLIC_BUILD_ENV:'production'}},window,location,localStorage:storage,sessionStorage:storage,document:{referrer:'https://example.org/privateRef'},crypto,URL,URLSearchParams,fetch:async(url,init)=>{if(String(url).startsWith('https:'))calls.push([String(url),init]);}});
const sync = () => window.dispatchEvent(new Event('gcm-choice'));
exports.default(); exports.homeCreated();
consent='deny'; sync(); exports.homeCreated();
consent='allow'; permitted=false; sync(); exports.homeCreated();
assert.equal(calls.length,0);
permitted=true; sync(); sync(); window.dispatchEvent(new Event('pageshow'));
assert.equal(calls.length,2);
exports.homeCreated();
assert.equal(calls.length,4);
location.pathname='/pricing/'; sync(); sync(); exports.homeCreated();
for(const path of ['/sign/','/manage/','/receive/','/card/','/contact/']) { location.pathname=path; sync(); exports.homeCreated(); }
consent='deny'; location.pathname='/'; sync(); exports.homeCreated();
assert.equal(calls.length,6);
for(const [index,name] of ['pageview','card_created','pageview'].entries()) {
  const ga = new URL(calls[index*2][0]).searchParams;
  const event = JSON.parse(calls[index*2+1][1].body);
  assert.equal(ga.get('en'),name==='pageview'?'page_view':name);
  assert.equal(event.name,name);
  assert.equal(event.url,index===2?'https://groupcardmaker.online/pricing/':'https://groupcardmaker.online/');
  assert.equal(ga.get('dl'),event.url);
}
for(const [,init] of calls){assert.equal(init.credentials,'omit');assert.equal(init.referrerPolicy,'no-referrer');}
assert.doesNotMatch(JSON.stringify(calls),/private|shipsite_project/i);
console.log('Public counts: consent, privacy, route isolation and deduplication passed');

// Check the first-party sink independently of the external analytics bridge.
const {accountsApi} = await import('../backend/accounts.mjs');
const rows = [];
const DB = {prepare:()=>({bind:(...values)=>({run:async()=>rows.push(values)})})};
for (const [name, entrance, expected] of [
  ['page_view', true, {entrance:true}], ['page_view', false, {}], ['export', true, {}]
]) {
  const request = new Request('https://example.org/api/_site/events', {
    method:'POST', body:JSON.stringify({name,path:'/',props:{entrance,recipient:'Private'}})
  });
  assert.equal((await accountsApi(request,{DB})).status,200);
  const [id,event,path,props] = rows.pop();
  assert.match(id,/^evt_[a-f0-9]{16}$/);
  assert.equal(event,name);
  assert.equal(path,'/');
  assert.deepEqual(JSON.parse(props),expected);
}
