const { test } = require("node:test");
const assert = require("node:assert/strict");
const { setup } = require("./helpers/setup.cjs");
const { setupPopup } = require("./helpers/popup.cjs");

test("popup omits the retired layout selector even with an old saved preference", async (t) => {
  const s = await setupPopup(t, { recommendationLayout: "horizontal", enabled: false });
  assert.equal(s.q("#recommendation-layout"), null);
  assert.equal(s.q("select"), null);
  assert.equal(s.q("#enabled").checked, false);
  assert.equal(s.q("#left-recommendations").disabled, false);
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
  const s = await setupPopup(t, { enabled: false, unrelatedPreference: "saved" });
  assert.equal(s.q("#left-recommendations").checked, false);
  assert.equal(s.q("#left-recommendations").disabled, false);
  await changeLeft(s, true);
  assert.equal(s.stored.leftRecommendations, true);
  assert.equal(s.stored.enabled, false);
  assert.equal(s.stored.unrelatedPreference, "saved");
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
