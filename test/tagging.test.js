const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { before, after, beforeEach, afterEach, describe, it } = require("node:test");
const { pathToFileURL } = require("node:url");
const playwright = require("playwright");

let browser;
before(async () => {
    browser = await playwright[process.env.BROWSER || "chromium"].launch();
});
after(async () => browser?.close());

for (const jquery of ["jquery371", "jquery3", "jquery"]) {
    for (const file of ["tagging.js", "tagging.min.js", "tagging.full.min.js"]) {
        const version = require("../node_modules/" + jquery + "/package.json").version;
        describe("jQuery " + version + " / " + file, () => {
            let page, errors;

            beforeEach(async () => {
                page = await browser.newPage();
                errors = [];
                page.on("pageerror", error => errors.push(error.message));
                page.on("dialog", dialog => {
                    errors.push(dialog.message());
                    return dialog.dismiss();
                });
                await page.setContent('<form><div id="box"></div><input id="next"></form>');
                await page.addScriptTag({ path: "node_modules/" + jquery + "/dist/jquery.min.js" });
                await page.addScriptTag({ path: file });
            });

            afterEach(async () => {
                await page.close();
                assert.deepEqual(errors, []);
            });

            it("removes the last tag only once and stays usable when empty", async () => {
                const result = await page.evaluate(() => {
                    const removed = [];
                    const box = $("#box").text("first").on("remove:after", (_, text) => removed.push(text));
                    box.tagging();
                    const press = key => box.find(".type-zone").trigger($.Event("keydown", { key }));
                    press("Backspace");
                    box.tagging("emptyInput");
                    press("Backspace");
                    press("Delete");
                    const missing = box.tagging("remove");
                    box.tagging("add", "next");
                    press("Delete");
                    return [removed, missing, box.tagging("getTags")];
                });
                assert.deepEqual(result, [["first", "next"], "Error -> Tag not found", []]);
            });

            it("removes by literal text including spaces and punctuation", async () => {
                const result = await page.evaluate(() => {
                    const box = $("#box");
                    box.tagging({ "edit-on-delete": false });
                    const names = ["New York", 'say "hi" [1]', "c++"];
                    box.tagging("add", names);
                    box.tagging("remove", names);
                    return [box.tagging("getTags"), box.find(".tag").length];
                });
                assert.deepEqual(result, [[], 0]);
            });

            it("allows silent validation failures for punctuation and duplicates", async () => {
                const result = await page.evaluate(() => {
                    const box = $("#box");
                    box.tagging({ "forbidden-chars-callback": null, "no-duplicate-callback": null });
                    box.find(".type-zone").val("x.").trigger($.Event("keydown", { key: "Enter" }));
                    box.tagging("add", ["ok", "OK"]);
                    return box.tagging("getTags");
                });
                assert.deepEqual(result, ["ok"]);
            });

            it("keeps configured separators usable and validates pasted input on blur", async () => {
                await page.evaluate(() => {
                    $("#box").tagging({ "forbidden-chars": [",", "."], "forbidden-chars-callback": null });
                });
                const input = page.locator(".type-zone");
                await input.fill("one");
                await input.press(",");
                await input.press(".");
                assert.equal(await input.inputValue(), "");
                await input.fill("bad.value");
                await page.locator("#next").focus();
                assert.deepEqual(await page.evaluate(() => $("#box").tagging("getTags")), ["one"]);
            });

            it("respects false, zero and empty data attributes", async () => {
                const result = await page.evaluate(() => {
                    const box = $("#box").attr({
                        "data-tag-on-blur": "false", "data-tags-limit": "0", "data-tag-char": ""
                    });
                    box.tagging({ "tag-on-blur": true, "tags-limit": 1 });
                    box.find(".type-zone").val("draft").trigger("focusout");
                    const before = box.tagging("getTags");
                    box.tagging("add", ["one", "two"]);
                    return [before, box.tagging("getTags"), box.find(".tag span").text()];
                });
                assert.deepEqual(result, [[], ["one", "two"], ""]);
            });

            it("initializes and resets without stealing focus", async () => {
                const result = await page.evaluate(() => {
                    const box = $("#box").text("one, two");
                    $("#next").trigger("focus");
                    box.tagging();
                    const initial = document.activeElement.id;
                    box.tagging("reset");
                    box.tagging("removeAll");
                    return [initial, document.activeElement.id, box.tagging("getTags")];
                });
                assert.deepEqual(result, ["next", "next", []]);
            });

            it("normalizes the optional prefix before checking allowed words", async () => {
                const result = await page.evaluate(() => {
                    const rejected = [];
                    const box = $("#box");
                    box.tagging({
                        "allowed-words": ["Green"], "no-duplicate-tag-char": true,
                        "allowed-words-callback": msg => rejected.push(msg[0])
                    });
                    box.tagging("add", ["#GREEN", "red", "#"]);
                    return [box.tagging("getTags"), rejected];
                });
                assert.deepEqual(result, [["green"], ["Tag not allowed: 'red'."]]);
            });

            it("trims only when enabled and preserves internal spaces and literal rules", async () => {
                const result = await page.evaluate(() => {
                    const box = $("#box").attr("data-trim", "true").text("  ++  New  York  ,  ++  ,   ");
                    box.tagging({
                        "tag-char": "++", "no-duplicate-tag-char": true, "case-sensitive": true,
                        "no-duplicate-callback": null, "forbidden-words": ["  bad"],
                        "forbidden-words-callback": null
                    });
                    box.tagging("add", [" New  York ", " badger ", "a  badger", "  ++++OK ", "  "]);
                    box.tagging("refresh");
                    box.tagging("remove", "  badger ");
                    const other = $("<div data-trim='false'>").appendTo("body");
                    other.tagging({ trim: true });
                    other.tagging("add", [" A ", "   "]);
                    return [box.tagging("getTags"), other.tagging("getTags")];
                });
                assert.deepEqual(result, [["New  York", "++OK"], [" a ", "   "]]);
            });

            it("validates normalized tags after built-in checks and before form and event changes", async () => {
                const result = await page.evaluate(() => {
                    const checked = [], added = [];
                    const box = $("#box").text("  TEA ,  x ").on("add:after", (_, tag) => added.push(tag));
                    box.tagging({
                        trim: true, "tags-limit": 2, "no-duplicate-tag-char": true,
                        "allowed-words": ["tea", "x", "coffee", "late"], "allowed-words-callback": null,
                        "no-duplicate-callback": null,
                        validate(tag, editor) {
                            checked.push([tag, editor.getTags().length]);
                            return tag.length > 1;
                        }
                    });
                    box.tagging("add", ["#Tea", "other", "   "]);
                    const rejected = box.tagging("add", " X ");
                    box.tagging("add", [" #Coffee ", "late"]);
                    return [checked, rejected, added, new FormData(document.forms[0]).getAll("tag[]")];
                });
                assert.deepEqual(result, [
                    [["tea", 0], ["x", 1], ["x", 1], ["coffee", 1]], false,
                    ["tea", "coffee"], ["tea", "coffee"]
                ]);
            });

            it("requires a synchronous true from validate and leaves trim off by default", async () => {
                await page.evaluate(() => {
                    $("#box").tagging({
                        "no-spacebar": true,
                        validate: value => value === "async" ? Promise.resolve(true) : value === " ok "
                    });
                });
                const field = page.locator(".type-zone");
                await field.fill("async");
                await field.press("Enter");
                await field.fill(" OK ");
                await field.press("Tab");
                assert.deepEqual(await page.evaluate(() => [
                    $("#box").tagging("getTags"), document.activeElement.id
                ]), [[" ok "], "next"]);
            });

            it("keeps literal text in sync with form fields and events", async () => {
                const result = await page.evaluate(() => {
                    const box = $("#box").text("First").attr("data-tags-input-name", "topics");
                    const events = [];
                    box.on("add:after remove:after", (event, text, instance) => {
                        events.push([event.type, text, instance.getTags().length]);
                    });
                    box.tagging({ "no-duplicate-callback": null });
                    box.tagging("add", ["FIRST", "<b>Tea</b> & Coffee"]);
                    box.tagging("remove", "first");
                    return [
                        box.find(".tag").text(), new FormData(document.forms[0]).getAll("topics[]"), events
                    ];
                });
                assert.deepEqual(result, [
                    "# <b>tea</b> & coffee×", ["<b>tea</b> & coffee"],
                    [["add:after", "first", 1], ["add:after", "<b>tea</b> & coffee", 2],
                        ["remove:after", "first", 1]]
                ]);
            });

            it("keeps duplicate tags independent and enforces the limit", async () => {
                await page.evaluate(() => {
                    const box = $("#box");
                    box.tagging({ "no-duplicate": false, "tags-limit": 2, "edit-on-delete": false });
                    box.tagging("add", ["same", "same", "excess"]);
                });
                assert.equal(await page.locator(".type-zone").isVisible(), false);
                await page.locator(".tag-i").first().click();
                assert.equal(await page.locator(".type-zone").isVisible(), true);
                assert.deepEqual(await page.evaluate(() => $("#box").tagging("getTags")), ["same"]);
                assert.equal(await page.locator(".tag").count(), 1);
            });

            it("commits on blur once and lets focus move to the next field", async () => {
                await page.evaluate(() => {
                    $("#box").tagging({ placeholder: "A tag" });
                });
                const input = page.getByPlaceholder("A tag");
                await input.fill("Coffee");
                await input.press("Tab");
                assert.deepEqual(await page.evaluate(() => [
                    document.activeElement.id, $("#box").tagging("getTags")
                ]), ["next", ["coffee"]]);
            });

            it("uses the typed character and isolates custom keys between boxes", async () => {
                const result = await page.evaluate(() => {
                    const a = $("#box"), b = $("<div>").appendTo("body");
                    a.add(b).tagging();
                    const input = a.find(".type-zone");
                    const key = (key, which) => input.trigger($.Event("keydown", { key, which }));
                    input.val("one");
                    key("Б", 188);
                    const draft = input.val();
                    key(",", 191);
                    a.tagging("addSpecialKeys", ["add", { arrow: 37, pipe: "|" }]);
                    input.val("two");
                    key("ArrowLeft", 37);
                    input.val("three");
                    key("|", 220);
                    a.tagging("removeSpecialKeys", ["add", [37, "|", 188]]);
                    input.val("four");
                    key(",", 188);
                    key("ArrowLeft", 37);
                    key("|", 220);
                    return [draft, a.tagging("getTags"), input.val(), b.tagging("getSpecialKeys")];
                });
                assert.deepEqual(result, ["one", ["one", "two", "three"], "four", {
                    comma: 188, enter: 13, spacebar: 32, del: 46, backspace: 8
                }]);
            });

            it("commits multi-word tags with a custom Tab without trapping focus", async () => {
                await page.evaluate(() => {
                    const box = $("#box");
                    box.tagging({ "no-spacebar": true });
                    box.tagging("addSpecialKeys", ["add", { tab: 9 }]);
                });
                const input = page.locator(".type-zone");
                await input.pressSequentially("New York");
                await input.press("Tab");
                assert.deepEqual(await page.evaluate(() => [
                    $("#box").tagging("getTags"), document.activeElement.className
                ]), [["new york"], "type-zone"]);
                await input.press("Tab");
                assert.equal(await page.evaluate(() => document.activeElement.id), "next");
            });

            it("supports legacy selectors and keyboard removal without interpreting HTML", async () => {
                await page.evaluate(() => {
                    $("#box").text("one, two").tagging({
                        "tag-char": "&pound;", "close-char": "&#10005;", "edit-on-delete": false
                    });
                });
                assert.equal(await page.locator(".tag").first().textContent(), "£ one✕");
                assert.equal(await page.locator("input.type-zone[contenteditable]").count(), 1);
                const close = page.locator("a.tag-i[role=button]");
                assert.equal(await close.count(), 2);
                await close.first().press("Enter");
                await close.first().press("Space");
                assert.deepEqual(await page.evaluate(() => $("#box").tagging("getTags")), []);
            });

            it("keeps a removed value out of the draft and form on blur", async () => {
                const result = await page.evaluate(() => {
                    const box = $("#box").text("one, two, one");
                    box.tagging({ "no-duplicate": false });
                    const removed = [];
                    box.on("remove:after", (_, text) => removed.push(text));
                    box.tagging("focusInput");
                    const count = box.tagging("remove", "ONE").length;
                    $("#next").trigger("focus");
                    return [count, removed, box.tagging("getTags"), new FormData(document.forms[0]).getAll("tag[]")];
                });
                assert.deepEqual(result, [2, ["one", "one"], ["two"], ["two"]]);
            });

            it("supports case-sensitive lists, forbidden words and multi-character prefixes", async () => {
                const result = await page.evaluate(() => {
                    const box = $("#box");
                    box.tagging({
                        "tag-char": "++", "no-duplicate-tag-char": true, "case-sensitive": true,
                        "allowed-words": ["OK", "Oops"], "allowed-words-callback": null,
                        "forbidden-words": ["ops"], "forbidden-words-callback": null
                    });
                    box.tagging("add", ["++OK", "ok", "Oops", "++"]);
                    return box.tagging("getTags");
                });
                assert.deepEqual(result, ["OK"]);
            });

            it("refreshes without splitting existing tags and can be destroyed and reused", async () => {
                const result = await page.evaluate(() => {
                    const box = $("#box");
                    box.tagging({ "no-duplicate-tag-char": true });
                    box.tagging("add", ["one, two", "##green"]);
                    box.tagging();
                    box.tagging("refresh");
                    const refreshed = box.tagging("getTags");
                    box.tagging("destroy");
                    const remaining = box.children().length;
                    box.tagging();
                    box.tagging("add", "new");
                    return [refreshed, remaining, box.tagging("getTags")];
                });
                assert.deepEqual(result, [["one, two", "#green"], 0, ["new"]]);
            });
        });
    }
}

