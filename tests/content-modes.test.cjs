const { test } = require("node:test");
const assert = require("node:assert/strict");
const { setup, markup } = require("./helpers/setup.cjs");
const { assertMounted, assertRestored, assertPageScrollable } = require("./helpers/assertions.cjs");

for (const attribute of ["theater", "fullscreen", "hidden"]) {
  test(`restores for ${attribute} and resumes afterward without locking the page`, async (t) => {
    const s = await setup(t);
    s.q("ytd-watch-flexy").setAttribute(attribute, "");
    await s.flush();
    assertRestored(s);
    assertPageScrollable(s);
    s.q("ytd-watch-flexy").removeAttribute(attribute);
    await s.flush();
    assertMounted(s);
    assertPageScrollable(s);
  });
}

async function setFullscreen(s, element) {
  Object.defineProperty(s.w.document, "fullscreenElement", { configurable: true, value: element });
  s.fire("fullscreenchange");
  await s.flush();
}

test("restores for browser fullscreen even without a YouTube attribute", async (t) => {
  const s = await setup(t);
  await setFullscreen(s, s.q("#player"));
  assertRestored(s);
  await setFullscreen(s, null);
  assertMounted(s);
  assertPageScrollable(s);
});

for (const setter of ["setWide", "setColumns"]) {
  test(`restores and resumes layout through ${setter}`, async (t) => {
    const s = await setup(t);
    await s[setter](false);
    assertRestored(s);
    await s[setter](true);
    assertMounted(s);
    assertPageScrollable(s);
  });
}

test("a retired horizontal preference cannot lock the page or resize the player", async (t) => {
  const s = await setup(t, { storedSettings: { recommendationLayout: "horizontal" } });
  const panel = s.q("#yt-comments-panel"), player = s.q("#player").outerHTML;
  s.q(".yt-comments-scroll").scrollTop = 200;
  await s.w.chrome.storage.local.set({ recommendationLayout: "horizontal" });
  await s.flush();
  assertPageScrollable(s);
  assert.equal("recommendationLayout" in s.status(), false);
  assert.equal(s.q("ytd-watch-flexy").getAttribute("style"), null);
  assert.equal(s.q("#player").outerHTML, player);
  assert.equal(s.q("#yt-comments-panel"), panel);
  assert.equal(s.q(".yt-comments-scroll").scrollTop, 200);
});

test("native recommendation accessibility attributes stay intact", async (t) => {
  const html = markup.replace('id="related"', 'id="related" tabindex="-1" role="list" aria-label="Native recommendations"');
  const s = await setup(t, { html });
  assert.equal(s.related.getAttribute("tabindex"), "-1");
  assert.equal(s.related.getAttribute("role"), "list");
  await s.setEnabled(false);
  assert.equal(s.related.getAttribute("aria-label"), "Native recommendations");
  assert.equal(s.related.getAttribute("tabindex"), "-1");
});
