// Run both versions with the same jQuery in separate offline pages.
const assert = require("node:assert/strict");
const { execFileSync } = require("node:child_process");
const { readFileSync } = require("node:fs");
const playwright = require("playwright");

function legacyCases() {
    const results = {};
    function check(name, run) {
        const form = $("<form><div></div><input id='next'></form>").appendTo("body");
        try {
            results[name] = run(form.children("div"));
        } finally {
            form.remove();
        }
    }

    check("custom classes, separators, field names and entities", box => {
        box.text("Tea|Coffee").attr("data-tags-input-name", "topics");
        const editors = box.tagging({
            "case-sensitive": true, "pre-tags-separator": "|", "tags-input-name": "fallback",
            "tag-char": "&pound;", "close-char": "&#10005;", "tag-box-class": "editor",
            "tag-class": "chip", "close-class": "close", "type-zone-class": "draft"
        });
        return [editors[0].is(".editor"), box.find(".chip").first().text(),
            box.find("a.close[role=button]").length, box.find("input.draft[contenteditable]").length,
            new FormData(box.parent()[0]).getAll("topics[]")];
    });
    check("public key codes", box => {
        box.tagging();
        return [box.tagging("getSpecialKeys"), $.extend(true, {}, box.tagging("getSpecialKeysD"))];
    });
    check("empty refresh", box => {
        box.text("red, blue").tagging();
        box.tagging("refresh", "");
        return box.tagging("getTags");
    });
    check("explicit empty argument commits the current draft", box => {
        box.tagging();
        box.tagging("valInput", "Coffee");
        box.tagging("add", "");
        return [box.tagging("getTags"), box.find(".type-zone").val()];
    });
    check("public emptyInput clears and focuses the draft", box => {
        box.tagging();
        $("#next").trigger("focus");
        box.tagging("valInput", "Coffee");
        box.tagging("emptyInput");
        return [box.find(".type-zone").val(), document.activeElement.className];
    });
    check("duplicate callback and custom message", box => {
        const messages = [];
        box.tagging({ "no-duplicate-text": "Repeated", "no-duplicate-callback": msg => messages.push(msg) });
        box.tagging("add", ["Tag", "TAG"]);
        return [box.tagging("getTags"), messages];
    });
    check("disabled separators and deletion keys", box => {
        box.text("tea").tagging({
            "no-enter": true, "no-comma": true, "no-spacebar": true,
            "no-backspace": true, "no-del": true, "tag-on-blur": false
        });
        const field = box.find(".type-zone");
        const key = which => field.trigger($.Event("keydown", { which }));
        key(8);
        key(46);
        field.val("coffee");
        key(13);
        key(188);
        key(32);
        field.trigger("focusout");
        return [box.tagging("getTags"), field.val()];
    });
    check("remove by object, reset and reuse", box => {
        box.text("a, b, c").tagging({ "edit-on-delete": false });
        box.tagging("remove", box.tagging("getTagsObj")[1]);
        const tags = box.tagging("getTags");
        box.tagging("reset");
        box.tagging("add", "new");
        return [tags, box.tagging("getTags")];
    });
    check("remove by name and leave the field", box => {
        box.text("red, blue").tagging();
        box.tagging("focusInput");
        box.tagging("remove", "red");
        $("#next").trigger("focus");
        return box.tagging("getTags");
    });
    check("remove repeated values by name", box => {
        box.tagging({ "no-duplicate": false });
        box.tagging("add", ["red", "blue", "red"]);
        box.tagging("remove", "red");
        return [box.tagging("getTags"), new FormData(box.parent()[0]).getAll("tag[]")];
    });
    check("empty Enter in a form", box => {
        box.tagging({ "no-enter": true });
        const event = $.Event("keydown", { key: "Enter", which: 13 });
        box.find(".type-zone").trigger(event);
        return event.isDefaultPrevented();
    });
    check("numeric forbidden words and callback shape", box => {
        const messages = [];
        box.tagging({ "forbidden-words": [123], "forbidden-words-callback": msg => messages.push(msg) });
        box.tagging("add", ["cat", "dog123"]);
        return [box.tagging("getTags"), messages];
    });
    check("disabled character filtering", box => {
        box.tagging({ "forbidden-chars": false });
        box.find(".type-zone").val("a").trigger($.Event("keydown", { key: ".", which: 190 }));
        box.find(".type-zone").val("a.b").trigger($.Event("keydown", { key: "Enter", which: 13 }));
        return box.tagging("getTags");
    });
    check("editing the last tag with Backspace", box => {
        box.text("red, blue").tagging();
        box.find(".type-zone").trigger($.Event("keydown", { key: "Backspace", which: 8 }));
        return [box.tagging("getTags"), box.tagging("valInput")];
    });
    check("remove, re-add and submit with a JS field name", box => {
        box.tagging({ "tags-input-name": "labels", "edit-on-delete": false });
        box.tagging("add", "Example");
        box.tagging("remove", "example");
        box.tagging("add", "example");
        return new FormData(box.parent()[0]).getAll("labels[]");
    });
    check("multi-word tags with a custom key", box => {
        box.tagging({ "no-spacebar": true });
        box.tagging("addSpecialKeys", ["add", { tab: 9 }]);
        box.find(".type-zone").val("New York").trigger($.Event("keydown", { key: "Tab", which: 9 }));
        box.tagging("removeSpecialKeys", ["add", 9]);
        return box.tagging("getTags");
    });
    return results;
}

