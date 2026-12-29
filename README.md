<h1 align="center">
  <a href="https://sniperwolf.github.io/taggingJS/extras.html">
    <img src=".github/taggingJS.png" alt="taggingJS — Try the jQuery tag editor with autocomplete" width="100%">
  </a>
</h1>

<div align="center">

[![npm](https://img.shields.io/npm/v/jquery-taggingjs)](https://www.npmjs.com/package/jquery-taggingjs)
[![Tests](https://github.com/sniperwolf/taggingJS/actions/workflows/test.yml/badge.svg)](https://github.com/sniperwolf/taggingJS/actions/workflows/test.yml)
[![Monthly downloads](https://img.shields.io/npm/dm/jquery-taggingjs)](https://www.npmjs.com/package/jquery-taggingjs)
[![MIT license](https://img.shields.io/badge/license-MIT-blue)](LICENSE.md)

</div>

## jQuery plugin to tagging like a charm!

A small jQuery plugin that turns a container into a tag editor. Each tag adds a
hidden input to the surrounding form. The plugin works without a server or a build step.

## Download 2.2.0

[Core JS](https://github.com/sniperwolf/taggingJS/releases/download/v2.2.0/tagging.min.js) ·
[Full JS](https://github.com/sniperwolf/taggingJS/releases/download/v2.2.0/tagging.full.min.js) ·
[Base CSS](https://github.com/sniperwolf/taggingJS/releases/download/v2.2.0/tag-basic-style.css) ·
[Themes](https://github.com/sniperwolf/taggingJS/releases/download/v2.2.0/tag-themes.css) ·
[Extras CSS](https://github.com/sniperwolf/taggingJS/releases/download/v2.2.0/tag-extras.css) ·
[Offline demos](https://github.com/sniperwolf/taggingJS/releases/download/v2.2.0/taggingjs-demo-2.2.0.tgz) ·
[Release notes](https://github.com/sniperwolf/taggingJS/releases/tag/v2.2.0)

- [npm](https://www.npmjs.com/package/jquery-taggingjs) — `npm install jquery-taggingjs@2.2.0 jquery`
- [Composer](https://packagist.org/packages/sniperwolf/taggingjs) — `composer require "sniperwolf/taggingjs:^2.2"`
- Bower — `bower install taggingJS#2.2.0`
- [cdnjs](https://cdnjs.com/libraries/jquery-taggingjs) — [Core JS](https://cdnjs.cloudflare.com/ajax/libs/jquery-taggingjs/2.2.0/tagging.min.js) · [Full JS](https://cdnjs.cloudflare.com/ajax/libs/jquery-taggingjs/2.2.0/tagging.full.min.js) · [CSS](https://cdnjs.cloudflare.com/ajax/libs/jquery-taggingjs/2.2.0/example/tag-basic-style.css)
- jsDelivr — [JavaScript](https://cdn.jsdelivr.net/gh/sniperwolf/taggingJS@2.2.0/tagging.min.js) · [CSS](https://cdn.jsdelivr.net/gh/sniperwolf/taggingJS@2.2.0/example/tag-basic-style.css)
- UNPKG — [JavaScript](https://unpkg.com/jquery-taggingjs@2.2.0/tagging.min.js) · [CSS](https://unpkg.com/jquery-taggingjs@2.2.0/example/tag-basic-style.css)

Upgrading from 1.x? Read the [migration notes](https://github.com/sniperwolf/taggingJS/blob/v2.0.0/CHANGELOG.md#upgrading-from-1x).

## Getting started

Copy `tagging.min.js` and optionally `example/tag-basic-style.css` to your site.
Composer installs these files under `vendor/sniperwolf/taggingjs/`.
Load one copy of jQuery (3.7.1 or later in the 3.x or 4.x series) before the plugin.
Use a container such as a `div` so taggingJS can insert the input and tags.

For existing Bower projects, the manifest also accepts jQuery 1.12.4 and 2.2.4
to allow staged upgrades. Both branches are [unsupported by jQuery](https://jquery.com/support/).
Use the latest 4.x release for new installations.

```html
<link rel="stylesheet" href="tag-basic-style.css">

<form method="post">
  <label for="topic-input">Topics</label>
  <button type="submit">Save</button>
  <div id="topics" data-tags-input-name="topics">coffee, tea</div>
</form>

<script src="jquery.min.js"></script>
<script src="tagging.min.js"></script>
<script>
  const box = $("#topics");
  box.tagging({ placeholder: "Add a topic", "no-spacebar": true });
  box.find(".type-zone").attr("id", "topic-input");
</script>
```

With the defaults, press Enter, comma or Space to add a tag. Moving focus away
also commits the draft. Backspace and Delete remove the last tag when the field
is empty. The example disables Space as a separator to allow multi-word topics.

[Playground](https://sniperwolf.github.io/taggingJS/extras.html) ·
[Classic demo](https://sniperwolf.github.io/taggingJS/) ·
[Form example](https://sniperwolf.github.io/taggingJS/form.html) ·
[CodePen 2.2.0](https://codepen.io/sniperwolf/pen/JoJPEwo) ·
[Classic CodePen](https://codepen.io/sniperwolf/pen/rNVrYJ)

Open `example/extras.html` in the offline archive or run `npm run demo` there to try AJAX.

If you see `tagging is not a function`, check that both scripts loaded in order
and that a second copy of jQuery did not replace the first. After loading,
`typeof jQuery.fn.tagging` should return `"function"`.

### Using npm with a bundler

Run `npm install jquery-taggingjs@2.2.0 jquery`.
Keep the form and stylesheet from [Getting started](#getting-started).
Replace the three script tags with a browser module. This example uses
top-level `await`, so build it as an ES module and load it with `type="module"`.

```js
import $ from "jquery";

window.jQuery = $;
await import("jquery-taggingjs");

const box = $("#topics");
box.tagging({ placeholder: "Add a topic", "no-spacebar": true });
box.find(".type-zone").attr("id", "topic-input");
```

The plugin registers on `window.jQuery`. A static `import "jquery-taggingjs"`
runs before the assignment, even if it appears later in the file. The dynamic
import above makes the order explicit. Use a single copy of jQuery and run
this code on the client only.

## Optional features

**[Tag validation](https://sniperwolf.github.io/taggingJS/validation.html)** — Both options are off by default in the core and full builds.
Open `example/validation.html` in the offline archive to try both.

```js
$("#cities").tagging({
    "no-spacebar": true,
    trim: true,
    validate: value => value.length >= 3
});
```

The callback runs after the built-in checks. Rejected tags add no form field
and trigger no `add:after` event. Always validate submitted values on the server.

**Quick start** — Load the full build after jQuery or jQuery Slim. It initializes
only elements marked with `data-tagging` or `data-tagging="true"` at DOM ready.

```html
<link rel="stylesheet" href="tag-basic-style.css">
<link rel="stylesheet" href="tag-extras.css">
<link rel="stylesheet" href="tag-themes.css">

<div data-tagging data-theme="dark" data-clipboard="true"
     data-placeholder="Add a city" data-suggestions='["Rome","Milan","Paris"]'></div>
<script src="jquery.slim.min.js"></script>
<script src="tagging.full.min.js"></script>
```

**Modular setup** — Keep the 2.7 kB gzip core and your existing initialization.
Load selected modules before `.tagging()` or add `tagging.auto.js` last for HTML
initialization. The full build includes all four scripts in under 4 KiB gzip,
excluding jQuery and CSS.

| File | How to enable it |
| --- | --- |
| `tagging.clipboard.min.js` | Set `clipboard: true`. In an empty field, paste two or more comma- or line-separated tags. Use Ctrl/Cmd+A then Ctrl/Cmd+C to copy them. Use `clipboard: { separator: ";" }` to change the separator. |
| `tagging.suggestions.min.js` | Set `suggestions: ["Rome", "Milan"]`. Choose with ↑/↓ and Enter or click. Escape dismisses the list. Free typing still works. |
| `example/tag-extras.css` | Load after the base style for the selection outline and suggestion menu. |
| `example/tag-themes.css` | Load after the base style and set `data-theme` to `bootstrap`, `flat`, `dark` or `colored` on each editor. No CSS framework is required. |

For a remote list, point the suggestions module at an endpoint returning a JSON
array of strings. Only this mode sends the draft to a server, as a GET parameter
named `q`. This example waits for two characters, then 200 ms of inactivity.

```js
$("#cities").tagging({
    suggestions: { url: "/api/tags", minLength: 2, debounce: 200 },
    "no-spacebar": true
});
```

Use `{ items: ["Rome", "Milan"], minLength: 2 }` for a local minimum length.
The menu shows up to six results. Use `allowed-words` to restrict submissions.
Both modules use the same validation, events and hidden inputs as typed tags.

## Forms and events

Each submitted field is named `tag[]` by default. In the example above,
`new FormData(document.querySelector("form")).getAll("topics[]")` returns
`["coffee", "tea"]`. In PHP use `$_POST["topics"] ?? []`. Validate the submitted
values on the server. An empty editor sends no tag fields.

Bind handlers to the container **before** initialization to observe initial tags too.
Each successful change triggers one event with the stored text and the instance.

```js
const box = $("#topics");
box.on("add:after remove:after", function (event, text, instance) {
    console.log(event.type, text, instance.getTags());
});
box.tagging();

box.tagging("add", ["Green tea", "Milk"]);
box.tagging("remove", "green tea");
const tags = box.tagging("getTags");
```

### Restoring tags on form reset

A native form reset leaves the current tags in place. To restore the original
values, put `<button type="reset">Reset</button>` **before the editor** inside
the form. By default, leaving the input commits a draft. If a tag wraps onto
a new line, a button below the editor can move out from under the pointer
during the click. This applies to Save buttons too.

Save the initial tags right after initializing `box`, before any edits.

```js
const initialTags = box.tagging("getTags");
box.closest("form").on("reset", () => {
    box.tagging("reset");
    box.tagging("add", initialTags);
});
```

The plugin's `reset` method clears the tags and draft. Adding the saved array
restores both the visible tags and the submitted fields. Try the Reset button
in the [validation demo](https://sniperwolf.github.io/taggingJS/validation.html).

## Available options

Pass an options object to `.tagging(options)`. An element's `data-*` attributes
take precedence, including `false`, `0` and empty strings. Use JSON for arrays
and JavaScript for functions.

```html
<div class="topics" data-tag-on-blur="false" data-allowed-words='["tea","coffee"]'></div>
```

```js
$(".topics").tagging({
    "no-duplicate-tag-char": true,
    "no-duplicate-callback": null,
    "allowed-words-callback": function (messages) {
        console.log(messages[0]);
    }
});
```

| Option | Default | Effect |
| --- | --- | --- |
| `placeholder` | `""` | Show a hint in the empty input. |
| `pre-tags-separator` | `", "` | Split initial container text and explicit `refresh` text. |
| `tags-input-name` | `"tag"` | Base field name. The plugin appends `[]`. |
| `tags-limit` | `0` | Maximum number of tags, including initial and programmatic additions. Zero means unlimited. |
| `case-sensitive` | `false` | Keep original case when true. Otherwise store and compare lowercase text. |
| `trim` | `false` | Strip outer whitespace and skip empty tags. Keep internal spaces. Also available as `data-trim="true"`. |
| `validate` | unset | JavaScript function `validate(value, editor)`. Return `true` synchronously to accept the normalized value. |
| `tag-char` | `"#"` | Prefix displayed before the stored text. |
| `no-duplicate-tag-char` | `false` | Strip one leading prefix before validation. A prefix alone creates no tag. |
| `no-duplicate` | `true` | Reject repeated tags. |
| `allowed-words` | `[]` | Accept only exact matches when the list is nonempty. |
| `forbidden-words` | `[]` | Reject tags containing a listed substring, even if allowed. |
| `forbidden-chars` | `[".", "_", "?"]` | Block characters in typed and pasted input. Explicit JS values and initial tags bypass this keyboard filter. |
| `tag-on-blur` | `true` | Add a pending tag when focus leaves the input. |
| `edit-on-delete` | `true` | Put a removed tag back in the input for editing. Removal by name leaves the draft alone. |
| `no-comma`, `no-enter`, `no-spacebar` | `false` | Disable the corresponding separator. |
| `no-backspace`, `no-del` | `false` | Disable the corresponding removal key. |
| `close-char` | `"&times;"` | Removal button text. Both this and `tag-char` accept character references such as `&#10005;`. |
| `tag-box-class`, `tag-box-editable-class` | `"tagging"`, `"editable"` | Container classes. The latter is removed at the limit. |
| `tag-class`, `close-class`, `type-zone-class` | `"tag"`, `"tag-i"`, `"type-zone"` | Classes for a tag, its removal button and the input. |

Each validation rule below has a `-callback` option (default `window.alert`) and
a `-text` option. Set the callback to `null` for silent rejection. Functions
receive a one-element array containing the message, as in 1.x.

| Rule | Message prefix |
| --- | --- |
| `no-duplicate` | `Duplicate tag:` |
| `allowed-words` | `Tag not allowed:` |
| `forbidden-words` | `Forbidden word:` |
| `forbidden-chars` | `Forbidden character:` |

Scope styles to the container to customize individual boxes. For example,
`#topics .tag { background: rebeccapurple; }` changes only that editor.
Use `#topics:focus-within` to style a focused editor.

## Available methods

Initialization returns an array of jQuery-wrapped containers. Call methods on
the original selection, for example `$("#topics").tagging("getTags")`.
Method calls on multiple editors return their results in selection order.

| Method | Argument and behavior |
| --- | --- |
| `add` | Add a string or an array of strings. An empty string or omitted argument commits the draft. |
| `remove` | Remove the last tag, all matches for a string, a specific tag object or an array of targets. Returns `"Error -> Tag not found"` for a missing single tag. |
| `getTags`, `getTagsObj` | Read the stored strings or the corresponding jQuery objects. |
| `reset`, `removeAll` | Remove all tags and clear the draft. |
| `refresh` | Rebuild current tags when the argument is empty or omitted. Pass a nonempty separated string to replace them. |
| `valInput` | Get the draft, or set it by passing a string. |
| `emptyInput`, `focusInput` | Clear and focus the draft, or just focus it. Use `valInput` with `""` to clear without focusing. |
| `getDataOptions` | Read the recognized data attributes. |
| `getSpecialKeys`, `getSpecialKeysD` | Read one key map or separate `add` and `remove` maps. |
| `addSpecialKeys`, `removeSpecialKeys` | Customize one editor's keys as shown below. |
| `destroy` | Remove the editor, its fields and its click handler. Call `.tagging()` again to initialize it. |

Use [KeyboardEvent.key](https://developer.mozilla.org/en-US/docs/Web/API/KeyboardEvent/key)
strings for new bindings. The built-in maps retain the numeric codes from 1.3.3.
When Tab is configured as a separator, it commits a draft and still moves focus
out of an empty field.

```js
box.tagging("addSpecialKeys", ["add", { tab: "Tab" }]);
box.tagging("removeSpecialKeys", ["add", "Tab"]);
box.tagging("addSpecialKeys", ["remove", { left: 37 }]);
box.tagging("removeSpecialKeys", ["remove", 37]);
```

To read a clicked tag without its prefix or close icon, use its form value.

```js
box.on("click", ".tag", function () {
    console.log($(this).children("input[type=hidden]").val());
});
```

## Development

See [CONTRIBUTING.md](https://github.com/sniperwolf/taggingJS/blob/master/CONTRIBUTING.md)
for the browser tests and reproducible build. See [CHANGELOG.md](CHANGELOG.md)
for release notes.

Copyright © 2014 Fabrizio Fallico. [MIT license](LICENSE.md).
