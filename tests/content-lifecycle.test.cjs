const { test } = require("node:test");
const assert = require("node:assert/strict");
const { setup } = require("./helpers/setup.cjs");
const { setupLeft, dwellClock } = require("./helpers/left.cjs");
const { setupMetadata, metadata } = require("./helpers/metadata.cjs");
const { setupPopup } = require("./helpers/popup.cjs");
const { assertNativeOrder, assertSingleNative } = require("./helpers/assertions.cjs");

function assertStopped(s) {
  const app = s.w["yt-comments"];
  assert.equal(app.stopped, true);
  assert.equal(app.ready, false);
  assert.equal(app.timer, null);
  assert.equal(app.leftDrawer, null);
  assert.equal(s.q("#yt-comments-left-edge"), null);
  assert.equal(s.state.changes.length, 0);
  assert.equal(s.state.messages.length, 0);
  assertNativeOrder(s);
  assertSingleNative(s);
}

for (const invalidated of [true, "throw"]) {
  test(`a ${invalidated === true ? "missing" : "throwing"} runtime ID stops old scripts and restores native content`, async (t) => {
    const s = await setupLeft(t), player = s.q("#player").outerHTML;
    let replies = 0;
    s.q("#reply").addEventListener("click", () => replies++);
    s.open();
    s.state.contextInvalidated = invalidated;
    s.fire("yt-page-data-updated");
    await s.flush();
    assertStopped(s);
    s.q("#reply").click();
    assert.equal(replies, 1);
    assert.equal(s.q("#player").outerHTML, player);
  });
}

test("invalidation after a layout task was queued prevents that task from remounting", async (t) => {
  const s = await setup(t);
  s.w["yt-comments"].schedule();
  s.state.contextInvalidated = true;
  await s.flush();
  assertStopped(s);
});

test("DOM mutations detect invalidation and later page events cannot restart the old layout", async (t) => {
  const s = await setup(t), app = s.w["yt-comments"];
  s.state.contextInvalidated = true;
  s.q("#metadata").append(s.w.document.createElement("span"));
  await s.flush();
  assertStopped(s);
  for (const name of ["yt-navigate-start", "yt-navigate-finish", "fullscreenchange"]) s.fire(name);
  s.w.dispatchEvent(new s.w.Event("resize"));
  app.start(); app.schedule(); app.observe(); app.stop();
  await s.flush();
  assertStopped(s);
});

test("invalidation during edge dwell cancels the pending drawer and removes it", async (t) => {
  const s = await setupLeft(t), advance = dwellClock(s.w);
  s.move(1);
  s.state.contextInvalidated = true;
  advance(300);
  assertStopped(s);
});

test("shutdown aborts metadata requests and ignores responses delivered afterward", async (t) => {
  const s = await setupMetadata(t, { count: 1, ignoreAbort: true });
  s.open();
  await s.flush();
  assert.equal(s.calls.length, 1);
  s.state.contextInvalidated = true;
  s.move(1);
  assert.equal(s.calls[0].options.signal.aborted, true);
  s.calls[0].respond(metadata(1));
  await s.flush();
  assertStopped(s);
  assert.equal(s.calls.length, 1);
});

test("cached settings callbacks stop before attempting language APIs after invalidation", async (t) => {
  const s = await setupLeft(t), changed = s.state.changes[0];
  s.state.contextInvalidated = "throw";
  s.w.chrome.i18n.getUILanguage = () => { throw new Error("Extension context invalidated."); };
  assert.doesNotThrow(() => changed({ language: { newValue: "en" } }, "local"));
  assertStopped(s);
});

test("invalidation during a synchronous settings read is handled without starting the layout", async (t) => {
  const s = await setup(t, { configureChrome: (w, state) => {
    w.chrome.storage.local.get = () => {
      state.contextInvalidated = true;
      throw new Error("Extension context invalidated.");
    };
  } });
  assertStopped(s);
});

test("a settings response arriving after invalidation cannot finish startup", async (t) => {
  let finish;
  const s = await setup(t, { configureChrome: (w) => {
    w.chrome.storage.local.get = () => new Promise((resolve) => { finish = resolve; });
  } });
  assert.equal(s.q("#yt-comments-panel"), null);
  s.state.contextInvalidated = true;
  finish({ enabled: true, leftRecommendations: true, language: "en" });
  await s.flush();
  assertStopped(s);
});

test("invalidation while registering extension listeners unwinds page listeners", async (t) => {
  const s = await setup(t, { configureChrome: (w, state) => {
    w.chrome.runtime.onMessage.addListener = () => {
      state.contextInvalidated = true;
      throw new Error("Extension context invalidated.");
    };
  } });
  assertStopped(s);
});

test("language changes use the cached browser locale after extension APIs become unavailable", async (t) => {
  const s = await setupPopup(t), locale = s.w["yt-comments-i18n"];
  s.w.chrome.i18n.getUILanguage = () => { throw new Error("Extension context invalidated."); };
  assert.doesNotThrow(() => { locale.setLanguage("en"); locale.setLanguage("auto"); });
  assert.equal(locale.language, "tr");
});

test("unavailable language API falls back to navigator without breaking startup", async (t) => {
  const s = await setup(t, { configureChrome: (w) => {
    w.chrome.i18n.getUILanguage = () => { throw new Error("Extension context invalidated."); };
  } });
  assert.equal(s.w["yt-comments-i18n"].language, "en");
  assert.equal(s.q("#yt-comments-recommendations h2").textContent, "Recommended videos");
  assert.equal(s.w["yt-comments"].stopped, false);
});

test("popup reports synchronous settings API failures instead of throwing an uncaught error", async (t) => {
  const s = await setupPopup(t, {}, null, "tr-TR", (w) => {
    w.chrome.storage.local.get = () => { throw new Error("Extension context invalidated."); };
  });
  assert.match(s.q("#status").textContent, /Ayarlar okunamadı/);
  assert.equal(s.q("#enabled").disabled, true);
  assert.equal(s.q("#language").disabled, true);
});
