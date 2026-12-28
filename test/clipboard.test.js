const assert = require("node:assert/strict");
const { before, after, beforeEach, afterEach, it } = require("node:test");
const playwright = require("playwright");

let browser, page, input, errors;
before(async () => {
    browser = await playwright[process.env.BROWSER || "chromium"].launch();
});
after(async () => browser?.close());
beforeEach(async () => {
    page = await browser.newPage();
    errors = [];
    page.on("pageerror", error => errors.push(error.message));
    await page.setContent('<form><div id="box"></div><div id="other"></div></form>');
    for (const path of ["node_modules/jquery/dist/jquery.min.js", "tagging.js", "tagging.clipboard.js"]) {
        await page.addScriptTag({ path });
    }
    input = page.locator("#box input:not([type=hidden])");
});
afterEach(async () => {
    await page.close();
    assert.deepEqual(errors, []);
});

// Use a local clipboard so tests never read or overwrite the user's clipboard.
function transfer(field, type, text) {
    return field.evaluate((target, [type, text]) => {
        const event = new Event(type, { bubbles: true, cancelable: true });
        const data = new DataTransfer();
        if (type === "paste") {
            data.setData("text/html", "<b>ignored, markup</b>");
            data.setData("text/plain", text);
        }
        Object.defineProperty(event, "clipboardData", { value: data });
        target.dispatchEvent(event);
        return type === "paste" ? event.defaultPrevented :
            [event.defaultPrevented, Array.from(data.types), data.getData("text/plain")];
    }, [type, text]);
}

it("copies only selected tag values and clears selection on escape, blur or destroy", async () => {
    await page.evaluate(() => {
        $("#box").text("One, <two>").tagging({
            clipboard: true, "tag-char": "@", "tag-class": "chip", "type-zone-class": "draft"
        });
        $(".draft").attr("aria-description", "Original");
        $("#other").text("Else").tagging({ clipboard: true });
    });
    const other = page.locator("#other .type-zone");
    const native = [false, [], ""];
    assert.deepEqual(await transfer(input, "copy"), native);
    await input.press("Control+a");
    assert.equal(await input.getAttribute("aria-description"), "Selected tags: one, <two>");
    await input.press("Control");
    await input.dispatchEvent("keydown", { key: "c", ctrlKey: true });
    assert.deepEqual(await transfer(input, "copy"), [true, ["text/plain"], "one, <two>"]);
    assert.deepEqual(await transfer(other, "copy"), native);
    await input.press("Escape");
    assert.deepEqual(await transfer(input, "copy"), native);
    assert.equal(await input.getAttribute("aria-description"), "Original");
    await input.press("Meta+a");
    assert.equal(await page.locator("#box.tagging-selected").count(), 1);
    await other.focus();
    assert.deepEqual(await transfer(input, "copy"), native);
    await input.press("Control+a");
    await page.evaluate(() => $("#box").tagging("destroy"));
    assert.equal(await page.locator(".tagging-selected").count(), 0);
});

it("validates plain text lists like typed tags and submits only accepted values", async () => {
    await page.evaluate(() => {
        window.rejected = [];
        window.added = [];
        $("#box").on("add:after", (_, value) => added.push(value)).tagging({
            clipboard: true, "tags-limit": 3, "tags-input-name": "topics",
            "forbidden-chars-callback": () => rejected.push("char"),
            "no-duplicate-callback": () => rejected.push("duplicate")
        });
    });
    assert.equal(await transfer(input, "paste", " One, ONE, bad.\r\nNew York,, \n Three, extra"), true);
    const accepted = ["one", "new york", "three"];
    assert.deepEqual(await page.evaluate(() => [
        rejected, added, $("#box").tagging("getTags"), new FormData(document.forms[0]).getAll("topics[]")
    ]), [["duplicate", "char"], accepted, accepted, accepted]);
    assert.equal(await input.inputValue(), "");
    assert.equal(await input.isVisible(), false);
});

it("continues a paste after custom validation rejects a tag", async () => {
    await page.evaluate(() => {
        $("#box").tagging({ clipboard: true, validate: tag => tag.length > 2 });
    });
    assert.equal(await transfer(input, "paste", " Tea, no, Green Tea "), true);
    assert.deepEqual(await page.evaluate(() => new FormData(document.forms[0]).getAll("tag[]")),
        ["tea", "green tea"]);
});

it("uses the literal separator for both paste and copy", async () => {
    await page.evaluate(() => {
        $("#box").tagging({ clipboard: { separator: "|" } });
    });
    assert.equal(await transfer(input, "paste", "a,b| c\rd"), true);
    await input.press("Control+a");
    assert.deepEqual(await transfer(input, "copy"), [true, ["text/plain"], "a,b|c|d"]);
});

it("leaves single pastes, existing drafts and editors without clipboard enabled alone", async () => {
    await page.evaluate(() => {
        $("#box").text("One").tagging({ clipboard: true });
        $("#other").text("Two").tagging();
    });
    assert.equal(await transfer(input, "paste", "single"), false);
    await input.fill("draft");
    await input.press("ControlOrMeta+a");
    assert.deepEqual(await input.evaluate(field => [field.selectionStart, field.selectionEnd]), [0, 5]);
    assert.deepEqual(await transfer(input, "copy"), [false, [], ""]);
    assert.equal(await transfer(input, "paste", "a,b"), false);
    assert.equal(await input.inputValue(), "draft");
    const other = page.locator("#other .type-zone");
    await other.press("Control+a");
    assert.deepEqual(await transfer(other, "copy"), [false, [], ""]);
    assert.equal(await transfer(other, "paste", "a,b"), false);
});
