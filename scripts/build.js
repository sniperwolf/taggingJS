const assert = require("node:assert/strict");
const fs = require("node:fs");
const { gzipSync, brotliCompressSync } = require("node:zlib");
const { minify } = require("terser");
const pkg = require("../package.json");

async function build() {
    const source = fs.readFileSync("tagging.js", "utf8");
    const { version, peerDependencies } = pkg;
    assert.ok(source.startsWith("// taggingJS v" + version + "\n"), "Check tagging.js version");
    for (const file of ["bower.json", "taggingjs.jquery.json"]) {
        const manifest = JSON.parse(fs.readFileSync(file, "utf8"));
        assert.equal(manifest.version, version, file + " version");
        const legacyPins = file === "bower.json" ? " || 2.2.4 || 1.12.4" : "";
        assert.equal(manifest.dependencies.jquery, peerDependencies.jquery + legacyPins, file + " jQuery range");
    }

    const read = name => fs.readFileSync("tagging." + name + ".js", "utf8");
    const clipboard = read("clipboard"), suggestions = read("suggestions");
    const builds = {
        "tagging.min.js": source,
        "tagging.clipboard.min.js": clipboard,
        "tagging.suggestions.min.js": suggestions,
        "tagging.full.min.js": [source, clipboard, suggestions, read("auto")].join("\n")
    };
    const sizes = {};
    for (const [file, input] of Object.entries(builds)) {
        const { code } = await minify(input);
        const output = "/*! taggingJS v" + version + " | (c) Fabrizio Fallico | MIT */\n" + code + "\n";
        if (process.argv.includes("--check")) {
            assert.ok(fs.readFileSync(file, "utf8") === output, "Run npm run build for " + file);
        } else {
            fs.writeFileSync(file, output);
        }
        sizes[file] = size(output);
    }
    if (process.argv.includes("--size")) {
        for (const file of pkg.files.filter(file => file.endsWith(".css"))) {
            sizes[file] = size(fs.readFileSync(file));
        }
        console.table(sizes);
    }
    if (process.argv.includes("--check")) {
        assert.ok(sizes["tagging.min.js"].gzip <= 2720, "Core exceeds 2720 bytes gzip");
        assert.ok(sizes["tagging.full.min.js"].gzip <= 4096, "Full build exceeds 4 KiB gzip");
    }
}

function size(data) {
    return {
        bytes: Buffer.byteLength(data),
        gzip: gzipSync(data, { level: 9 }).length,
        brotli: brotliCompressSync(data).length
    };
}

build().catch(error => {
    console.error(error);
    process.exitCode = 1;
});
