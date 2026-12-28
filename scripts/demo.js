const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");

const files = new Set([
    "example/index.html", "example/form.html", "example/extras.html", "example/validation.html",
    "example/screen.css", "example/form.css", "example/extras.css",
    "example/fonts/pt-sans.woff2", "example/fonts/glyphicons.woff",
    "example/tag-basic-style.css", "example/tag-themes.css", "example/tag-extras.css",
    "node_modules/jquery/dist/jquery.min.js", "node_modules/jquery/dist/jquery.slim.min.js",
    "tagging.js", "tagging.full.min.js", "LICENSE.md"
]);
const types = {
    ".html": "text/html", ".css": "text/css", ".js": "text/javascript",
    ".woff": "font/woff", ".woff2": "font/woff2", ".md": "text/plain"
};
const cities = [
    "Acireale", "Amsterdam", "Athens", "Barcelona", "Bari", "Berlin", "Bologna", "Boston",
    "Brussels", "Copenhagen", "Dublin", "Florence", "Kyoto", "Lisbon",
    "London", "Madrid", "Melbourne", "Messina", "Miami", "Milan", "Montreal",
    "Naples", "New York", "Osaka", "Oslo", "Palermo", "Paris", "Porto", "Prague",
    "Ragusa", "Rio de Janeiro", "Rome", "Seoul", "Sydney", "Tokyo", "Venice", "Vienna"
];

function serve(req, res) {
    const { pathname, searchParams } = new URL(req.url, "http://127.0.0.1");
    if (pathname === "/") {
        res.writeHead(302, { Location: "/example/extras.html" }).end();
    } else if (pathname === "/codepen" || pathname === "/codepen/") {
        res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
        res.end(require("../extra/codepen/preview")());
    } else if (pathname === "/api/tags") {
        const q = (searchParams.get("q") || "").toLowerCase();
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify(cities.filter(name => name.toLowerCase().includes(q))));
    } else if (files.has(pathname.slice(1))) {
        fs.readFile(path.join(__dirname, "..", pathname), (err, body) => {
            if (err) return res.writeHead(404).end();
            res.writeHead(200, { "Content-Type": types[path.extname(pathname)] }).end(body);
        });
    } else {
        res.writeHead(404).end();
    }
}

if (require.main === module) {
    const server = http.createServer(serve);
    server.listen(Number(process.env.PORT) || 0, "127.0.0.1", () => {
        const url = "http://127.0.0.1:" + server.address().port;
        console.log(url + "/example/extras.html");
        console.log(url + "/example/validation.html");
        console.log(url + "/codepen/");
    });
}

module.exports = serve;
