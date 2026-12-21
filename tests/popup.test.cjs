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

async function changeLeft(session, checked) {
  session.q("#left-recommendations").checked = checked;
  session.q("#left-recommendations").dispatchEvent(new session.w.Event("change"));
  await session.flush();
}

test("popup defaults the left drawer off and saves its choice independently", async (t) => {
  const s = await setupPopup(t, { enabled: false, recommendationLayout: "horizontal" });
  assert.equal(s.q("#left-recommendations").checked, false);
  assert.equal(s.q("#left-recommendations").disabled, false);
  await changeLeft(s, true);
  assert.equal(s.stored.leftRecommendations, true);
  assert.equal(s.stored.enabled, false);
  assert.equal(s.stored.recommendationLayout, "horizontal");
});

test("popup loads the saved left drawer choice and restores it on write failure", async (t) => {
  const s = await setupPopup(t, { leftRecommendations: true });
  assert.equal(s.q("#left-recommendations").checked, true);
  s.fail();
  await changeLeft(s, false);
  assert.equal(s.q("#left-recommendations").checked, true);
  assert.equal(s.q("#left-recommendations").disabled, false);
  assert.equal(s.stored.leftRecommendations, true);
  assert.match(s.q("#status").textContent, /kaydedilemedi/);
});

test("popup setting updates the running content script", async (t) => {
  const content = await setup(t), popup = await setupPopup(t, {}, content);
  await changeLeft(popup, true);
  await content.flush();
  assert.ok(content.q("#yt-comments-left-panel"));
  await changeLeft(popup, false);
  await content.flush();
  assert.equal(content.q("#yt-comments-left-panel"), null);
});