it("loads the classic demo offline with its fonts, tag names and keyboard controls", async () => {
    const page = await browser.newPage({ offline: true });
    try {
        await page.goto(pathToFileURL("example/index.html").href);
        const fonts = await page.evaluate(async () => {
            await document.fonts.ready;
            return Array.from(document.fonts, font => font.status);
        });
        assert.deepEqual(fonts, ["loaded", "loaded"]);
        const fields = page.locator('input[name="taggone[]"]');
        const values = () => fields.evaluateAll(nodes => nodes.map(field => field.value));
        assert.deepEqual(await values(), ["preexisting-tag", "another-tag"]);
        const input = page.getByLabel("Tag", { exact: true });
        await input.fill("Demo");
        await input.press("Enter");
        assert.deepEqual(await values(), ["preexisting-tag", "another-tag", "demo"]);
        await page.locator(".tag-i").last().press("Enter");
        assert.deepEqual(await values(), ["preexisting-tag", "another-tag"]);
    } finally {
        await page.close();
    }
});

it("runs the README module and restores submitted tags on native form reset", async t => {
    const page = await browser.newPage({ offline: true, viewport: { width: 320, height: 640 } });
    t.after(() => page.close());
    page.setDefaultTimeout(5000);

    // Run the documented snippets with the browser's module loader and local npm files.
    const readme = readFileSync("README.md", "utf8");
    const snippets = Array.from(readme.matchAll(/^```js\r?\n([\s\S]*?)^```/gm), match => match[1]);
    const setup = snippets.find(code => code.startsWith('import $ from "jquery"'));
    const reset = snippets.find(code => code.startsWith("const initialTags ="));
    assert.ok(setup && reset, "Missing npm or reset example in README.md");
    const moduleURL = file => "data:text/javascript;base64," + readFileSync(file, "base64");
    const imports = {
        jquery: moduleURL("node_modules/jquery/dist-module/jquery.module.js"),
        "jquery-taggingjs": moduleURL(require("../package.json").main)
    };
    await page.setContent(`
        <style>${readFileSync("example/tag-basic-style.css", "utf8")}</style>
        <form>
            <button type="reset">Reset</button>
            <label for="topic-input">Topics</label>
            <div id="topics" data-tags-input-name="topics">coffee, tea</div>
        </form>
        <script type="importmap">${JSON.stringify({ imports })}</script>
        <script type="module">${setup}\n${reset}</script>
    `);
    const input = page.getByLabel("Topics");
    const values = () => page.evaluate(() => new FormData(document.forms[0]).getAll("topics[]"));
    await input.waitFor();
    assert.deepEqual(await values(), ["coffee", "tea"]);
    await input.press("Backspace");
    await input.fill("milk");
    await input.press("Enter");
    assert.deepEqual(await values(), ["coffee", "milk"]);
    await input.fill("draft");
    await page.getByRole("button", { name: "Reset" }).click();
    assert.deepEqual(await values(), ["coffee", "tea"]);
    assert.deepEqual(await page.evaluate(() => window.jQuery("#topics").tagging("getTags")), ["coffee", "tea"]);
    assert.equal(await input.inputValue(), "");
});

