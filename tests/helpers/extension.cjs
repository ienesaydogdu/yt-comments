const fs = require("node:fs");
const path = require("node:path");

const root = path.join(__dirname, "../../extension");
const manifest = JSON.parse(fs.readFileSync(path.join(root, "manifest.json"), "utf8"));

function loadExtension(window) {
  for (const file of manifest.content_scripts[0].js) {
    window.eval(fs.readFileSync(path.join(root, file), "utf8"));
  }
}

module.exports = { root, manifest, loadExtension };
