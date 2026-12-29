# Contributing to taggingJS

Use Node.js 26 and npm. From the project root, install the locked dependencies
and the headless browser once.

```sh
npm ci --ignore-scripts
npx playwright install --only-shell chromium
npm run check
```

- Edit the relevant source file and add a focused regression in `test/`.
  Run `npm run build` to regenerate the minified core, modules and full build.
- Run `npm run check` to verify manifests, generated files, gzip limits and
  browser tests. Tests use local jQuery and start their own loopback server
  for the playground. Run `npm run size` for raw, gzip and Brotli sizes in bytes.
  The gzip limits are 2,720 bytes for the core and 4,096 for the full build,
  excluding jQuery and CSS.
- Run `npm run test:legacy` with local Git tags `v1.3.3`, `v2.0.0` and `v2.1.1`.
  It compares 1.x with jQuery 3.7.1 and 2.x with jQuery 4.1.0, including
  whitespace, events, form fields and the 2.1.1 clipboard and suggestions modules.
  It checks the classic demo and the 2.0.0 form at five widths between 320 and 1280 px.
  Pass a local jQuery path after `--` to override both defaults.
- For WebKit, run `npx playwright install webkit` and `BROWSER=webkit npm test`.
  Repeat with `BROWSER=webkit npm run test:legacy`. On Linux use Playwright's `--with-deps` installer option if needed.
- Open `example/index.html` for the classic demo, `example/form.html` for form
  values and `example/validation.html` for trimming and custom validation.
  All demos work offline after installation. Run `npm run demo` to enable
  local AJAX in the playground at `example/extras.html`.
- The same server previews the [second CodePen](extra/codepen/README.md)
  at `/codepen/` with local scripts and styles. Keep the classic Pen separate.

Keep the public API stable. Use the existing jQuery style, four spaces in JavaScript
and Conventional Commits. Describe the affected behavior and the tests you ran.

## Local Composer check

From a disposable PHP project next to this checkout, install the working tree
without publishing it. Adjust the relative path if needed.

```sh
composer config repositories.taggingjs path ../taggingjs
composer require "sniperwolf/taggingjs:@dev"
```

Check the scripts and CSS under `vendor/sniperwolf/taggingjs/`.

## Release checks

Update the version in the source header, package and lock files, Bower and jQuery
manifests, README, changelog and [CodePen setup](extra/codepen/README.md#codepen-setup).
Keep the jQuery range in sync, with the two legacy pins confined to Bower.
Composer reads the version from the Git tag.
Run `composer validate --strict`, both browsers, `npm run test:legacy`,
`npm audit` and `npm pack --dry-run`. Inspect the tarball
contents and verify the npm name and publisher permissions before publication.
CI checks the build, browser behavior and packaging. Releases require separate approval.
After publication, [verify distribution](MAINTENANCE.md#distribution) and update
the release status, pinned versions and verification date in the maintenance notes.
