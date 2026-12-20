const { test } = require("node:test");
const assert = require("node:assert/strict");
const { setup, markup } = require("./helpers/setup.cjs");
const { assertMounted, assertRestored, assertLocked } = require("./helpers/assertions.cjs");

for (const mode of ["vertical", "horizontal"]) {
  for (const attribute of ["theater", "fullscreen", "hidden"]) {
    test(`${mode} restores for ${attribute} and resumes afterward`, async (t) => {
      const s = await setup(t, { recommendationLayout: mode });
      s.q("ytd-watch-flexy").setAttribute(attribute, "");
      await s.flush();
      assertRestored(s);
      assertLocked(s, false);
      s.q("ytd-watch-flexy").removeAttribute(attribute);
      await s.flush();
      assertMounted(s);
      assertLocked(s, mode === "horizontal");
    });
  }
}

async function setFullscreen(s, element) {
  Object.defineProperty(s.w.document, "fullscreenElement", { configurable: true, value: element });
  s.fire("fullscreenchange");
  await s.flush();
}

test("restores for browser fullscreen even without a YouTube attribute", async (t) => {
  const s = await setup(t, { recommendationLayout: "horizontal" });
  await setFullscreen(s, s.q("#player"));
  assertRestored(s);
  assertLocked(s, false);
  await setFullscreen(s, null);
  assertMounted(s);
  assertLocked(s);
});

for (const setter of ["setWide", "setColumns"]) {
  test(`restores and resumes layout through ${setter}`, async (t) => {
    const s = await setup(t, { recommendationLayout: "horizontal" });
    await s[setter](false);
    assertRestored(s);
    assertLocked(s, false);
    await s[setter](true);
    assertMounted(s);
    assertLocked(s);
  });
}

test("layout settings preserve the existing comments panel and scroll position", async (t) => {
  const s = await setup(t);
  const panel = s.q("#yt-comments-panel");
  s.q(".yt-comments-scroll").scrollTop = 200;
  await s.setLayout("horizontal");
  assertLocked(s);
  assert.equal(s.status().recommendationLayout, "horizontal");
  assert.equal(s.related.getAttribute("tabindex"), "0");
  await s.setLayout("vertical");
  assertLocked(s, false);
  assert.equal(s.related.hasAttribute("tabindex"), false);
  assert.equal(s.q("#yt-comments-panel"), panel);
  assert.equal(s.q(".yt-comments-scroll").scrollTop, 200);
});

test("disabling horizontal mode restores native positions and removes page locking", async (t) => {
  const s = await setup(t, { recommendationLayout: "horizontal" });
  await s.setEnabled(false);
  assertRestored(s);
  assertLocked(s, false);
  assert.equal(s.q("ytd-watch-flexy").hasAttribute("data-yt-comments-layout"), false);
});

test("unknown preferences fall back to vertical and restore native accessibility", async (t) => {
  const html = markup.replace('id="related"', 'id="related" tabindex="-1" role="list" aria-label="Native recommendations"');
  const s = await setup(t, { recommendationLayout: "unknown", html });
  assert.equal(s.status().recommendationLayout, "vertical");
  await s.setLayout("horizontal");
  await s.setEnabled(false);
  assert.equal(s.related.getAttribute("tabindex"), "-1");
  assert.equal(s.related.getAttribute("role"), "list");
  assert.equal(s.related.getAttribute("aria-label"), "Native recommendations");
});
