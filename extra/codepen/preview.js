// Assemble the three editor panels with the local builds, without contacting CodePen.
const fs = require("node:fs");
const path = require("node:path");

function preview() {
    const read = file => fs.readFileSync(path.join(__dirname, file), "utf8");
    const css = ["tag-basic-style", "tag-themes", "tag-extras"]
        .map(name => read("../../example/" + name + ".css")).join("\n");
    return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>taggingJS · Cities to visit</title>
<style>${css}\n${read("style.css")}</style>
</head>
<body>
${read("body.html")}
<script>${read("../../node_modules/jquery/dist/jquery.slim.min.js")}</script>
<script>${read("../../tagging.full.min.js")}</script>
<script>${read("script.js")}</script>
</body>
</html>`;
}

if (require.main === module) process.stdout.write(preview());
module.exports = preview;
