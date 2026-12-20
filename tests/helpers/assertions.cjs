const assert = require("node:assert/strict");

function assertMounted(session) {
  assert.ok(session.q("#yt-comments-panel"));
  assert.equal(session.w.document.querySelectorAll("#yt-comments-panel").length, 1);
}

function assertRestored(session) {
  assert.equal(session.q("#yt-comments-panel"), null);
  assert.equal(session.comments.parentNode, session.commentsParent);
  assert.equal(session.related.parentNode, session.relatedParent);
}

function assertNativeOrder(session) {
  assertRestored(session);
  assert.equal(session.comments.previousElementSibling.id, "metadata");
  assert.equal(session.comments.nextElementSibling.id, "after-comments");
  assert.equal(session.related.previousElementSibling.id, "playlist");
  assert.equal(session.related.nextElementSibling.id, "after-related");
}

function assertLocked(session, expected = true) {
  assert.equal(session.w.document.documentElement.hasAttribute("data-yt-comments-page-fixed"), expected);
}

function assertSingleNative(session) {
  assert.equal(session.w.document.querySelectorAll("#comments").length, 1);
  assert.equal(session.w.document.querySelectorAll("#related").length, 1);
}

module.exports = { assertMounted, assertRestored, assertNativeOrder, assertLocked, assertSingleNative };