// Compare the two editors in the same classic layout, without storing platform-specific PNGs.
async function classicDemo(browser, jquery, original) {
    const page = await browser.newPage({ offline: true });
    const assets = {
        "/example/index.html": "example/index.html",
        "/example/screen.css": "example/screen.css",
        "/example/fonts/pt-sans.woff2": "example/fonts/pt-sans.woff2",
        "/example/fonts/glyphicons.woff": "example/fonts/glyphicons.woff",
        "/node_modules/jquery/dist/jquery.min.js": jquery,
        "/example/tag-basic-style.css": "example/tag-basic-style.css",
        "/tagging.js": "tagging.js"
    };
    try {
        await page.route("http://demo.test/**", route => {
            const path = assets[new URL(route.request().url()).pathname];
            if (original && (path === "tagging.js" || path === "example/tag-basic-style.css")) {
                const body = execFileSync("git", ["show", "v1.3.3:" + path]);
                return route.fulfill({ body, contentType: path.endsWith(".js") ? "text/javascript" : "text/css" });
            }
            return path ? route.fulfill({ path }) : route.abort();
        });
        const samples = [];
        for (const width of [320, 360, 768, 1024, 1280]) {
            await page.setViewportSize({ width, height: 1100 });
            await page.goto("http://demo.test/example/index.html");
            await page.evaluate(async () => {
                document.activeElement.blur();
                await document.fonts.ready;
            });
            await page.mouse.move(0, 0);
            const panel = page.locator(".well");
            const box = await page.locator(".tagging").boundingBox();
            const tag = await page.locator(".tag").first().boundingBox();
            const rest = await panel.screenshot();
            await page.mouse.move(tag.x + tag.width - 10, tag.y + tag.height / 2);
            assert.ok(await page.locator(".tag-i").first().evaluate(node => node.matches(":hover")));
            const hover = await panel.screenshot();
            await page.mouse.move(0, 0);
            const field = page.locator(".type-zone");
            await field.fill("Test");
            await field.press("Enter");
            await field.blur();
            assert.equal(await page.locator(".tag").count(), 3);
            samples.push({ width, box, rest, hover, add: await panel.screenshot() });
        }
        return samples;
    } finally {
        await page.close();
    }
}

async function compare() {
    const engine = playwright[process.env.BROWSER || "chromium"];
    // Repaint rounded borders in full so partial repaints cannot alter edge pixels.
    const args = engine.name() === "chromium" ? ["--disable-partial-raster"] : [];
    const browser = await engine.launch({ args });
    const jquery = process.argv[2] || "node_modules/jquery371/dist/jquery.min.js";
    async function run(content) {
        const page = await browser.newPage({ offline: true });
        try {
            await page.addScriptTag({ path: jquery });
            await page.addScriptTag({ content });
            return await page.evaluate(legacyCases);
        } finally {
            await page.close();
        }
    }
    try {
        for (const file of ["tagging.js", "tagging.min.js"]) {
            const original = execFileSync("git", ["show", "v1.3.3:" + file], { encoding: "utf8" });
            const expected = await run(original);
            const actual = await run(readFileSync(file, "utf8"));
            assert.deepEqual(actual, expected);
            console.log(engine.name(), jquery, file, Object.keys(expected).length, "cases match v1.3.3");
        }
        const original = await classicDemo(browser, jquery, true);
        const current = await classicDemo(browser, jquery, false);
        for (const [i, sample] of current.entries()) {
            assert.deepEqual(sample.box, original[i].box);
            for (const state of ["rest", "hover", "add"]) {
                assert.ok(sample[state].equals(original[i][state]), sample.width + "px " + state + " differs from v1.3.3");
            }
            console.log(engine.name(), sample.width + "px", "classic demo matches v1.3.3 at rest, on hover and after adding a tag");
        }
    } finally {
        await browser.close();
    }
}

compare().catch(error => {
    console.error(error);
    process.exitCode = 1;
});
