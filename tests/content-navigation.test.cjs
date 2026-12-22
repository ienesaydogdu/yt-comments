const { test } = require("node:test");
const assert = require("node:assert/strict");
const { setup } = require("./helpers/setup.cjs");
const { assertRestored, assertPageScrollable, assertSingleNative } = require("./helpers/assertions.cjs");

function navigate(s, path) {
  s.fire("yt-navigate-start");
  s.w.history.pushState({}, "", path);
  s.fire("yt-navigate-finish");
}

test("SPA navigation restores nodes before loading the next video", async (t) => {
  const s = await setup(t);
  s.q(".yt-comments-scroll").scrollTop = 450;
  s.fire("yt-navigate-start");
  assertRestored(s);
  s.w.history.pushState({}, "", "/watch?v=second");
  s.fire("yt-navigate-finish");
  await s.flush();
  assert.equal(s.q(".yt-comments-scroll").scrollTop, 0);
  assertSingleNative(s);
});

test("leaving watch pages restores native nodes and keeps the page scrollable", async (t) => {
  const s = await setup(t);
  s.fire("yt-navigate-start");
  assertPageScrollable(s);
  navigate(s, "/results?search_query=music");
  await s.flush();
  assertRestored(s);
  assertPageScrollable(s);
});

test("popstate detects a new video and resets the panel", async (t) => {
  const s = await setup(t);
  const panel = s.q("#yt-comments-panel");
  s.w.history.pushState({}, "", "/watch?v=another");
  s.w.dispatchEvent(new s.w.Event("popstate"));
  await s.flush();
  assert.notEqual(s.q("#yt-comments-panel"), panel);
  assertSingleNative(s);
});

for (const pathname of ["/", "/shorts/123", "/watch"]) {
  test(`leaves unsupported route ${pathname} unchanged`, async (t) => {
    const s = await setup(t, { url: `https://www.youtube.com${pathname}` });
    assertRestored(s);
  });
}
