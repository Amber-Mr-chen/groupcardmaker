import { cardsApi } from "./backend/cards.mjs";
import { DatabaseSync } from "node:sqlite";
import fs from "node:fs";
import assert from "node:assert/strict";
const db = new DatabaseSync(":memory:");
for (const m of ["0001_cards", "0004_studio_records"])
  db.exec(fs.readFileSync("./migrations/" + m + ".sql", "utf8"));
const DB = {
  prepare(sql) {
    const q = db.prepare(sql);
    return {
      bind(...args) {
        return {
          run() {
            const r = q.run(...args);
            return { meta: { changes: r.changes } };
          },
          first() {
            return q.get(...args);
          },
          all() {
            return { results: q.all(...args) };
          },
        };
      },
    };
  },
  batch: async (jobs) => jobs.map((j) => j.run()),
};
const env = { DB, SHIPSITE_ENVIRONMENT: "production" };
const req = (path, method, body, token, ip) =>
  new Request("https://groupcardmaker.online" + path, {
    method,
    headers: {
      "Content-Type": "application/json",
      "CF-Connecting-IP": ip || "qa",
      Authorization: token ? "Bearer " + token : "",
      "Idempotency-Key": crypto.randomUUID(),
    },
    body: body && JSON.stringify(body),
  });
const go = (p, m, b, t, i) => cardsApi(req(p, m, b, t, i), env);
let r = await go("/api/cards", "POST", {
  recipient: "Alex",
  cover: "riviera",
  prompt: "",
  funding: "free",
});
assert.equal(r.status, 200);
let c = await r.json(),
  s = c.signing_link.split("#")[1],
  a = c.management_link.split("#")[1];
for (let i = 0; i < 75; i++) {
  let x = await go(
    "/api/cards/sign",
    "POST",
    { name: "Guest " + i, message: "Good luck" },
    s,
    "guest-" + i,
  );
  assert.equal(x.status, 200);
}
let g = await go("/api/cards/sign", "GET", null, s, "guest-76");
assert.equal((await g.json()).status, "open");
let m = await go("/api/cards/manage", "GET", null, a, "organizer");
assert.equal((await m.json()).capacity, null);
let p = await go(
  "/api/cards/manage",
  "POST",
  { action: "publish", confirmed: true },
  a,
  "organizer",
);
assert.equal(p.status, 200);
const snapshot=(await (await go('/api/cards/manage','GET',null,a)).json()).messages;
assert.equal(new Set(snapshot.map(m=>m.name)).size,75);
assert.equal((await go('/api/cards/manage','GET',null,s)).status,404);
assert.equal((await go('/api/cards/sign','POST',{name:'late',message:'late'},s)).status,409);
const make=async cover=>{const request=req('/api/cards','POST',{recipient:'Jamie',cover,funding:'free'});request.headers.set('Cookie','gcm_visitor=same');return cardsApi(request,env)};
const cards=await Promise.all(['meadow','orbit13','riviera'].map(make));
assert(cards.every(c=>c.ok));
assert.equal((await make('warm')).status,400);
const old=await cards[0].json();
db.exec("UPDATE cards SET tier='free',capacity=1,cover='orbit' WHERE cover='meadow'");
const oldSign=old.signing_link.split('#')[1];
assert.equal((await go('/api/cards/sign','POST',{name:'Legacy',message:'Safe'},oldSign)).status,200);
assert.equal((await go('/api/cards/sign','POST',{name:'Extra',message:'Limit'},oldSign)).status,409);
assert.equal((await (await go('/api/cards/manage','GET',null,old.management_link.split('#')[1])).json()).cover,'orbit');
console.log('3 simultaneous cards, snapshot, role separation, late signature, legacy cover and limit passed');
console.log(
  "new free card, 75 signatures, unlimited status and publish passed",
);
