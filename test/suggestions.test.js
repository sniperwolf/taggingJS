const assert = require("node:assert/strict");
const { before, after, beforeEach, afterEach, it } = require("node:test");
const playwright = require("playwright");

let browser, page, input, errors;
before(async () => {
    browser = await playwright[process.env.BROWSER || "chromium"].launch();
});
after(async () => browser?.close());
beforeEach(async () => {
    page = await browser.newPage({ offline: true });
    page.setDefaultTimeout(4000);
    errors = [];
    page.on("pageerror", error => errors.push(error.message));
    page.on("dialog", dialog => { errors.push(dialog.message()); return dialog.dismiss(); });
    await page.setContent('<form><div id="box"></div><input id="next"></form>');
    input = page.locator("#box .type-zone");
});
afterEach(async () => {
    await page.close();
    assert.deepEqual(errors, []);
});

async function load(files = ["tagging.js", "tagging.suggestions.js"], jquery = "jquery") {
    for (const path of ["node_modules/" + jquery + "/dist/jquery.min.js", ...files]) {
        await page.addScriptTag({ path });
    }
}
const tags = () => page.evaluate(() => new FormData(document.forms[0]).getAll("tag[]"));

for (const [jquery, files] of [
    ["jquery371", ["tagging.js", "tagging.suggestions.js"]],
    ["jquery3", ["tagging.min.js", "tagging.suggestions.min.js"]],
    ["jquery", ["tagging.full.min.js"]]
]) {
    it(jquery + " / " + files.at(-1) + " selects by keyboard and click without committing twice", async () => {
        await load(files, jquery);
        await page.evaluate(() => {
            $("#box").text("Rome").tagging({ suggestions: ["ROME", "Ronda", "Rotterdam", "New York"] });
        });
        assert.equal(await input.getAttribute("aria-expanded"), "false");
        await input.fill("RO");
        const list = page.getByRole("listbox");
        assert.equal(await list.getAttribute("id"), await input.getAttribute("aria-controls"));
        assert.deepEqual(await page.getByRole("option").allTextContents(), ["Ronda", "Rotterdam"]);
        await input.press("ArrowUp");
        const selected = page.getByRole("option", { selected: true });
        assert.equal(await selected.textContent(), "Rotterdam");
        assert.equal(await input.getAttribute("aria-activedescendant"), await selected.getAttribute("id"));
        await input.press("ArrowDown");
        assert.equal(await selected.textContent(), "Ronda");
        await input.press("Enter");
        assert.equal(await input.getAttribute("aria-activedescendant"), null);
        assert.equal(await input.getAttribute("aria-expanded"), "false");
        assert.equal(await page.getByRole("status").textContent(), "");
        await input.fill("yo");
        await page.getByRole("option").click();
        await page.locator("#next").focus();
        assert.deepEqual(await tags(), ["rome", "ronda", "new york"]);
    });
}

it("validates a suggestion only on selection and hides trimmed duplicates", async () => {
    await load(["tagging.full.min.js"]);
    await page.evaluate(() => {
        window.checked = [];
        $("#box").text("Rome").tagging({
            trim: true, suggestions: [" Rome ", " Rio ", " Rimini "],
            validate(tag) {
                checked.push(tag);
                return tag.length > 3;
            }
        });
    });
    await input.fill("r");
    assert.deepEqual(await page.getByRole("option").allTextContents(), [" Rio ", " Rimini "]);
    assert.deepEqual(await page.evaluate(() => checked), ["rome"]);
    await input.press("ArrowDown");
    await input.press("Enter");
    assert.deepEqual(await tags(), ["rome"]);
    await input.fill("rim");
    await page.getByRole("option").click();
    assert.deepEqual(await tags(), ["rome", "rimini"]);
    assert.deepEqual(await page.evaluate(() => checked), ["rome", "rio", "rimini"]);
});

it("announces Escape only when it dismisses suggestions and keeps the draft focused", async () => {
    await load();
    await page.evaluate(() => {
        $("#box").tagging({ suggestions: ["Palermo", "Paris"] });
    });
    const status = page.getByRole("status");
    assert.equal(await status.count(), 1);
    await input.press("Escape");
    assert.equal(await status.textContent(), "");

    for (const draft of ["p", "pa"]) {
        await input.fill(draft);
        assert.equal(await status.textContent(), "");
        if (draft === "pa") {
            await input.press("ArrowDown");
            assert.ok(await input.getAttribute("aria-activedescendant"));
        }
        await input.press("Escape");
        assert.equal(await status.textContent(), "Suggestions closed");
        assert.equal(await input.getAttribute("aria-expanded"), "false");
        assert.equal(await input.getAttribute("aria-activedescendant"), null);
        assert.equal(await input.evaluate(field => field === document.activeElement), true);
        assert.equal(await input.inputValue(), draft);
        assert.deepEqual(await tags(), []);
    }

    await page.evaluate(() => { $("#box").tagging("destroy"); });
    assert.equal(await page.locator("#box [role=status]").count(), 0);
});

