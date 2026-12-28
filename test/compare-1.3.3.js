// Run each release and its candidates with the same jQuery in separate offline pages.
const assert = require("node:assert/strict");
const { execFileSync } = require("node:child_process");
const playwright = require("playwright");

function fromTag(tag, path) {
    return execFileSync("git", ["show", tag + ":" + path], { encoding: "utf8" });
}

function legacyCases({ modern, extensions }) {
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

    if (!modern) return results;

    check("untrimmed defaults, events and submitted values", box => {
        const added = [];
        box.on("add:after", (_, text) => added.push(text));
        box.text(" Tea ").tagging({ "no-duplicate-callback": null });
        box.tagging("add", ["Tea", "   ", " New  York "]);
        box.find(".type-zone").val(" Coffee  ").trigger($.Event("keydown", { key: "Enter" }));
        box.find(".type-zone").val("  Milk ").trigger("focusout");
        return [added, box.tagging("getTags"), new FormData(box.parent()[0]).getAll("tag[]")];
    });
    if (extensions) {
        check("clipboard and suggestions keep their own whitespace behavior", box => {
            box.tagging({ clipboard: true, suggestions: ["  New York  "] });
            const field = box.find(".type-zone");
            field.trigger($.Event("paste", { clipboardData: { getData: () => " Tea ,  Milk " } }));
            field.val("new").trigger("input");
            field.trigger($.Event("keydown", { key: "ArrowDown" }));
            field.trigger($.Event("keydown", { key: "Enter" }));
            return [box.tagging("getTags"), field.val(), new FormData(box.parent()[0]).getAll("tag[]")];
        });
    }

    check("falsy data options override JS settings", box => {
        box.attr({ "data-tag-on-blur": "false", "data-tags-limit": "0", "data-tag-char": "" });
        box.text("Milk, Tea").tagging({ "tags-limit": 1, placeholder: "Drink" });
        box.find(".type-zone").val("Coffee").trigger("focusout");
        return [box.tagging("getDataOptions"), box.tagging("valInput"), box.html()];
    });
    check("validation, limit, events and submitted values", box => {
        const events = [];
        box.on("add:after remove:after", (event, text, editor) => {
            events.push([event.type, text, editor.getTags()]);
        });
        box.text("#Tea").tagging({
            "tags-limit": 2, "no-duplicate-tag-char": true, "no-duplicate-callback": null,
            "allowed-words": ["tea", "coffee"], "allowed-words-callback": msg => events.push(msg)
        });
        box.tagging("add", ["tea", "Milk", "#Coffee"]);
        const editableAtLimit = box.hasClass("editable");
        box.find(".tag-i").first().trigger($.Event("keydown", { key: "Enter" }));
        return [events, editableAtLimit, box.hasClass("editable"), new FormData(box.parent()[0]).getAll("tag[]")];
    });
    check("composition and custom string keys", box => {
        box.tagging();
        box.tagging("addSpecialKeys", ["add", { tab: "Tab" }]);
        const field = box.find(".type-zone").val("日本語");
        field.trigger($.Event("keydown", { key: "Enter", isComposing: true }));
        const draft = field.val();
        field.trigger($.Event("keydown", { key: "Tab" }));
        return [draft, box.tagging("getTags"), field.val()];
    });
    check("default paste, selection and navigation", box => {
        box.text("Tea").tagging();
        const field = box.find(".type-zone");
        const select = $.Event("keydown", { key: "a", which: 65, ctrlKey: true });
        field.trigger(select);
        const paste = new Event("paste", { bubbles: true, cancelable: true });
        paste.clipboardData = { getData: () => "Milk,Coffee" };
        field[0].dispatchEvent(paste);
        const down = $.Event("keydown", { key: "ArrowDown", which: 40 });
        field.val("co").trigger("input").trigger(down);
        return [paste.defaultPrevented, down.isDefaultPrevented(), select.isDefaultPrevented(),
            box.tagging("getTags"), field.val(), box.html()];
    });
    check("destroy and reinitialize without extensions", box => {
        box.text("Tea").tagging();
        box.tagging("destroy");
        const empty = box.html();
        box.tagging({ clipboard: false, suggestions: false });
        box.find(".type-zone").val("Milk").trigger("focusout");
        return [empty, box.tagging("getTags"), box.html()];
    });
    return results;
}

