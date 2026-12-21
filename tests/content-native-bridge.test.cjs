const { test } = require("node:test");
const assert = require("node:assert/strict");
const { setupContinuation, finishPage } = require("./helpers/continuation.cjs");

test("a continuation already loading through native YouTube is awaited without retriggering it", async (t) => {
  const s = await setupContinuation(t);
  s.next.polymerController.triggerContinuation();
  s.open();
  await s.nearEnd();
  assert.equal(s.requests.length, 1);
  finishPage(s, 3, false);
  await s.settle();
  assert.equal(s.q(".yt-comments-left-list").children.length, 5);
});

test("a native load-more button is used when the continuation requires a click", async (t) => {
  const s = await setupContinuation(t), owner = s.next.polymerController;
  owner.showButton = true;
  s.next.innerHTML = '<div id="button"><button>Diğerlerini göster</button></div>';
  s.next.querySelector("button").onclick = () => owner.triggerContinuation();
  s.open();
  await s.nearEnd();
  assert.equal(s.requests.length, 1);
  finishPage(s, 3, false);
  await s.settle();
  assert.equal(s.q(".yt-comments-left-list").children.length, 5);
});

test("unsupported native interfaces fail visibly instead of inventing an API request", async (t) => {
  const s = await setupContinuation(t);
  delete s.next.polymerController.triggerContinuation;
  s.open();
  await s.nearEnd();
  await s.settle();
  assert.equal(s.requests.length, 0);
  assert.equal(s.app.leftDrawer.continuation.failed, true);
  assert.match(s.app.leftDrawer.message.textContent, /Yeni öneriler yüklenemedi/);
});

test("a later native update clears a previous error even away from the end", async (t) => {
  const s = await setupContinuation(t);
  s.open();
  await s.nearEnd();
  s.next.polymerController.spinnerActive = false;
  s.next.dispatchEvent(new s.w.Event("yt-service-request-error", { bubbles: true }));
  await s.settle();
  s.app.leftDrawer.scroll.scrollTop = 0;
  finishPage(s, 3, false);
  await s.settle();
  assert.equal(s.app.leftDrawer.continuation.failed, false);
  assert.equal(s.app.leftDrawer.loading.hidden, true);
});

test("bridge ignores malformed payloads, unsupported actions and stale routes", async (t) => {
  const s = await setupContinuation(t), route = s.w.location.pathname + s.w.location.search;
  const values = ["{", null, JSON.stringify({ id: "1", route, action: "fetch", url: "https://example.com" }),
    JSON.stringify({ id: "2", route: "/watch?v=old", action: "continue" }),
    { id: "3", route, action: "continue" }];
  for (const detail of values) s.w.document.dispatchEvent(new s.w.CustomEvent("yt-comments:native-request", { detail }));
  await s.flush();
  assert.equal(s.requests.length, 0);
});

test("navigation discards a pending continuation response without updating the next drawer", async (t) => {
  const s = await setupContinuation(t);
  s.open();
  await s.nearEnd();
  s.fire("yt-navigate-start");
  s.w.history.pushState({}, "", "/watch?v=second");
  s.fire("yt-navigate-finish");
  await s.settle();
  assert.equal(s.app.leftDrawer.open, false);
  assert.equal(s.app.leftDrawer.continuation.pending, false);
  assert.equal(s.app.leftDrawer.continuation.failed, false);
});

test("a native lazy-list implementation that makes no progress cannot loop", async (t) => {
  const s = await setupContinuation(t);
  let calls = 0;
  s.related.polymerController = { ytLazyListBehavior: { canShowMore: true, fillRemainingListItems() { calls++; } } };
  s.open();
  await s.nearEnd();
  await s.settle();
  await s.nearEnd();
  assert.equal(calls, 2);
  assert.equal(s.app.leftDrawer.continuation.failed, true);
});

test("page-supplied responses cannot change state when no request is pending", async (t) => {
  const s = await setupContinuation(t);
  const detail = JSON.stringify({ id: null, route: s.app.leftDrawer.route, state: "error" });
  s.w.document.dispatchEvent(new s.w.CustomEvent("yt-comments:native-response", { detail }));
  assert.equal(s.app.leftDrawer.continuation.failed, false);
});
