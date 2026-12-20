const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const { root, manifest } = require("./helpers/extension.cjs");
const fixtures = path.join(__dirname, "fixtures");
const assets = [...manifest.content_scripts[0].js, ...manifest.content_scripts[0].css];
const files = new Map(assets.map((file) => [`/${file}`, path.join(root, file)]));
files.set("/preview.js", path.join(fixtures, "preview.js"));
files.set("/preview.css", path.join(fixtures, "preview.css"));

function renderPreview() {
  const scripts = manifest.content_scripts[0].js.map((file) => `<script src="/${file}"></script>`);
  const styles = manifest.content_scripts[0].css.map((file) => `<link rel="stylesheet" href="/${file}">`);
  return fs.readFileSync(path.join(fixtures, "preview.html"), "utf8")
    .replace("__EXTENSION_STYLES__", styles.join("\n"))
    .replace("__EXTENSION_SCRIPTS__", scripts.join("\n"));
}

function contentType(file) {
  return file.endsWith(".css") ? "text/css; charset=utf-8" : "text/javascript; charset=utf-8";
}

function handleRequest(req, res) {
  const pathname = new URL(req.url, "http://127.0.0.1").pathname;
  if (pathname === "/watch") {
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    return res.end(renderPreview());
  }
  const file = files.get(pathname);
  if (!file) { res.statusCode = 404; return res.end(); }
  res.setHeader("Content-Type", contentType(file));
  res.end(fs.readFileSync(file));
}

http.createServer(handleRequest).listen(4317, "127.0.0.1", () => {
  console.log("Fixture: http://127.0.0.1:4317/watch?v=fixture");
});
