const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { JSDOM } = require("jsdom");

async function setup(t, settings = {}) {
  const root = path.join(__dirname, "../extension");
  const dom = new JSDOM(fs.readFileSync(path.join(root, "popup.html"), "utf8"), { runScripts: "outside-only" });
  t.after(() => dom.window.close());
  const w = dom.window;
  const stored = { enabled: true, recommendationLayout: "vertical", ...settings };
  let fail = false;
  w.chrome = {
    storage: { local: {
      get: async () => ({ ...stored }),
      set: async (values) => { if (fail) throw new Error("Unavailable"); Object.assign(stored, values); }
    } },
    tabs: { query: async () => [{ id: 1 }], sendMessage: async () => ({ active: true, watchPage: true }) }
  };
  w.eval(fs.readFileSync(path.join(root, "popup.js"), "utf8"));
  const flush = () => new Promise((resolve) => setImmediate(resolve));
  await flush();
  return { w, stored, flush, q: (selector) => w.document.querySelector(selector), fail: () => { fail = true; } };
}

test("popup displays stored layout and saves changes without overwriting enabled", async (t) => {
  const s = await setup(t, { recommendationLayout: "horizontal", enabled: false });
  const layout = s.q("#recommendation-layout");
  assert.equal(layout.value, "horizontal");
  assert.equal(layout.disabled, false);
  assert.match(s.q("#layout-hint").textContent, /Ana sayfa sabit/);
  layout.value = "vertical";
  layout.dispatchEvent(new s.w.Event("change"));
  await s.flush();
  assert.equal(s.stored.recommendationLayout, "vertical");
  assert.equal(s.stored.enabled, false);
  assert.match(s.q("#layout-hint").textContent, /dikey/);
});

test("popup restores previous selection if saving fails", async (t) => {
  const s = await setup(t);
  s.fail();
  const layout = s.q("#recommendation-layout");
  layout.value = "horizontal";
  layout.dispatchEvent(new s.w.Event("change"));
  await s.flush();
  assert.equal(layout.value, "vertical");
  assert.equal(layout.disabled, false);
  assert.equal(s.stored.recommendationLayout, "vertical");
  assert.match(s.q("#status").textContent, /kaydedilemedi/);
});
