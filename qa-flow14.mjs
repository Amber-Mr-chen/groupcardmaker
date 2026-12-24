import { createRequire } from "node:module";
import { cardsApi } from "./backend/cards.mjs";
import { DatabaseSync } from "node:sqlite";
import fs from "node:fs";
import assert from "node:assert/strict";
import demo from "./studio13/demo.mjs";
const { chromium } = createRequire(import.meta.url)("playwright"),
  live = process.argv.includes("--live"),
  base = "https://groupcardmaker.online";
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
const browser = await chromium.launch({ args: ["--no-sandbox"] });
let errors = [];
async function page(width) {
  const p = await browser.newPage({
    viewport: { width, height: 880 },
    serviceWorkers: "block",
  });
  p.setDefaultTimeout(6000);
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("console", (m) => {
    if (m.type() === "error" && m.text().includes("Content Security"))
      console.log(m.text().slice(0, 110));
  });
  await p.route("**/*", async (r) => {
    const q = r.request(),
      u = new URL(q.url()),
      path = u.pathname;
    if (u.origin !== base) return r.abort();
    if (path.startsWith("/api/cards")) {
      const res = await cardsApi(
        new Request(u, {
          method: q.method(),
          headers: await q.allHeaders(),
          body: q.postData(),
        }),
        { DB },
      );
      if (!res.ok) console.log(path, res.status);
      return r.fulfill({
        status: res.status,
        headers: Object.fromEntries(res.headers),
        body: await res.text(),
      });
    }
    if (path.startsWith("/api/") || q.method() !== "GET")
      return r.fulfill({ json: { ok: true } });
    if (live) return r.continue();
    if (path.startsWith("/keepsake/")) {
      let d = demo.fetch(new Request(u));
      return r.fulfill({
        headers: Object.fromEntries(d.headers),
        body: await d.text(),
      });
    }
    let f = "dist" + path + (path.endsWith("/") ? "index.html" : "");
    return fs.existsSync(f) ? r.fulfill({ path: f }) : r.abort();
  });
  return p;
}
async function fit(p) {
  assert(
    await p.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth + 1,
    ),
    p.url().split("#")[0],
  );
}
try {
  for (const [i, width] of [390, 1440, 768].entries()) {
    const p = await page(width);
    await p.goto(base + "/");
    await p.fill("#recipient", "Taylor");
    await p.locator(".studioQuick button").nth(i).click();
    await fit(p);
    assert.equal(
      await p.locator("#field-cover").inputValue(),
      ["riviera", "meadow", "orbit13"][i],
    );
    await p.click("[data-tool-action=run]");
    let s = await p.inputValue("#field-signingLink"),
      m = await p.inputValue("#private-url");
    assert(s.includes("/sign/#") && m.includes("/manage/#"));
    await p.click(".farewell14 summary");
    assert((await p.inputValue(".farewell14 textarea")).includes(s));
    await fit(p);
    for (let j = 0; j < 2; j++) {
      let g = await page(width);
      await g.goto(s);
      await g.fill("#field-signName", "Name" + j);
      await g.fill("#field-signMessage", "Memory " + j + " & <3");
      await g.click("[data-tool-action=run]");
      await g.waitForSelector("[data-tool-output]");
      await fit(g);
      await g.context().close();
    }
    await p.goto(m);
    await p.getByRole('checkbox',{name:/I confirm/}).check();
    await p.getByText("Publish card", { exact: true }).click();
    let url = await p.inputValue("#recipient-url");
    await p.click('[data-recipient-preview] summary');
    await p.emulateMedia({media:'print'});
    assert.equal(await p.locator('#recipient-url').isVisible(),false);
    assert(await p.locator('[data-recipient-preview] .online13').isVisible());
    await p.pdf({path:`/tmp/print14-${width}.pdf`});
    await p.emulateMedia({media:'screen'});
    await p.getByText("Make a keepsake", { exact: true }).click();
    let f = p.frameLocator('iframe[title="Your farewell book"]');
    await f.getByText('Your farewell book',{exact:true}).waitFor({state:'attached',timeout:15000});
    assert.equal(await f.locator("#who").inputValue(), "Taylor");
    assert.equal(await f.locator("#styles").inputValue(), String(i));
    for (let k = 0; k < 12; k++) {
      await f.locator("#gallery button").nth(k).click();
      assert.equal(await f.locator("#styles").inputValue(), String(k));
    }
    await f.locator("#edit").click();
    let notes = await f.locator("#list").innerText();
    for (let j = 0; j < 2; j++)
      assert(notes.includes("Name" + j + " — Memory " + j + " & <3"));
    await f.getByText("Move up", { exact: true }).first().click();
    await f.locator("#close").click();
    await f.locator('#group').setInputFiles('public/ac/studio-1.webp');
    await f.locator('#files .group').waitFor();
    await f.locator('#cover').setInputFiles('public/ac/studio-2.webp');
    await f.locator('#files .cover').waitFor();
    await f.locator('#files .cover').click();
    await f.locator('#next').click();
    assert((await f.locator('#number').innerText()).includes('Team photo'));
    await f.locator('#next').click();
    const preview=await f.locator('#page').getAttribute('aria-label');
    assert(preview.includes('Memory 0')&&preview.includes('Memory 1'));
    for (const [id, ext] of [
      ["export", "pdf"],
      ["poster", "png"],
    ]) {
      let download = p.waitForEvent("download", { timeout: 20000 });
      await f.locator("#" + id).click();
      let dest = `/tmp/book14-${width}.${ext}`;
      await (await download).saveAs(dest);
      assert(fs.statSync(dest).size > 10000);
    }
    await p.getByText("Back to card", { exact: true }).click();
    if (await p.getByText("Yes, I would").count()) {
      await p.getByText("Yes, I would").click();
      await p.getByText(/Thanks for your feedback/).waitFor();
    }
    await fit(p);
    let reader = await page(width);
    await reader.goto(url);
    await reader.waitForSelector("[data-published-card]");
    assert(
      (await reader.locator("[data-published-card]").innerText()).includes(
        "Memory 0",
      ),
    );
    await reader.getByText("Confirm receipt", { exact: true }).click();
    await reader.getByText("Receipt confirmed.", { exact: true }).waitFor();
    await fit(reader);
    await p.reload();
    await p.getByText("Recipient confirmed receipt", { exact: true }).waitFor();
    console.log(
      "ok",
      i,
      width,
      db.prepare("SELECT count(*) n FROM shipsite_events").get().n,
    );
    await p.context().close();
    await reader.context().close();
  }
  assert.deepEqual(errors, []);
} catch (e) {
  console.log(errors);
  for (let c of browser.contexts())
    for (let p of c.pages())
      console.log(
        p.url().split("#")[0],
        (await p.locator("body").innerText())
          .replace(/#[\w-]+/g, "#")
          .slice(0, 300),
      );
  throw e;
} finally {
  await browser.close();
}
