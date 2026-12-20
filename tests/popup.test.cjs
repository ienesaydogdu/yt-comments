const { test } = require("node:test");
const assert = require("node:assert/strict");
const { setup } = require("./helpers/setup.cjs");
const { setupPopup, changeLayout } = require("./helpers/popup.cjs");

test("popup shows saved layout and changes it without overwriting the toggle", async (t) => {
  const s = await setupPopup(t, { recommendationLayout: "horizontal", enabled: false });
  assert.equal(s.q("#recommendation-layout").value, "horizontal");
  assert.equal(s.q("#recommendation-layout").disabled, false);
  assert.match(s.q("#layout-hint").textContent, /Ana sayfa sabit/);
  await changeLayout(s, "vertical");
  assert.equal(s.stored.recommendationLayout, "vertical");
  assert.equal(s.stored.enabled, false);
  assert.match(s.q("#layout-hint").textContent, /dikey/);
});

test("popup restores the previous layout when saving fails", async (t) => {
  const s = await setupPopup(t);
  s.fail();
  await changeLayout(s, "horizontal");
  assert.equal(s.q("#recommendation-layout").value, "vertical");
  assert.equal(s.q("#recommendation-layout").disabled, false);
  assert.equal(s.stored.recommendationLayout, "vertical");
  assert.match(s.q("#status").textContent, /kaydedilemedi/);
});

test("popup receives status from the real content-script message handler", async (t) => {
  const content = await setup(t);
  const popup = await setupPopup(t, {}, content);
  assert.match(popup.q("#status").textContent, /Hazır/);
});
