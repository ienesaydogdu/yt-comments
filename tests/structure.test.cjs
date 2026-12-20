const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { spawnSync } = require("node:child_process");
const checker = path.join(__dirname, "../scripts/check.cjs");

function inspectFixture(t, source) {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), "yt-comments-limits-"));
  const file = path.join(directory, "fixture.js");
  fs.writeFileSync(file, source);
  t.after(() => { fs.unlinkSync(file); fs.rmdirSync(directory); });
  return spawnSync(process.execPath, [checker], { cwd: directory, encoding: "utf8" });
}

test("structure checker accepts exactly 200 file lines and 15 function lines", (t) => {
  const source = "function boundary() {\n" + "  void 0;\n".repeat(13) + "}\n" + "// line\n".repeat(185);
  const result = inspectFixture(t, source);
  assert.equal(result.status, 0, result.stderr);
});

test("structure checker rejects a 201-line file", (t) => {
  const result = inspectFixture(t, "// line\n".repeat(201));
  assert.equal(result.status, 1);
  assert.match(result.stderr, /file spans 201 lines/);
});

test("structure checker rejects a 16-line function", (t) => {
  const result = inspectFixture(t, "function oversized() {\n" + "  void 0;\n".repeat(14) + "}\n");
  assert.equal(result.status, 1);
  assert.match(result.stderr, /function spans 16 lines/);
});

test("structure checker also counts multiline arrow callbacks", (t) => {
  const result = inspectFixture(t, "[1].map(() => {\n" + "  void 0;\n".repeat(14) + "});\n");
  assert.equal(result.status, 1);
  assert.match(result.stderr, /function spans 16 lines/);
});
