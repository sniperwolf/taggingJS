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
- Run `npm run test:legacy` with local Git tags `v1.3.3` and `v2.0.0`.
  It compares behavior with jQuery 3.7.1 and 4.1.0 respectively, then checks
  the classic demo and the 2.0.0 form at five widths between 320 and 1280 px.
  Pass a local jQuery path after `--` to override both defaults.
- For WebKit, run `npx playwright install webkit` and `BROWSER=webkit npm test`.
  Repeat with `BROWSER=webkit npm run test:legacy`. On Linux use Playwright's `--with-deps` installer option if needed.
- Open `example/index.html` locally for the classic demo and `example/form.html`
  to check the submitted values. Run `npm run demo` to try `example/extras.html`
  with local AJAX. All three pages work offline after installation, with AJAX
  disabled when opening the playground directly.
- The same server previews the [second CodePen](extra/codepen/README.md)
  at `/codepen/` with local scripts and styles. Keep the classic Pen separate.

Keep the public API stable. Use the existing jQuery style, four spaces in JavaScript
and Conventional Commits. Describe the affected behavior and the tests you ran.

## Release checks

Update the version in the source header, package and lock files, Bower and jQuery
manifests, README and changelog. Keep the jQuery range in sync, with the two
legacy pins confined to Bower. Run both browsers, `npm run test:legacy`,
`npm audit` and `npm pack --dry-run`. Inspect the tarball
contents and verify the npm name and publisher permissions before publication.
The [maintenance notes](MAINTENANCE.md) cover distribution channels and open issues.
The CI workflow runs tests only. Releases require separate approval.
