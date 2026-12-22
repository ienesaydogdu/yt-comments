const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { root, manifest } = require("./helpers/extension.cjs");

test("manifest references packaged modules and only requests preference storage", () => {
  assert.equal(manifest.manifest_version, 3);
  assert.deepEqual(manifest.permissions, ["storage"]);
  assert.deepEqual(manifest.content_scripts[0].matches, ["https://www.youtube.com/*"]);
  const assets = [...manifest.content_scripts.flatMap((entry) => [...(entry.js || []), ...(entry.css || [])]), manifest.action.default_popup];
  const icons = [...Object.values(manifest.icons || {}), manifest.action.default_icon];
  for (const file of [...assets, ...icons]) assert.ok(fs.existsSync(path.join(root, file)), file);
  assert.equal(manifest.content_scripts[1].world, "MAIN");
  assert.deepEqual(manifest.content_scripts[1].js, ["content/native-bridge.js"]);
});