it("respects validation, composition, literal labels, Escape, Tab and plain Enter", async () => {
    await load();
    await page.evaluate(() => {
        window.rejected = [];
        $("#box").tagging({
            suggestions: ["a.b", "aye", "<b>A</b>"],
            "allowed-words": ["aa", "<b>A</b>", "a"],
            "allowed-words-callback": () => rejected.push("word"),
            "forbidden-chars-callback": () => rejected.push("character")
        });
    });
    await input.fill("a");
    await input.press("ArrowDown");
    await input.dispatchEvent("keydown", { key: "Enter", isComposing: true });
    assert.deepEqual(await tags(), []);
    await input.press("Enter");
    await input.fill("a");
    await page.getByRole("option", { name: "aye" }).click();
    assert.deepEqual(await page.evaluate(() => rejected), ["character", "word"]);
    assert.deepEqual(await tags(), []);
    await input.fill("<");
    assert.equal(await page.locator("b").count(), 0);
    await page.getByRole("option").click();
    await input.fill("a");
    await input.press("ArrowDown");
    await input.press("Escape");
    assert.equal(await input.inputValue(), "a");
    assert.equal(await input.getAttribute("aria-expanded"), "false");
    await input.press("Enter");
    await input.fill("aa");
    await input.press("Tab");
    assert.deepEqual(await tags(), ["<b>a</b>", "a", "aa"]);
});

it("invalidates old results on reset and detaches the menu on destroy", async () => {
    await load();
    await page.evaluate(() => {
        $("#box").tagging({ suggestions: ["a", "a1", "a2", "a3", "a4", "a5", "a6"] });
    });
    await input.fill("a");
    assert.equal(await page.getByRole("option").count(), 6);
    await page.evaluate(() => { $("#box").tagging("reset"); });
    assert.equal(await input.getAttribute("aria-expanded"), "false");
    await page.evaluate(() => {
        $("#box").tagging("destroy");
        $("#box").tagging();
    });
    assert.equal(await page.locator("[role=listbox]").count(), 0);
    assert.equal(await input.getAttribute("role"), null);
    await input.fill("a");
    await input.press("Enter");
    assert.deepEqual(await tags(), ["a"]);
});

it("sends an encoded query after debounce, ignores stale replies and tolerates failure", async () => {
    await load(["tagging.full.min.js"]);
    await page.evaluate(() => {
        window.requests = [];
        // Intentionally deliver even cancelled results to exercise the stale-reply guard.
        window.fetch = (url, { signal }) => new Promise((resolve, reject) => {
            requests.push({ url, signal, reply: data => resolve({ ok: true, json: () => data }), reject });
        });
        $("#box").tagging({
            suggestions: { url: "https://example.test/tags?lang=en", minLength: 2, debounce: 10 }
        });
    });
    const requested = count => page.waitForFunction(count => requests.length === count, count);
    await input.fill("a");
    await page.evaluate(() => {
        const field = $(".type-zone");
        field.val("ab").trigger("input");
        field.val("a &").trigger("input");
    });
    await requested(1);
    assert.equal(await page.evaluate(() => requests[0].url.href), "https://example.test/tags?lang=en&q=a+%26");
    await input.fill("os");
    await requested(2);
    assert.equal(await page.evaluate(() => requests[0].signal.aborted), true);
    await page.evaluate(() => requests[1].reply([null, 3, "", "Oslo"]));
    await page.evaluate(() => requests[0].reply(["Older"]));
    assert.deepEqual(await page.getByRole("option").allTextContents(), ["Oslo"]);
    await input.fill("te");
    await requested(3);
    await page.evaluate(() => requests[2].reject(Error("offline")));
    await input.press("Enter");
    assert.deepEqual(await tags(), ["te"]);
    await input.fill("ru");
    await requested(4);
    await input.press("Escape");
    assert.equal(await page.getByRole("status").textContent(), "");
    await page.evaluate(() => requests[3].reply(["Rugby"]));
    assert.equal(await input.getAttribute("aria-expanded"), "false");
    await input.fill("ca");
    await requested(5);
    await page.evaluate(() => {
        $("#box").tagging("destroy");
        requests[4].reply(["Cairo"]);
    });
    assert.equal(await page.evaluate(() => requests[4].signal.aborted), true);
    assert.equal(await page.locator("[role=listbox]").count(), 0);
});

it("only auto-starts marked editors with the full bundle and combines both modules", async () => {
    await page.evaluate(() => {
        document.querySelector("#box").outerHTML = `<div id="box" data-tagging data-clipboard="true"
            data-suggestions='["Messina","Milan"]'>Acireale</div>
            <div class="tagging-js"></div><div data-tagging="false"></div><div data-tagging="true"></div>`;
    });
    await load(["tagging.full.min.js"]);
    await input.waitFor();
    assert.equal(await page.locator(".type-zone").count(), 2);
    assert.equal(await page.locator("[role=combobox]").count(), 1);
    await input.evaluate(field => {
        const event = new Event("paste", { bubbles: true, cancelable: true });
        Object.defineProperty(event, "clipboardData", { value: { getData: () => "Milan, Ragusa" } });
        field.dispatchEvent(event);
    });
    await input.fill("m");
    assert.deepEqual(await page.getByRole("option").allTextContents(), ["Messina"]);
    await input.press("ArrowDown");
    await input.press("Enter");
    assert.deepEqual(await tags(), ["acireale", "milan", "ragusa", "messina"]);
});

it("offers HTML opt-in with just the core and auto-init on jQuery Slim", async () => {
    await page.locator("#box").evaluate(el => { el.dataset.tagging = ""; });
    await page.addScriptTag({ path: "node_modules/jquery371/dist/jquery.slim.min.js" });
    await page.addScriptTag({ path: "tagging.min.js" });
    assert.equal(await input.count(), 0);
    await page.addScriptTag({ path: "tagging.auto.js" });
    await input.fill("Coffee");
    await input.press("Enter");
    assert.deepEqual(await tags(), ["coffee"]);
    assert.equal(await page.locator("[role=listbox]").count(), 0);
});
