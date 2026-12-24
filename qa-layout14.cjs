const { chromium } = require("playwright"),
  assert = require("node:assert/strict"),
  fs = require("node:fs");
(async () => {
  let b = await chromium.launch({ args: ["--no-sandbox"] });
  try {
    let p = await b.newPage();
    await p.route("**/*", (r) => {
      let u = new URL(r.request().url()),
        f =
          "dist" + u.pathname + (u.pathname.endsWith("/") ? "index.html" : "");
      if (
        u.hostname !== "groupcardmaker.online" ||
        u.pathname.startsWith("/api/") ||
        r.request().method() !== "GET"
      )
        return r.abort();
      return process.argv.includes("--live")
        ? r.continue()
        : fs.existsSync(f)
          ? r.fulfill({ path: f })
          : r.abort();
    });
    for (let page of ["", "pricing/", "sign/", "manage/", "card/"]) {
      let response = await p.goto("https://groupcardmaker.online/" + page);
      assert.equal(response.status(), 200);
      let meta = await p
        .locator("meta[name=robots]")
        .evaluateAll((a) => a.map((i) => i.content));
      console.log(page, meta, response.headers()["x-robots-tag"]);
      assert(
        meta.length &&
          meta.every((i) =>
            i.startsWith(["", "pricing/"].includes(page) ? "index" : "noindex"),
          ),
      );
      if (page === "pricing/")
        assert((await p.innerText("body")).includes("$1.99"));
      if (page === "") {
        await p.waitForSelector('#gallery button');
        assert.equal(await p.locator("#gallery button").count(), 12);
        assert.equal(await p.locator(".studioQuick button").count(), 3);
      }
      for (let width of [320, 390, 768, 860, 1024, 1440]) {
        await p.setViewportSize({ width, height: 850 });
        await p.evaluate(() => document.fonts.ready);
        let data = await p.evaluate(() => [
          document.documentElement.scrollWidth,
          ...[
            "#tool",
            "#sample-card",
            ".studioQuick",
            "[data-tool-action=run]",
          ].map((s) => {
            let r = document.querySelector(s)?.getBoundingClientRect();
            return r && [Math.round(r.top), Math.round(r.bottom)];
          }),
        ]);
        if (!page) console.log(width, data);
        assert(data[0] <= width + 1, page + width);
      }
    }
  } finally {
    await b.close();
  }
})();
