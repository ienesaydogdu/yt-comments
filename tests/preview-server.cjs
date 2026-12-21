const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const { root, manifest } = require("./helpers/extension.cjs");
const { sendRecommendations } = require("./preview-recommendations.cjs");
const fixtures = path.join(__dirname, "fixtures");
const assets = manifest.content_scripts.flatMap((entry) => [...(entry.js || []), ...(entry.css || [])]);
const files = new Map(assets.map((file) => [`/${file}`, path.join(root, file)]));
files.set("/preview.js", path.join(fixtures, "preview.js"));
files.set("/preview.css", path.join(fixtures, "preview.css"));
files.set("/native-preview.js", path.join(fixtures, "native-preview.js"));

function renderPreview() {
  const scripts = [...manifest.content_scripts].reverse().flatMap((entry) => entry.js || []).map((file) => `<script src="/${file}"></script>`);
  const styles = manifest.content_scripts[0].css.map((file) => `<link rel="stylesheet" href="/${file}">`);
  return fs.readFileSync(path.join(fixtures, "preview.html"), "utf8")
    .replace("__EXTENSION_STYLES__", styles.join("\n"))
    .replace("__EXTENSION_SCRIPTS__", scripts.join("\n"));
}

function contentType(file) {
  return file.endsWith(".css") ? "text/css; charset=utf-8" : "text/javascript; charset=utf-8";
}

function sendMetadata(req, res) {
  const request = new URL(req.url, "http://127.0.0.1");
  const video = new URL(request.searchParams.get("url"));
  const index = Number(video.searchParams.get("v").replace("meta", ""));
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.end(JSON.stringify({ title: `Yüklenen video ${index}`, author_name: `Yüklenen kanal ${index}`,
    thumbnail_url: "https://i.ytimg.com/vi/jNQXAC9IVRw/hqdefault.jpg" }));
  console.log(`Metadata requested: video ${index}`);
}

function handleRequest(req, res) {
  const pathname = new URL(req.url, "http://127.0.0.1").pathname;
  if (pathname === "/oembed") return sendMetadata(req, res);
  if (pathname === "/recommendations") return sendRecommendations(req, res);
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
