# taggingJS · Cities to visit

[Cities to visit](https://codepen.io/sniperwolf/pen/JoJPEwo) shows HTML auto-init,
themes, local suggestions, clipboard shortcuts, trimming and live form values.
Keep the [classic Pen](https://codepen.io/sniperwolf/pen/rNVrYJ) separate.

## Local review

In the Pen archive, open `preview.html` directly. No installation is needed.
In the repository, run `npm run demo` and open the printed `/codepen/` URL.
The standalone preview can also be generated from the repository root with
`node extra/codepen/preview.js > preview.html`. The preview uses local assets.
Use the separate playground for the live AJAX example.

## CodePen setup

Use `body.html`, `style.css` and `script.js` in the HTML, CSS and JS panels
without preprocessors. Set the viewport to `width=device-width, initial-scale=1`
and load the resources below in order.

**CSS**

1. `https://cdn.jsdelivr.net/gh/sniperwolf/taggingJS@2.2.0/example/tag-basic-style.css`
2. `https://cdn.jsdelivr.net/gh/sniperwolf/taggingJS@2.2.0/example/tag-themes.css`
3. `https://cdn.jsdelivr.net/gh/sniperwolf/taggingJS@2.2.0/example/tag-extras.css`

**JavaScript**

1. `https://cdn.jsdelivr.net/npm/jquery@4.1.0/dist/jquery.slim.min.js`
2. `https://cdn.jsdelivr.net/gh/sniperwolf/taggingJS@2.2.0/tagging.full.min.js`

For remote suggestions, replace the `data-suggestions` array with a JSON object
such as `{"url":"https://example.org/cities","minLength":2}`. Use an endpoint
that accepts a `q` parameter, returns a JSON array of strings and allows access
from your preview. The shipped Pen keeps the typed text on the device.
