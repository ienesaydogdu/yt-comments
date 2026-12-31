const { test } = require("node:test");
const assert = require("node:assert/strict");
const { setup } = require("./helpers/setup.cjs");
const { setupPopup } = require("./helpers/popup.cjs");

test("popup omits the retired layout selector even with an old saved preference", async (t) => {
  const s = await setupPopup(t, { recommendationLayout: "horizontal", enabled: false });
  assert.equal(s.q("#recommendation-layout"), null);
  assert.equal(s.q("select").id, "language");
  assert.equal(s.q("#enabled").checked, false);
  assert.equal(s.q("#left-recommendations").disabled, true);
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

test("popup defaults the left drawer off and saves it while the main setting is enabled", async (t) => {
  const s = await setupPopup(t, { unrelatedPreference: "saved" });
  assert.equal(s.q("#left-recommendations").checked, false);
  assert.equal(s.q("#left-recommendations").disabled, false);
  await changeLeft(s, true);
  assert.equal(s.stored.leftRecommendations, true);
  assert.equal(s.stored.enabled, true);
  assert.equal(s.stored.unrelatedPreference, "saved");
});

async function changeEnabled(session, checked) {
  session.q("#enabled").checked = checked;
  session.q("#enabled").dispatchEvent(new session.w.Event("change"));
  await session.flush();
}

test("disabled comments keep the left option unchecked and unavailable even with an old saved choice", async (t) => {
  const s = await setupPopup(t, { enabled: false, leftRecommendations: true });
  assert.equal(s.q("#left-recommendations").checked, false);
  assert.equal(s.q("#left-recommendations").disabled, true);
  assert.match(s.q("#left-hint").textContent, /önce/);
  await changeLeft(s, true);
  assert.equal(s.q("#left-recommendations").checked, false);
  await changeEnabled(s, true);
  assert.equal(s.q("#left-recommendations").disabled, false);
  assert.equal(s.stored.leftRecommendations, false);
});

test("disabling comments clears the drawer choice and enabling comments allows a fresh choice", async (t) => {
  const s = await setupPopup(t, { leftRecommendations: true });
  await changeEnabled(s, false);
  assert.equal(s.q("#left-recommendations").checked, false);
  assert.equal(s.q("#left-recommendations").disabled, true);
  assert.equal(s.stored.leftRecommendations, false);
  await changeEnabled(s, true);
  assert.equal(s.q("#left-recommendations").disabled, false);
  assert.equal(s.q("#left-recommendations").checked, false);
  await changeLeft(s, true);
  assert.equal(s.stored.leftRecommendations, true);
});

test("failed main-setting writes restore both choices and their availability", async (t) => {
  const s = await setupPopup(t, { leftRecommendations: true });
  s.fail();
  await changeEnabled(s, false);
  assert.equal(s.q("#enabled").checked, true);
  assert.equal(s.q("#enabled").disabled, false);
  assert.equal(s.q("#left-recommendations").checked, true);
  assert.equal(s.q("#left-recommendations").disabled, false);
  assert.equal(s.stored.enabled, true);
  assert.equal(s.stored.leftRecommendations, true);
  assert.match(s.q("#status").textContent, /kaydedilemedi/);
});

test("a failed enable leaves the dependent option disabled", async (t) => {
  const s = await setupPopup(t, { enabled: false });
  s.fail();
  await changeEnabled(s, true);
  assert.equal(s.q("#enabled").checked, false);
  assert.equal(s.q("#left-recommendations").checked, false);
  assert.equal(s.q("#left-recommendations").disabled, true);
});

test("both controls stay locked until a settings write finishes", async (t) => {
  const s = await setupPopup(t);
  let finish;
  s.w.chrome.storage.local.set = () => new Promise((resolve) => { finish = resolve; });
  await changeLeft(s, true);
  assert.equal(s.q("#enabled").disabled, true);
  assert.equal(s.q("#left-recommendations").disabled, true);
  finish();
  await s.flush();
  assert.equal(s.q("#enabled").disabled, false);
  assert.equal(s.q("#left-recommendations").disabled, false);
});

test("turning comments off closes an open drawer in the running page", async (t) => {
  const content = await setup(t, { leftRecommendations: true });
  const popup = await setupPopup(t, {}, content);
  content.w["yt-comments"].openLeftDrawer();
  assert.equal(content.q("#yt-comments-left-panel").getAttribute("aria-hidden"), "false");
  await changeEnabled(popup, false);
  await content.flush();
  assert.equal(content.q("#yt-comments-left-panel"), null);
  assert.equal(content.status().active, false);
  assert.equal(content.state.settings.leftRecommendations, false);
  await changeEnabled(popup, true);
  await content.flush();
  assert.equal(content.status().active, true);
  assert.equal(content.q("#yt-comments-left-panel"), null);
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
