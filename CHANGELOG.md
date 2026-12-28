# Changelog

## 2.2.0

- Add optional `trim` and synchronous `validate(value, editor)` to the core and
  full builds. Defaults stay unchanged. See the [validation demo](https://sniperwolf.github.io/taggingJS/validation.html).
  Thanks to [jcblw](https://github.com/jcblw/taggingjs/commit/6eadef703c7603f9784054a0623d18cf035d14d8)
  and [joabac](https://github.com/joabac/taggingJS/commit/5dfb1d09c91741f6ec71fe579f17258db552a86a)
  for the ideas.
- Add a Composer manifest for `sniperwolf/taggingjs`, inspired by
  [Silvestra](https://github.com/Silvestra/taggingJS/commit/698d317abc5194bf98252424626442bf3fe9a2ce).

## 2.1.1

- Announce “Suggestions closed” to screen readers when Escape dismisses an open
  list. The draft and keyboard focus stay in the input.

## 2.1.0

- Add four optional CSS themes for individual editors ([#2](https://github.com/sniperwolf/taggingJS/issues/2)).
- Copy all tags and paste lists with the optional clipboard module ([#7](https://github.com/sniperwolf/taggingJS/issues/7)).
- Offer keyboard and pointer suggestions from local arrays or a JSON endpoint
  ([#9](https://github.com/sniperwolf/taggingJS/issues/9), [#31](https://github.com/sniperwolf/taggingJS/issues/31)).
  The implementation uses native browser APIs and requires no Typeahead plugin.
- Include a full build with opt-in HTML initialization and a separate playground.
  Existing core users can keep the same scripts, styles and configuration.

## 2.0.0

- Limit tags to an optional list of allowed words ([#58](https://github.com/sniperwolf/taggingJS/pull/58)).
  Strip an optional leading tag prefix ([#42](https://github.com/sniperwolf/taggingJS/pull/42)).
- Support placeholders, tag limits and `add:after` and `remove:after` events.
- Handle empty Backspace and Delete ([#63](https://github.com/sniperwolf/taggingJS/pull/63)).
  Remove tags with spaces and punctuation ([#54](https://github.com/sniperwolf/taggingJS/pull/54))
  and keep identical tags independent.
- Respect falsy data attributes, accept silent validation callbacks and keep custom
  key bindings local to each editor. Initialization and blur no longer steal focus.
- Build the minified script reproducibly and test both distributions in real browsers.
- Keep the classic demo layout and tag styling offline. A separate form example
  previews submitted values. The remove control has a larger click area and
  the editor shows a focus outline.

### Upgrading from 1.x

- Load jQuery 3.7.1 or later in the 3.x or 4.x series. Use the latest 4.x release
  for new projects. Bower alone also accepts the existing 1.12.4 and 2.2.4 pins
  for migrations. These versions are [out of support](https://jquery.com/support/).
- The public key maps keep their 1.3.3 numeric codes. Built-in separators use
  the typed character when available to support different keyboard layouts.
- Tag values are plain text. The `tag-char` and `close-char` options accept
  characters and character references. Use CSS for icons that relied on HTML.
- The existing `a.tag-i` removal control supports Enter and Space.
  Removing by name deletes every match. Clicking a control removes only that tag.
- Use `focusInput` to focus the editor explicitly. A nonzero `tags-limit` also
  applies to initial text and calls to `add`. Use `reset` to clear all tags.
- Replace `grunt dist` with `npm run build`. The demo shares the root source file.

## [1.3.3](https://github.com/sniperwolf/taggingJS/releases/tag/v1.3.3) · 2014-10-24

Added tag creation on blur and fixed [#22](https://github.com/sniperwolf/taggingJS/issues/22),
[#24](https://github.com/sniperwolf/taggingJS/issues/24), [#26](https://github.com/sniperwolf/taggingJS/issues/26)
and [#28](https://github.com/sniperwolf/taggingJS/issues/28).

## [1.3.1](https://github.com/sniperwolf/taggingJS/releases/tag/v1.3.1) · 2014-04-28

Reworked the plugin, introduced public methods and custom keys, and fixed
[#6](https://github.com/sniperwolf/taggingJS/issues/6), [#8](https://github.com/sniperwolf/taggingJS/issues/8),
[#16](https://github.com/sniperwolf/taggingJS/issues/16), [#17](https://github.com/sniperwolf/taggingJS/issues/17)
and [#19](https://github.com/sniperwolf/taggingJS/issues/19).
