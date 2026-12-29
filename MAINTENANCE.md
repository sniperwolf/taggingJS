# Maintenance

## Release status · 2026-12-29

[2.2.0](https://github.com/sniperwolf/taggingJS/releases/tag/v2.2.0) shipped on
2026-12-28 after [#67](https://github.com/sniperwolf/taggingJS/pull/67).
The [validation demo](https://sniperwolf.github.io/taggingJS/validation.html)
shows the new opt-in `trim` and `validate` options. See the [changelog](CHANGELOG.md)
for earlier releases and the [README](README.md#download-220) for downloads.

## Distribution

Run the [release checks](CONTRIBUTING.md#release-checks) from a clean checkout.
Use the release tag as the reference when checking published files.

| Channel | How to check a release |
| --- | --- |
| [GitHub](https://github.com/sniperwolf/taggingJS/releases) | Attach the eight scripts, three stylesheets, npm tarball, offline demo and CodePen archives, and `SHA256SUMS`. Verify the downloaded files against the checksums. |
| [npm](https://www.npmjs.com/package/jquery-taggingjs) and [UNPKG](https://unpkg.com/jquery-taggingjs@2.2.0/?meta) | Publish as `jquery-taggingjs`. The package named `taggingjs` belongs to a fork. Compare the registry tarball with the GitHub asset and check versioned UNPKG URLs. |
| [Packagist](https://packagist.org/packages/sniperwolf/taggingjs) | Automatic updates are enabled. Check that the stable version points to the tagged commit. In a disposable project, run `composer require "sniperwolf/taggingjs:2.2.0"` for this release. Check `vendor/sniperwolf/taggingjs/` and load jQuery separately. |
| [cdnjs](https://cdnjs.com/libraries/jquery-taggingjs) | [The package request](https://github.com/cdnjs/packages/pull/2363) merged. The [file map](https://github.com/cdnjs/packages/blob/master/packages/j/jquery-taggingjs.json) tracks npm. Check the [versioned file list](https://api.cdnjs.com/libraries/jquery-taggingjs/2.2.0) for the core, full build, optional modules and CSS under `example/`. |
| [Bower](https://registry.bower.io/packages/taggingJS) and [jsDelivr](https://data.jsdelivr.com/v1/package/gh/sniperwolf/taggingJS) | Check the Git tag with `bower install taggingJS#2.2.0` and compare the pinned jsDelivr `/gh/` files with the release. |
| [GitHub Pages](https://sniperwolf.github.io/taggingJS/) and [CodePen](extra/codepen/README.md) | Keep the [classic Pen](https://codepen.io/sniperwolf/pen/rNVrYJ) separate from [Cities to visit](https://codepen.io/sniperwolf/pen/JoJPEwo). Run `npm run demo` to preview both the [playground](https://sniperwolf.github.io/taggingJS/extras.html) with local AJAX and the second Pen. |
| [jQuery Plugin Registry](https://plugins.jquery.com/) | The site is a static archive. Keep `taggingjs.jquery.json` in sync for existing tools. |

On 2026-12-29, all eight scripts and three stylesheets from the 2.2.0 tag
matched the GitHub assets and the pinned cdnjs, UNPKG and jsDelivr files byte
for byte. The npm tarball matched the GitHub asset. Packagist listed `v2.2.0`
at [ad3e949](https://github.com/sniperwolf/taggingJS/commit/ad3e949).

## Issues awaiting feedback · 2026-12-29

On 2026-12-28 we asked three reporters to retest with 2.0.0. Check their replies
after the seven-day window ends on 2027-01-04 at 11:38:20 UTC. Close each issue
if no problem remains. Reporters can still reply afterward.

- [#55](https://github.com/sniperwolf/taggingJS/issues/55#issuecomment-8148981833) — Check the event bindings on the original container before initialization.
- [#56](https://github.com/sniperwolf/taggingJS/issues/56#issuecomment-8148982853) — Ask for the exact `data-*` attribute if a falsy value is still ignored.
- [#57](https://github.com/sniperwolf/taggingJS/issues/57#issuecomment-8148983676) — Check script order, the jQuery version and earlier console errors.

[#31](https://github.com/sniperwolf/taggingJS/issues/31#issuecomment-8152385249)
has a separate question with no deadline. The 2.1.0 suggestions module supports
local lists and JSON endpoints. Confirm whether the reporter needs an existing
Typeahead data source or template before closing it.

## Historical 2.0.0 review · 2026-12-28

We compared [master at 936a2bd](https://github.com/sniperwolf/taggingJS/commit/936a2bd)
and the four then-open pull requests with the previous public tag, `v1.3.3`.
The following table records the 24 issues open before the 2.0.0 release.

### Issue review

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
| [#50](https://github.com/sniperwolf/taggingJS/issues/50) | Published [2.0.0](https://github.com/sniperwolf/taggingJS/releases/tag/v2.0.0) after merging [#64](https://github.com/sniperwolf/taggingJS/pull/64). |
| [#2](https://github.com/sniperwolf/taggingJS/issues/2) | The optional stylesheet and per-box examples covered basic customization in 2.0.0. Four themes followed in 2.1.0. |
| [#7](https://github.com/sniperwolf/taggingJS/issues/7) | Deferred bulk operations in 2.0.0. The optional clipboard module shipped in 2.1.0. |
| [#9](https://github.com/sniperwolf/taggingJS/issues/9), [#31](https://github.com/sniperwolf/taggingJS/issues/31) | The 2.0.0 allowed list only validated submitted tags. Version 2.1.0 added suggestions using native browser APIs. |
| [#33](https://github.com/sniperwolf/taggingJS/issues/33) | Inline tokens in prose would need a different editing model. This plugin edits a list of tags. |

### Historical pull requests

GitHub marked #42, #54, #58 and #63 as merged on 2026-12-28. Ten earlier PRs
had already merged (#11, #15, #23, #27, #35, #39, #43, #45, #51 and #52).
The seven below were closed without a GitHub merge.

| PR | Review outcome |
| --- | --- |
| [#6](https://github.com/sniperwolf/taggingJS/pull/6) | Keep multi-word tags via `no-spacebar`, the placeholder and existing change events. |
| [#13](https://github.com/sniperwolf/taggingJS/pull/13) | Tab is opt-in via `addSpecialKeys`. With no draft, Tab now lets focus leave the editor. |
| [#14](https://github.com/sniperwolf/taggingJS/pull/14) | The same commit was merged through #15. |
| [#19](https://github.com/sniperwolf/taggingJS/pull/19) | Tested removing and re-adding the same value against 1.3.3. |
| [#38](https://github.com/sniperwolf/taggingJS/pull/38) | Tested JavaScript field names and HTML overrides. Dropping data attributes would break documented precedence. |
| [#40](https://github.com/sniperwolf/taggingJS/pull/40) | Documented reading the hidden input. An extra span would inherit the prefix styles in existing themes. |
| [#41](https://github.com/sniperwolf/taggingJS/pull/41) | Superseded by #42, with optional prefix removal. |

### Dependency review

The original Grunt manifest had no lockfile. Resolving it in isolation without
running package scripts yielded 22 npm audit findings in development dependencies
(7 critical, 8 high, 6 moderate, 1 low). The new lockfile returned zero on the
review date. These counts reflect known dependency advisories at that time.
