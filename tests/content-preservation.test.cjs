const { test } = require("node:test");
const assert = require("node:assert/strict");
const { setup, markup } = require("./helpers/setup.cjs");
const { assertMounted, assertRestored, assertNativeOrder, assertSingleNative } = require("./helpers/assertions.cjs");

test("moves native nodes and preserves handlers through restoration", async (t) => {
  const s = await setup(t);
  let replies = 0;
  s.q("#reply").addEventListener("click", () => replies++);
  assert.equal(s.q(".yt-comments-scroll > #comments"), s.comments);
  assert.equal(s.q("#yt-comments-recommendations > #related"), s.related);
  s.q("#reply").click();
  assert.equal(s.status().active, true);
  await s.setEnabled(false);
  assertNativeOrder(s);
  s.q("#reply").click();
  assert.equal(replies, 2);
});

test("remounts the same native comments when re-enabled", async (t) => {
  const s = await setup(t);
  await s.setEnabled(false);
  await s.setEnabled(true);
  assert.equal(s.q(".yt-comments-scroll > #comments"), s.comments);
});

test("respects a stored disabled preference", async (t) => {
  const s = await setup(t, { enabled: false });
  assertRestored(s);
  await s.setEnabled(true);
  assertMounted(s);
});

test("the panel button disables and restores the layout", async (t) => {
  const s = await setup(t);
  assert.equal(s.q(".yt-comments-toolbar").textContent, "Normal düzene dön");
  s.q(".yt-comments-toolbar button").click();
  await s.flush();
  assert.equal(s.status().enabled, false);
  assertRestored(s);
});

function replaceNativeNodes(s) {
  const comments = s.w.document.createElement("ytd-comments");
  comments.id = "comments";
  const related = s.w.document.createElement("ytd-watch-next-secondary-results-renderer");
  related.id = "related";
  s.commentsParent.append(comments);
  s.relatedParent.append(related);
  return { comments, related };
}

test("uses newly rendered native nodes without duplicates", async (t) => {
  const s = await setup(t);
  const { comments, related } = replaceNativeNodes(s);
  await s.flush();
  assert.equal(s.q(".yt-comments-scroll > #comments"), comments);
  assert.equal(s.q("#yt-comments-recommendations > #related"), related);
  assertSingleNative(s);
  await s.setEnabled(false);
  assert.equal(comments.parentNode, s.commentsParent);
  assert.equal(related.parentNode, s.relatedParent);
});

test("remounts after replacement of the entire below subtree", async (t) => {
  const s = await setup(t);
  const below = s.w.document.createElement("div");
  below.id = "below";
  below.innerHTML = '<ytd-comments id="comments">Yeni yorumlar</ytd-comments>';
  s.q("#below").replaceWith(below);
  await s.flush();
  assert.equal(s.q(".yt-comments-scroll > #comments").textContent, "Yeni yorumlar");
  assertSingleNative(s);
});

test("waits for late comments without hiding recommendations", async (t) => {
  const html = markup.replace(/<ytd-comments[\s\S]*?<\/ytd-comments>/, "");
  const s = await setup(t, { html });
  assert.equal(s.q("#yt-comments-panel"), null);
  assert.equal(s.related.parentNode, s.relatedParent);
  const comments = s.w.document.createElement("ytd-comments");
  comments.id = "comments";
  s.q("#below").append(comments);
  await s.flush();
  assert.equal(s.q(".yt-comments-scroll > #comments"), comments);
});

test("unrelated DOM mutations do not rebuild or duplicate panels", async (t) => {
  const s = await setup(t);
  const panel = s.q("#yt-comments-panel");
  for (let i = 0; i < 10; i++) s.q("#metadata").append(s.w.document.createElement("span"));
  await s.flush();
  await s.flush();
  assert.equal(s.q("#yt-comments-panel"), panel);
  assertMounted(s);
  assert.equal(s.w.document.querySelectorAll("#yt-comments-recommendations").length, 1);
});
