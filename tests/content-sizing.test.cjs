const { test } = require("node:test");
const assert = require("node:assert/strict");
const { setup } = require("./helpers/setup.cjs");
const { assertMounted } = require("./helpers/assertions.cjs");

async function resize(s, height) {
  s.w.innerHeight = height;
  s.w.dispatchEvent(new s.w.Event("resize"));
  await s.flush();
}

test("recovers from unavailable storage and resizes only the comments panel", async (t) => {
  const s = await setup(t, { storageFails: true });
  assertMounted(s);
  const player = s.q("#player").outerHTML, watchStyle = s.q("ytd-watch-flexy").getAttribute("style");
  await resize(s, 740);
  assert.equal(s.q("#yt-comments-panel").style.getPropertyValue("--yt-comments-height"), "644px");
  assert.equal(s.q("#player").outerHTML, player);
  assert.equal(s.q("ytd-watch-flexy").getAttribute("style"), watchStyle);
});

test("video information and new recommendations never set player sizing overrides", async (t) => {
  const s = await setup(t);
  const player = s.q("#player").outerHTML;
  s.q("#metadata").textContent = "Uzun açıklama ".repeat(200);
  s.related.append(s.w.document.createElement("yt-lockup-view-model"));
  await resize(s, 1000);
  assert.equal(s.q("#player").outerHTML, player);
  assert.equal(s.q("ytd-watch-flexy").getAttribute("style"), null);
  assert.equal(s.related.getAttribute("style"), null);
  await s.setEnabled(false);
  assert.equal(s.q("#player").outerHTML, player);
});
