# Maintenance

## 2.1.0

The [playground](example/extras.html) covers themes (#2), clipboard actions (#7)
and suggestions (#9, #31). Suggestions use built-in browser APIs. Check whether
this meets the Typeahead request before closing #31. Inline tokens in prose
(#33) remain outside the scope of a tag list editor.

## Historical 2.0.0 review · 2026-12-28

Reviewed [master at 936a2bd](https://github.com/sniperwolf/taggingJS/commit/936a2bd)
and the four open pull requests against the last public tag, `v1.3.3`.
The [2.0.0 changelog](CHANGELOG.md) covers the four local merges. The following
table records the 24 issues open before the 2.0.0 release.

## Issue review

| Issues | Assessment and action |
| --- | --- |
| [#30](https://github.com/sniperwolf/taggingJS/issues/30) | Empty Backspace, Delete and `remove()` now report a missing tag without firing an event. |
| [#44](https://github.com/sniperwolf/taggingJS/issues/44) | The out-of-range lookup passed `undefined` to `remove`. The basic loop terminated on master. Made last-tag removal explicit and tested repeated resets. |
| [#32](https://github.com/sniperwolf/taggingJS/issues/32), [#61](https://github.com/sniperwolf/taggingJS/issues/61) | A null validation callback now rejects silently. Enabled delimiters still work when listed as forbidden characters. |
| [#56](https://github.com/sniperwolf/taggingJS/issues/56) | Fixed data attributes that were ignored when false, zero or empty. |
| [#34](https://github.com/sniperwolf/taggingJS/issues/34) | Master used the typed key but the minified file lagged behind. Tested layout-sensitive comma handling and legacy numeric bindings in both. |
| [#36](https://github.com/sniperwolf/taggingJS/issues/36), [#37](https://github.com/sniperwolf/taggingJS/issues/37) | Initialization and blur leave focus alone. Use `:focus-within` to style a focused box. |
| [#20](https://github.com/sniperwolf/taggingJS/issues/20), [#46](https://github.com/sniperwolf/taggingJS/issues/46) | Added the `placeholder` option and an example with a separate visible label. |
| [#53](https://github.com/sniperwolf/taggingJS/issues/53) | Added exact allowed-word matching and a rejection callback. |
| [#21](https://github.com/sniperwolf/taggingJS/issues/21), [#29](https://github.com/sniperwolf/taggingJS/issues/29), [#55](https://github.com/sniperwolf/taggingJS/issues/55) | Master already had the events missing from 1.3.3. Tested them and documented how to listen before initialization. |
| [#49](https://github.com/sniperwolf/taggingJS/issues/49) | Documented per-container styling with a scoped CSS selector. |
| [#57](https://github.com/sniperwolf/taggingJS/issues/57) | Documented script order and the single-jQuery requirement. The original page was unavailable for diagnosis. |
| [#60](https://github.com/sniperwolf/taggingJS/issues/60) | Verified form field names in the browser and decoded the resulting array with PHP. No application server was involved. |
| [#4](https://github.com/sniperwolf/taggingJS/issues/4) | Replaced the build-only check with browser tests for both script variants. |
| [#50](https://github.com/sniperwolf/taggingJS/issues/50) | Prepared 2.0.0 locally. Publication remains pending. |
| [#2](https://github.com/sniperwolf/taggingJS/issues/2) | Defer extra themes. The optional stylesheet and per-box examples cover basic customization. |
| [#7](https://github.com/sniperwolf/taggingJS/issues/7) | Defer bulk clipboard operations until separator, selection and paste behavior are specified. |
| [#9](https://github.com/sniperwolf/taggingJS/issues/9), [#31](https://github.com/sniperwolf/taggingJS/issues/31) | Defer asynchronous suggestions and Typeahead integration. The allowed list only validates submitted tags. |
| [#33](https://github.com/sniperwolf/taggingJS/issues/33) | Inline tokens in prose would need a different editing model. This plugin edits a list of tags. |

## Historical pull requests

The four open PRs (#42, #54, #58 and #63) are merged locally. Git history
also includes the ten PRs merged upstream (#11, #15, #23, #27, #35, #39,
#43, #45, #51 and #52). The remaining seven were closed without a GitHub merge.

| PR | Review outcome |
| --- | --- |
| [#6](https://github.com/sniperwolf/taggingJS/pull/6) | Keep multi-word tags via `no-spacebar`, the placeholder and existing change events. |
| [#13](https://github.com/sniperwolf/taggingJS/pull/13) | Tab is opt-in via `addSpecialKeys`. With no draft, Tab now lets focus leave the editor. |
| [#14](https://github.com/sniperwolf/taggingJS/pull/14) | The same commit was merged through #15. |
| [#19](https://github.com/sniperwolf/taggingJS/pull/19) | Tested removing and re-adding the same value against 1.3.3. |
| [#38](https://github.com/sniperwolf/taggingJS/pull/38) | Tested JavaScript field names and HTML overrides. Dropping data attributes would break documented precedence. |
| [#40](https://github.com/sniperwolf/taggingJS/pull/40) | Documented reading the hidden input. An extra span would inherit the prefix styles in existing themes. |
| [#41](https://github.com/sniperwolf/taggingJS/pull/41) | Superseded by #42, with optional prefix removal. |

## Checks and distribution

Run the [release checks](CONTRIBUTING.md#release-checks) from a clean checkout.
The original Grunt manifest had no lockfile. Resolving it in isolation without
running package scripts yielded 22 npm audit findings in development dependencies
(7 critical, 8 high, 6 moderate, 1 low). The new lockfile returned zero on the
review date. These counts reflect known dependency advisories at that time.

## Distribution

| Channel | Maintenance notes |
| --- | --- |
| [GitHub](https://github.com/sniperwolf/taggingJS/releases/tag/v2.0.0) | The release tag follows the merge of [#64](https://github.com/sniperwolf/taggingJS/pull/64). Attach tested builds and offline examples for each new tag. |
| [Pages](https://sniperwolf.github.io/taggingJS/) and [CodePen](https://codepen.io/sniperwolf/pen/rNVrYJ) | Keep the classic examples pinned. Check a local copy before changing either. Static demos need a separate endpoint for AJAX. |
| [npm](https://www.npmjs.com/package/jquery-taggingjs) | Publish as `jquery-taggingjs`. The unscoped `taggingjs` package belongs to a fork. Verify the installed archive and versioned UNPKG URLs. |
| [Packagist](https://packagist.org/packages/submit) | Submit this repository once the first release with `composer.json` is tagged. Enable GitHub updates and verify `composer require sniperwolf/taggingjs:^2.2` in an empty project before announcing it. |
| [Bower](https://registry.bower.io/packages/taggingJS) and [jsDelivr](https://data.jsdelivr.com/v1/package/gh/sniperwolf/taggingJS) | Both use the Git tags. Check a pinned installation and compare the scripts and CSS with the release. |
| [jQuery](https://plugins.jquery.com/) | The registry is archived. Keep the legacy manifest in sync for existing tools. |
| [cdnjs](https://github.com/cdnjs/packages/pull/2363) | Follow the package request. Check the file list for optional bundles and CSS before advertising links. |
