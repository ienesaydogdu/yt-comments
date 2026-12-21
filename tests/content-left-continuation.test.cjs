const { test } = require("node:test");
const assert = require("node:assert/strict");
const { setupContinuation, finishPage } = require("./helpers/continuation.cjs");
const { card } = require("./helpers/left.cjs");

test("scrolling to the drawer end runs the native continuation and updates both lists", async (t) => {
  const s = await setupContinuation(t), parent = s.related.parentNode, player = s.q("#player").outerHTML;
  s.open();
  await s.nearEnd();
  assert.equal(s.requests.length, 1);
  finishPage(s, 4);
  await s.settle();
  assert.equal(s.related.querySelectorAll("ytd-compact-video-renderer").length, 6);
  assert.equal(s.q(".yt-comments-left-list").children.length, 6);
  assert.equal(s.related.parentNode, parent);
  assert.equal(s.q("#player").outerHTML, player);
});

test("repeated scrolling cannot start duplicate continuation requests", async (t) => {
  const s = await setupContinuation(t);
  s.open();
  await s.nearEnd();
  await s.nearEnd();
  await s.nearEnd();
  assert.equal(s.requests.length, 1);
  assert.equal(s.app.leftDrawer.continuation.pending, true);
});

test("updates initiated by native YouTube keep the same left links, focus, and scroll position", async (t) => {
  const s = await setupContinuation(t);
  s.open();
  const first = s.q(".yt-comments-left-item");
  first.focus();
  s.app.leftDrawer.scroll.scrollTop = 100;
  s.next.polymerController.triggerContinuation();
  finishPage(s, 3);
  await s.settle();
  assert.equal(s.q(".yt-comments-left-list").children.length, 5);
  assert.equal(s.q(".yt-comments-left-item"), first);
  assert.equal(s.w.document.activeElement, first);
  assert.equal(s.app.leftDrawer.scroll.scrollTop, 100);
});

test("native changes made while the drawer is closed appear on reopening", async (t) => {
  const s = await setupContinuation(t);
  s.next.polymerController.triggerContinuation();
  finishPage(s, 3, false);
  await s.settle();
  s.open();
  assert.equal(s.q(".yt-comments-left-list").children.length, 5);
});

test("the original horizontal strip can request more into the same native list", async (t) => {
  const s = await setupContinuation(t);
  await s.setLayout("horizontal");
  Object.defineProperty(s.related, "clientWidth", { value: 500 });
  Object.defineProperty(s.related, "scrollWidth", { value: 1500 });
  s.related.scrollLeft = 1000;
  s.related.dispatchEvent(new s.w.Event("scroll"));
  assert.equal(s.requests.length, 1);
  finishPage(s, 3, false);
  await s.settle();
  s.open();
  assert.equal(s.q(".yt-comments-left-list").children.length, 5);
});

test("native lazy cards are stamped on opening before any new page is requested", async (t) => {
  const s = await setupContinuation(t);
  const lazy = { canShowMore: true, fillRemainingListItems() {
    this.canShowMore = false;
    s.related.insertAdjacentHTML("beforeend", card(3));
  } };
  s.related.polymerController = { ytLazyListBehavior: lazy };
  s.open();
  await s.settle();
  assert.equal(lazy.canShowMore, false);
  assert.equal(s.q(".yt-comments-left-list").children.length, 3);
  assert.equal(s.requests.length, 0);
});

test("reaching the end stops requests until the native list changes", async (t) => {
  const s = await setupContinuation(t);
  s.open();
  await s.nearEnd();
  finishPage(s, 0, false);
  await s.settle();
  await s.nearEnd();
  await s.nearEnd();
  assert.equal(s.requests.length, 1);
  assert.equal(s.app.leftDrawer.continuation.exhausted, true);
});

test("native errors expose manual retry without repeated automatic requests", async (t) => {
  const s = await setupContinuation(t);
  s.open();
  await s.nearEnd();
  s.next.polymerController.spinnerActive = false;
  s.next.dispatchEvent(new s.w.Event("yt-service-request-error", { bubbles: true }));
  await s.settle();
  await s.nearEnd();
  assert.equal(s.requests.length, 1);
  assert.equal(s.app.leftDrawer.retry.hidden, false);
  s.app.leftDrawer.retry.click();
  assert.equal(s.requests.length, 2);
});

test("a successful response with no progress cannot create an infinite request loop", async (t) => {
  const s = await setupContinuation(t);
  s.open();
  await s.nearEnd();
  s.next.polymerController.spinnerActive = false;
  s.next.dispatchEvent(new s.w.Event("yt-service-request-completed", { bubbles: true }));
  await s.settle();
  await s.nearEnd();
  assert.equal(s.requests.length, 1);
  assert.equal(s.app.leftDrawer.continuation.failed, true);
});

test("closing while native loading continues still updates the original list and the next opening", async (t) => {
  const s = await setupContinuation(t);
  s.open();
  await s.nearEnd();
  s.app.closeLeftDrawer();
  finishPage(s, 3, false);
  await s.settle();
  assert.equal(s.related.querySelectorAll("ytd-compact-video-renderer").length, 5);
  s.open();
  assert.equal(s.q(".yt-comments-left-list").children.length, 5);
});
