const fs = require("node:fs");
const path = require("node:path");

const root = path.join(__dirname, "../../extension");
const manifest = JSON.parse(fs.readFileSync(path.join(root, "manifest.json"), "utf8"));

function loadExtension(window) {
  const scripts = [...manifest.content_scripts].reverse().flatMap((entry) => entry.js || []);
  for (const file of scripts) {
    window.eval(fs.readFileSync(path.join(root, file), "utf8"));
  }
}

module.exports = { root, manifest, loadExtension };
