const { test } = require("node:test");
const assert = require("node:assert/strict");
const { setupLeft, dwellClock } = require("./helpers/left.cjs");

test("left recommendations are opt-in and can be enabled without reloading", async (t) => {
  const s = await setupLeft(t, { leftRecommendations: false });
  assert.equal(s.q("#yt-comments-left-panel"), null);
  await s.setLeftRecommendations(true);
  assert.ok(s.q("#yt-comments-left-panel"));
  assert.equal(s.app.leftDrawer.open, false);
});

test("left edge requires 300 continuous milliseconds and tolerates pointer jitter", async (t) => {
  const s = await setupLeft(t), advance = dwellClock(s.w);
  s.move(1);
  advance(100);
  s.move(9);
  advance(199);
  assert.equal(s.app.leftDrawer.open, false);
  advance(1);
  assert.equal(s.app.leftDrawer.open, true);
  assert.equal(s.q("#yt-comments-left-panel").getAttribute("aria-hidden"), "false");
});

test("leaving the edge cancels opening and reentry starts a full 300 milliseconds", async (t) => {
  const s = await setupLeft(t), advance = dwellClock(s.w);
  s.move(1);
  advance(200);
  s.move(13);
  advance(200);
  assert.equal(s.app.leftDrawer.open, false);
  s.move(1);
  advance(299);
  assert.equal(s.app.leftDrawer.open, false);
  advance(1);
  assert.equal(s.app.leftDrawer.open, true);
});

for (const event of ["mouseleave", "visibilitychange", "blur"]) {
  test(`${event} cancels a pending edge dwell`, async (t) => {
    const s = await setupLeft(t), advance = dwellClock(s.w);
    s.move(0);
    const target = event === "blur" ? s.w : s.w.document;
    target.dispatchEvent(new s.w.Event(event));
    advance(1000);
    assert.equal(s.app.leftDrawer.open, false);
    assert.equal(s.app.leftDrawer.timer, null);
  });
}

test("turning off the preference removes the drawer and cancels pending work", async (t) => {
  const s = await setupLeft(t), advance = dwellClock(s.w);
  s.move(0);
  await s.setLeftRecommendations(false);
  advance(1000);
  assert.equal(s.app.leftDrawer, null);
  assert.equal(s.q("#yt-comments-left-panel"), null);
  assert.equal(s.q("#yt-comments-left-edge"), null);
});

test("navigation destroys the drawer immediately and recreates it closed", async (t) => {
  const s = await setupLeft(t), advance = dwellClock(s.w);
  s.move(0);
  s.fire("yt-navigate-start");
  advance(1000);
  assert.equal(s.app.leftDrawer, null);
  s.w.history.pushState({}, "", "/watch?v=second");
  s.fire("yt-navigate-finish");
  await s.flush();
  assert.equal(s.app.leftDrawer.open, false);
});

for (const attribute of ["theater", "fullscreen"]) {
  test(`${attribute} mode removes an open drawer`, async (t) => {
    const s = await setupLeft(t);
    s.open();
    s.q("ytd-watch-flexy").setAttribute(attribute, "");
    await s.flush();
    assert.equal(s.app.leftDrawer, null);
  });
}

test("a narrow window removes the drawer", async (t) => {
  const s = await setupLeft(t);
  s.open();
  await s.setWide(false);
  assert.equal(s.app.leftDrawer, null);
});
