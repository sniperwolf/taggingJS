# Changelog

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

### Upgrading from 1.x

- Load jQuery 3.7.1 or later in the 3.x or 4.x series. Use the latest 4.x release
  for new projects. The demo and browser tests include jQuery 4.
- The built-in key maps now expose `KeyboardEvent.key` strings, such as
  `"Enter"` and `","`. Custom numeric bindings still work. In key handlers,
  check the actual character to support different keyboard layouts.
- Tag labels and the prefix are rendered as text. Use characters instead of
  HTML for custom icons. The default `&times;` remains supported.
- The removal control is now a keyboard-accessible `button[type=button]`.
  Use `.tag-i` instead of `a.tag-i` in custom styles and refresh the optional CSS.
- Use `focusInput` to focus the editor explicitly. A nonzero `tags-limit` also
  applies to initial text and calls to `add`. Removing by text removes one match.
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
