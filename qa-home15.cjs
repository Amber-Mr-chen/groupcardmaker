const { chromium } = require("playwright"),
  assert = require("node:assert/strict"),
  fs = require("node:fs");
(async () => {
  let b = await chromium.launch({ args: ["--no-sandbox"] });
  try {
    let p = await b.newPage(),
      errors = [],
      base = process.argv[2] || "https://groupcardmaker.online";
    p.setDefaultTimeout(10000);
    p.on("pageerror", (e) => errors.push(e.message));
    await p.route("**/*", (r) => {
      let u = new URL(r.request().url());
      if (
        u.origin !== base ||
        u.pathname.startsWith("/api/") ||
        r.request().method() !== "GET"
      )
        return r.abort();
      if (process.argv[2]) return r.continue();
      let f =
        "dist" + u.pathname + (u.pathname.endsWith("/") ? "index.html" : "");
      return fs.existsSync(f) ? r.fulfill({ path: f }) : r.abort();
    });
    await p.goto(base + "/");
    await p.waitForSelector("#gallery button");
    await p.evaluate(() => document.fonts.ready);
    for (let width of [1440, 1024, 860, 768, 390, 320]) {
      await p.setViewportSize({ width, height: 885 });
      for (let mode of ["basic", "premium"]) {
        await p.click("#" + mode);
        await p.evaluate(() => scrollTo(0, 0));
        let data = await p.evaluate(() => [
          document.documentElement.scrollWidth,
          getComputedStyle(gallery).gridTemplateColumns.split(" ").length,
          ...[
            "h1",
            "#viewer",
            "#panel",
            "#page",
            "#actions",
            "#designs",
            "#gallery button",
            "#online",
          ].map((s) => {
            let r = document.querySelector(s).getBoundingClientRect();
            return [r.x, r.y, r.width, r.height].map(Math.round);
          }),
        ]);
        console.log(mode, width, JSON.stringify(data));
        assert(data[0] <= width + 1);
        assert.equal(data[1], width >= 860 ? 4 : 2);
        if (width >= 860) assert.equal(data[3][3], data[4][3]);
        assert(data[5][2] > 115);
        if (width === 1440 || width === 390)
          await p.screenshot({
            path: `/tmp/home-${width}-${mode}.png`,
            fullPage: true,
          });
      }
    }
    await p.click("#basic");
    await p.fill("#recipient", "Alex");
    await p.click("#design");
    for (let k = 0; k < 12; k++) {
      await p.locator("#gallery button").nth(k).click();
      assert.equal(await p.inputValue("#styles"), String(k));
      assert.equal(await p.inputValue("#recipient"), "Alex");
      assert.equal(await p.isVisible("#online"), k < 3);
      assert.equal(new URL(p.url()).pathname, "/");
    }
    await p.setInputFiles("#cover", "public/ac/studio-1.webp");
    await p.waitForSelector("#files .cover");
    await p.fill("#note textarea", "Good luck");
    await p.fill("#note input", "Jess");
    await p.click("#note button");
    await p.click("#basic");
    assert.equal(await p.inputValue("#field-cover"), "orbit13");
    await p.click("#premium");
    assert.equal(await p.inputValue("#styles"), "11");
    await p.waitForSelector("#files .cover");
    await p.click("#edit");
    assert((await p.innerText("#list")).includes("Jess — Good luck"));
    await p.click("#close");
    for (let id of ["export", "poster"]) {
      let d = p.waitForEvent("download");
      await p.click("#" + id);
      let dl = await d;
      assert(fs.statSync(await dl.path()).size > 10000);
    }
    if (process.argv[2]) {
      await p.goto(base + "/keepsake/");
      await p.waitForSelector("#farewellStudio[data-mode=book]");
      assert.equal(new URL(p.url()).pathname, "/");
    }
    assert.deepEqual(errors, []);
    console.log("All gallery, editing, state and export checks passed");
  } finally {
    await b.close();
  }
})();
