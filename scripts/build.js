const assert = require("node:assert/strict");
const fs = require("node:fs");
const { minify } = require("terser");
const pkg = require("../package.json");

async function build() {
    const source = fs.readFileSync("tagging.js", "utf8");
    const { version, peerDependencies } = pkg;
    assert.ok(source.startsWith("// taggingJS v" + version + "\n"), "Check tagging.js version");
    for (const file of ["bower.json", "taggingjs.jquery.json"]) {
        const manifest = JSON.parse(fs.readFileSync(file, "utf8"));
        assert.equal(manifest.version, version, file + " version");
        assert.equal(manifest.dependencies.jquery, peerDependencies.jquery, file + " jQuery range");
    }

    const { code } = await minify(source);
    const output = "/*! taggingJS v" + version + " | (c) Fabrizio Fallico | MIT */\n" + code + "\n";
    if (process.argv.includes("--check")) {
        assert.ok(fs.readFileSync("tagging.min.js", "utf8") === output, "Run npm run build");
    } else {
        fs.writeFileSync("tagging.min.js", output);
    }
}

build().catch(error => {
    console.error(error);
    process.exitCode = 1;
});
