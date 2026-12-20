const { test } = require("node:test");
const assert = require("node:assert/strict");
const { setup } = require("./helpers/setup.cjs");
const { assertMounted } = require("./helpers/assertions.cjs");

async function resize(s, height) {
  s.w.innerHeight = height;
  s.w.dispatchEvent(new s.w.Event("resize"));
  await s.flush();
}

test("recovers from unavailable storage and resizes the comments panel", async (t) => {
  const s = await setup(t, { storageFails: true });
  assertMounted(s);
  await resize(s, 740);
  assert.equal(s.q("#yt-comments-panel").style.getPropertyValue("--yt-comments-height"), "644px");
});

test("reserves player height after measuring metadata and recommendations", async (t) => {
  const s = await setup(t, { recommendationLayout: "horizontal" });
  s.q("#below").getBoundingClientRect = () => ({ height: 410 });
  await resize(s, 1000);
  const style = s.q("ytd-watch-flexy").style;
  assert.equal(style.getPropertyValue("--yt-comments-workspace-height"), "904px");
  assert.equal(style.getPropertyValue("--yt-comments-player-height"), "486px");
  await s.setLayout("vertical");
  assert.equal(style.getPropertyValue("--yt-comments-player-height"), "");
});

test("cleans sizing overrides when disabling the extension", async (t) => {
  const s = await setup(t, { recommendationLayout: "horizontal" });
  const style = s.q("ytd-watch-flexy").style;
  await s.setEnabled(false);
  assert.equal(style.getPropertyValue("--yt-comments-player-height"), "");
  assert.equal(style.getPropertyValue("--yt-comments-workspace-height"), "");
});
