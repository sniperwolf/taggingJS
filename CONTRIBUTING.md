# Contributing to taggingJS

Use Node.js 26 and npm. From the project root, install the locked dependencies
and the headless browser once.

```sh
npm ci --ignore-scripts
npx playwright install --only-shell chromium
npm run check
```

- Edit `tagging.js` and add a focused regression in `test/tagging.test.js`.
- Run `npm test` to exercise the checked-in source and minified file. Run
  `npm run build` to regenerate the latter after changing the source.
- Run `npm run check` to check the manifests and the minified file, then run
  all tests. The browser suite uses local jQuery files and requires no server.
- For WebKit, run `npx playwright install webkit` and `BROWSER=webkit npm test`.
  On Linux use Playwright's `--with-deps` installer option if needed.
- Open `example/index.html` locally for a manual form check.

Keep the public API stable. Use the existing jQuery style, four spaces in JavaScript
and Conventional Commits. Describe the affected behavior and the tests you ran.

## Release checks

Update the version in the source header, package and lock files, Bower and jQuery
manifests, README and changelog. Keep the jQuery version range in sync.
Run both browser suites, `npm audit` and `npm pack --dry-run`. Inspect the tarball
contents and verify the npm name and publisher permissions before publication.
The [maintenance notes](MAINTENANCE.md) cover distribution channels and open issues.
The CI workflow runs tests only. Releases require separate approval.