it("loads the offline example and updates the form preview", async () => {
    const page = await browser.newPage({ offline: true });
    try {
        await page.goto(pathToFileURL("example/form.html").href);
        const input = page.getByLabel("Tags", { exact: true });
        await input.fill("Demo");
        await input.press("Enter");
        assert.equal(await page.locator("output").textContent(), '["jquery","javascript","demo"]');
        await input.press("Backspace");
        assert.equal(await page.locator("output").textContent(), '["jquery","javascript"]');
    } finally {
        await page.close();
    }
});

async function restoreAcireale(page, field) {
    await page.getByRole("button", { name: "Remove Acireale" }).click();
    await field.fill("aci");
    await page.getByRole("option", { name: "Acireale", exact: true }).click();
}

it("keeps long Classic tags readable at 320px in the playground and Pen", async t => {
    for (const pen of [false, true]) {
        const page = await browser.newPage({ offline: true, viewport: { width: 320, height: 720 } });
        t.after(() => page.close());
        if (pen) await page.setContent(require("../extra/codepen/preview")());
        else await page.goto(pathToFileURL("example/extras.html").href);
        const field = page.locator("#city");
        const text = "A".repeat(65);
        await field.fill(text);
        await field.press("Enter");
        if (pen) await page.locator("#theme").selectOption("classic");
        else await page.getByRole("radio", { name: "Classic" }).check();

        const tag = page.locator("#cities .tag").filter({ hasText: text });
        assert.ok(await tag.evaluate(el => [el, el.parentElement, document.documentElement]
            .every(node => node.scrollWidth <= node.clientWidth)), "Classic tag overflows");
        await page.addStyleTag({ content: "#cities .tag-i { font-family: Verdana, sans-serif }" });
        assert.ok(await tag.locator(".tag-i").evaluate(el => el.scrollWidth <= el.clientWidth),
            "Wide removal glyph overflows its button");
        for (const part of [tag, tag.locator("span")]) {
            const [color, backgroundColor] = await part.evaluate(el => {
                const style = getComputedStyle(el);
                return [style.color, style.backgroundColor];
            });
            assert.equal(color, "rgb(255, 255, 255)");
            assert.match(backgroundColor, /^rgb\(/);
            const [r, g, b] = backgroundColor.match(/\d+/g).map(channel => {
                const c = Number(channel) / 255;
                return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
            });
            const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
            assert.ok(1.05 / (luminance + 0.05) >= 4.5, "Insufficient contrast against " + backgroundColor);
        }
    }
});

it("trims before checking length and shows only accepted values in the offline validation demo", async t => {
    const page = await browser.newPage({ offline: true, viewport: { width: 320, height: 720 } });
    t.after(() => page.close());
    page.setDefaultTimeout(5000);
    await page.goto(pathToFileURL("example/extras.html").href);
    await page.getByRole("link", { name: "Validation" }).click();
    const field = page.getByLabel("Cities", { exact: true });
    const feedback = page.locator("#status");
    const values = async () => JSON.parse(await page.locator("output").textContent());
    const initial = ["Acireale", "New York, USA"];
    assert.deepEqual(await values(), initial);

    await page.getByRole("button", { name: /Try.*LA/ }).click();
    assert.match(await feedback.textContent(), /3 to 24/);
    assert.deepEqual(await values(), initial);
    await page.getByRole("button", { name: /Try.*San José/ }).click();
    assert.equal(await feedback.textContent(), "");
    assert.deepEqual(await values(), [...initial, "San José"]);

    await field.fill("   San Diego   ");
    await field.press("Enter");
    assert.deepEqual(await values(), [...initial, "San José", "San Diego"]);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await page.getByRole("button", { name: "Reset" }).click();
    assert.deepEqual(await values(), initial);
});

it("keeps the playground functional offline, with only AJAX disabled", async t => {
    const page = await browser.newPage({ offline: true, viewport: { width: 320, height: 760 } });
    t.after(() => page.close());
    await page.goto(pathToFileURL("example/extras.html").href);
    const field = page.getByLabel("Cities", { exact: true });
    await restoreAcireale(page, field);
    await field.fill("mi");
    assert.equal(await page.getByLabel("AJAX").isDisabled(), true);
    assert.deepEqual(await page.getByRole("option").allTextContents(), ["Milan"]);
    await field.press("ArrowDown");
    await field.press("Enter");
    assert.deepEqual(JSON.parse(await page.locator("output").textContent()), ["Lisbon", "Kyoto", "Acireale", "Milan"]);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
});

it("switches sources without losing the draft, searches localhost and resets the playground", async t => {
    const server = require("node:http").createServer(require("../scripts/demo"));
    await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
    t.after(() => server.close());
    const page = await browser.newPage();
    t.after(() => page.close());
    page.setDefaultTimeout(5000);
    const url = "http://127.0.0.1:" + server.address().port;
    await page.goto(url);
    const field = page.getByLabel("Cities", { exact: true });
    const output = async () => JSON.parse(await page.locator("output").textContent());
    await field.fill("mi");
    await page.getByLabel("Off", { exact: true }).check();
    assert.equal(await page.getByRole("listbox", { includeHidden: true }).count(), 0);
    await page.getByLabel("Dark").check();
    await page.getByLabel("AJAX").check();
    assert.equal(await field.inputValue(), "mi");
    await field.focus();
    await page.getByRole("option", { name: "Miami" }).click();
    assert.deepEqual(await output(), ["Lisbon", "Kyoto", "Acireale", "Miami"]);
    await restoreAcireale(page, field);
    assert.deepEqual(await output(), ["Lisbon", "Kyoto", "Miami", "Acireale"]);
    assert.equal(await page.locator("#cities").getAttribute("data-theme"), "dark");
    await page.getByRole("button", { name: "Reset" }).click();
    await page.locator('[data-theme="colored"]').waitFor();
    assert.deepEqual(await output(), ["Lisbon", "Kyoto", "Acireale"]);
    assert.equal(await page.getByLabel("Local list").isChecked(), true);
});

it("runs the standalone Pen offline with themes, local suggestions and reset", async t => {
    const page = await browser.newPage({ offline: true, viewport: { width: 320, height: 720 } });
    t.after(() => page.close());
    page.setDefaultTimeout(5000);
    const requests = [];
    page.on("request", request => requests.push(request.url()));
    await page.setContent(require("../extra/codepen/preview")());
    const field = page.getByRole("combobox", { name: "Cities to visit" });
    await field.waitFor();
    const initial = ["Lisbon", "Kyoto", "Acireale"];
    const values = async () => JSON.parse(await page.locator("output").textContent());
    assert.deepEqual(await values(), initial);
    await page.getByLabel("Theme").selectOption("dark");
    assert.equal(await page.locator("#cities").getAttribute("data-theme"), "dark");
    await restoreAcireale(page, field);
    await field.fill("pa");
    assert.deepEqual(await page.getByRole("listbox").getByRole("option").allTextContents(), ["Palermo", "Paris"]);
    await field.press("ArrowDown");
    await field.press("Enter");
    assert.deepEqual(await values(), [...initial, "Palermo"]);
    await field.fill("  New York  ");
    await field.press("Enter");
    assert.deepEqual(await values(), [...initial, "Palermo", "New York"]);
    await page.getByRole("button", { name: "Reset" }).click();
    assert.deepEqual(await values(), initial);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    assert.deepEqual(requests, []);
});
