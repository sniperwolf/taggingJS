const assert = require("node:assert/strict");
const { test } = require("node:test");
const playwright = require("playwright");

test("themes are opt-in, wrap at 320px and keep keyboard controls usable", async t => {
    const browser = await playwright[process.env.BROWSER || "chromium"].launch();
    t.after(() => browser.close());
    const page = await browser.newPage({ offline: true, viewport: { width: 320, height: 640 } });
    await page.setContent('<div id="box">New York, Rome, Lima, Oslo</div><div data-theme="other">Tokyo</div>');
    await page.addStyleTag({ path: "example/tag-basic-style.css" });
    await page.addScriptTag({ path: "node_modules/jquery/dist/jquery.min.js" });
    await page.addScriptTag({ path: "tagging.js" });
    await page.evaluate(() => { $("div").tagging({ "edit-on-delete": false }); });

    const baseline = await page.screenshot();
    await page.addStyleTag({ path: "example/tag-themes.css" });
    assert.ok(baseline.equals(await page.screenshot()), "default and unrelated themes must look identical");

    const colors = new Set();
    const box = page.locator("#box");
    const input = box.locator(".type-zone");
    for (const theme of ["bootstrap", "flat", "dark", "colored"]) {
        await box.evaluate((el, theme) => {
            el.dataset.theme = theme;
            $(el).tagging("reset");
            $(el).tagging("add", ["New York", "Rome", "Lima", "Oslo", "a".repeat(90)]);
        }, theme);
        const palette = await box.locator(".tag").evaluateAll(tags => tags.map(tag => {
            if (tag.scrollWidth > tag.clientWidth) throw Error("Tag overflows");
            return getComputedStyle(tag).backgroundColor;
        }));
        colors.add(palette[0]);
        assert.equal(new Set(palette).size, theme === "colored" ? 4 : 1);
        assert.ok(await box.evaluate(el => el.scrollWidth <= el.clientWidth));

        const remove = box.getByRole("button", { name: "Remove New York" });
        await remove.focus();
        assert.equal(await remove.evaluate(el => getComputedStyle(el).outlineStyle), "solid");
        await remove.press("Enter");
        assert.equal(await box.locator(".tag").count(), 4);
        await input.fill("Tokyo");
        await input.press("Enter");
        assert.equal(await box.locator(".tag").count(), 5);
    }
    assert.equal(colors.size, 4);
});