// Use the local classic layout for 1.x. Compare the actual offline demos from 2.0.0.
async function demo(browser, jquery, name, { tag, full }) {
    const page = await browser.newPage({ offline: true });
    const assets = {
        "/example/index.html": "example/index.html",
        "/example/screen.css": "example/screen.css",
        "/example/form.html": "example/form.html",
        "/example/form.css": "example/form.css",
        "/example/fonts/pt-sans.woff2": "example/fonts/pt-sans.woff2",
        "/example/fonts/glyphicons.woff": "example/fonts/glyphicons.woff",
        "/node_modules/jquery/dist/jquery.min.js": jquery,
        "/example/tag-basic-style.css": "example/tag-basic-style.css",
        "/tagging.js": full ? "tagging.full.min.js" : "tagging.js"
    };
    try {
        await page.route("http://demo.test/**", route => {
            const path = assets[new URL(route.request().url()).pathname];
            if (!path) return route.abort();
            const plugin = path === "tagging.js" || path === "example/tag-basic-style.css";
            if (tag && (plugin || (tag === "v2.0.0" && /\.(html|css)$/.test(path)))) {
                const type = path.endsWith(".js") ? "javascript" : path.split(".").pop();
                return route.fulfill({ body: fromTag(tag, path), contentType: "text/" + type });
            }
            return route.fulfill({ path });
        });
        const samples = [];
        for (const width of [320, 360, 768, 1024, 1280]) {
            await page.setViewportSize({ width, height: 1100 });
            await page.goto("http://demo.test/example/" + name);
            if (full) {
                await page.addStyleTag({ path: "example/tag-extras.css" });
                await page.addStyleTag({ path: "example/tag-themes.css" });
            }
            await page.evaluate(async () => {
                document.activeElement.blur();
                await document.fonts.ready;
            });
            await page.mouse.move(0, 0);
            const panel = page.locator(name === "form.html" ? "main" : ".well");
            const box = await page.locator(".tagging").boundingBox();
            const first = await page.locator(".tag").first().boundingBox();
            const rest = await page.screenshot({ fullPage: true });
            await page.mouse.move(first.x + first.width - 10, first.y + first.height / 2);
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

function compareScreenshots(original, current, tag, label) {
    for (const [i, sample] of current.entries()) {
        assert.deepEqual(sample.box, original[i].box);
        for (const state of ["rest", "hover", "add"]) {
            assert.ok(sample[state].equals(original[i][state]),
                label + " " + sample.width + "px " + state + " differs from " + tag);
        }
    }
    console.log(label, "matches", tag, "at five widths, at rest, on hover and after adding a tag");
}

async function compare() {
    const engine = playwright[process.env.BROWSER || "chromium"];
    // Repaint rounded borders in full so partial repaints cannot alter edge pixels.
    const args = engine.name() === "chromium" ? ["--disable-partial-raster"] : [];
    const browser = await engine.launch({ args });
    async function run(jquery, options, scripts) {
        const page = await browser.newPage({ offline: true });
        try {
            const errors = [];
            page.on("pageerror", error => errors.push(error.message));
            await page.addScriptTag({ path: jquery });
            for (const script of scripts) await page.addScriptTag(script);
            const results = await page.evaluate(legacyCases, options);
            assert.deepEqual(errors, []);
            return results;
        } finally {
            await page.close();
        }
    }
    try {
        for (const tag of ["v1.3.3", "v2.0.0", "v2.1.1"]) {
            const modern = tag !== "v1.3.3";
            const dependency = modern ? "jquery" : "jquery371";
            const jquery = process.argv[2] || `node_modules/${dependency}/dist/jquery.min.js`;
            for (const file of ["tagging.js", "tagging.min.js"]) {
                const variants = [[file]];
                if (modern) {
                    variants.push(file === "tagging.js"
                        ? [file, "tagging.clipboard.js", "tagging.suggestions.js"]
                        : ["tagging.full.min.js"]);
                }
                let expected;
                for (const files of variants) {
                    // 2.0.0 only shipped the core. Compare matching module builds from 2.1.1.
                    const extensions = tag === "v2.1.1" && files.at(-1) !== file;
                    const options = { modern, extensions };
                    if (!expected || extensions) {
                        expected = await run(jquery, options, files.map(path => ({ content: fromTag(tag, path) })));
                    }
                    const actual = await run(jquery, options, files.map(path => ({ path })));
                    assert.deepEqual(actual, expected);
                    console.log(engine.name(), jquery, files.join(" + "), Object.keys(expected).length, "cases match", tag);
                }
            }
            if (tag === "v2.1.1") continue;
            for (const name of modern ? ["index.html", "form.html"] : ["index.html"]) {
                const original = await demo(browser, jquery, name, { tag });
                for (const full of modern ? [false, true] : [false]) {
                    const label = engine.name() + " " + name + (full ? " (full + optional CSS)" : " (core)");
                    const current = await demo(browser, jquery, name, { full });
                    compareScreenshots(original, current, tag, label);
                }
            }
        }
    } finally {
        await browser.close();
    }
}

compare().catch(error => {
    console.error(error);
    process.exitCode = 1;
});
