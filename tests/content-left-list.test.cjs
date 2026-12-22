const { test } = require("node:test");
const assert = require("node:assert/strict");
const { setupLeft, card } = require("./helpers/left.cjs");

test("drawer mirrors native recommendations without moving or cloning native nodes", async (t) => {
  const s = await setupLeft(t);
  const parent = s.related.parentNode, player = s.q("#player").outerHTML;
  s.open();
  assert.deepEqual([...s.q(".yt-comments-left-list").querySelectorAll("strong")].map((n) => n.textContent), ["Video 1", "Video 2"]);
  assert.equal(s.q(".yt-comments-left-item").href, "https://www.youtube.com/watch?v=video-1");
  assert.equal(s.q(".yt-comments-left-item small").textContent, "Kanal 1");
  assert.equal(s.q(".yt-comments-left-item img").src, "https://i.ytimg.com/vi/video-1/hqdefault.jpg");
  assert.equal(s.related.parentNode, parent);
  assert.equal(s.w.document.querySelectorAll("ytd-compact-video-renderer").length, 2);
  assert.equal(s.q("#player").outerHTML, player);
});

test("native updates refresh the open drawer while retaining existing focus", async (t) => {
  const s = await setupLeft(t);
  s.open();
  const first = s.q(".yt-comments-left-item");
  first.focus();
  s.related.querySelector("#video-title").textContent = "Yeni başlık";
  s.related.insertAdjacentHTML("beforeend", card(3));
  await s.flush();
  assert.equal(s.q(".yt-comments-left-item"), first);
  assert.equal(first.querySelector("strong").textContent, "Yeni başlık");
  assert.equal(s.w.document.activeElement, first);
  assert.equal(s.q(".yt-comments-left-list").children.length, 3);
});

test("removed recommendations disappear from the mirrored list", async (t) => {
  const s = await setupLeft(t);
  s.open();
  s.related.querySelector("ytd-compact-video-renderer").remove();
  await s.flush();
  assert.equal(s.q(".yt-comments-left-list").children.length, 1);
  assert.equal(s.q(".yt-comments-left-item strong").textContent, "Video 2");
});

test("invalid links are omitted and text is never interpreted as markup", async (t) => {
  const s = await setupLeft(t);
  s.related.querySelector("a").href = "javascript:alert(1)";
  s.related.querySelectorAll("#video-title")[1].textContent = "<img src=x onerror=alert(1)>";
  s.related.querySelectorAll("img")[1].src = "data:image/svg+xml,unsafe";
  s.open();
  assert.equal(s.q(".yt-comments-left-list").children.length, 1);
  assert.equal(s.q(".yt-comments-left-item strong").textContent, "<img src=x onerror=alert(1)>");
  assert.equal(s.q(".yt-comments-left-item img"), null);
  assert.equal(s.q(".yt-comments-left-list [onerror]"), null);
});

test("external video links are not included", async (t) => {
  const s = await setupLeft(t);
  for (const link of s.related.querySelectorAll("a")) link.href = "https://example.com/watch?v=other";
  s.open();
  assert.equal(s.q(".yt-comments-left-list").children.length, 0);
  assert.equal(s.q(".yt-comments-left-empty").hidden, false);
});

test("keyboard access opens the drawer and Escape returns focus to its trigger", async (t) => {
  const s = await setupLeft(t), edge = s.q("#yt-comments-left-edge");
  edge.focus();
  edge.click();
  assert.equal(s.w.document.activeElement, s.q(".yt-comments-left-scroll"));
  s.q(".yt-comments-left-scroll").dispatchEvent(new s.w.KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }));
  assert.equal(s.app.leftDrawer.open, false);
  assert.equal(s.w.document.activeElement, edge);
  assert.equal(s.q("#yt-comments-left-panel").hasAttribute("inert"), true);
});

test("outside clicks and pointer leave close the drawer", async (t) => {
  const s = await setupLeft(t);
  s.open();
  s.q("#player").dispatchEvent(new s.w.Event("pointerdown", { bubbles: true }));
  assert.equal(s.app.leftDrawer.open, false);
  s.open();
  s.q("#yt-comments-left-panel").dispatchEvent(new s.w.MouseEvent("mouseleave"));
  assert.equal(s.app.leftDrawer.open, false);
});

test("pointer movement outside closes a drawer that appeared under a stationary pointer", async (t) => {
  const s = await setupLeft(t);
  s.open();
  s.q(".yt-comments-left-item").dispatchEvent(new s.w.MouseEvent("mousemove", { bubbles: true, clientX: 100 }));
  assert.equal(s.app.leftDrawer.open, true);
  s.q("#player").dispatchEvent(new s.w.MouseEvent("mousemove", { bubbles: true, clientX: 650 }));
  assert.equal(s.app.leftDrawer.open, false);
});

test("moving toward the sliding panel keeps it open before hit testing catches up", async (t) => {
  const s = await setupLeft(t);
  s.open();
  s.app.leftDrawer.panel.getBoundingClientRect = () => ({ top: 64, bottom: 704, width: 380 });
  s.q("#player").dispatchEvent(new s.w.MouseEvent("mousemove", { bubbles: true, clientX: 200, clientY: 300 }));
  assert.equal(s.app.leftDrawer.open, true);
});

test("unrelated settings keep the same independent drawer", async (t) => {
  const s = await setupLeft(t);
  s.open();
  const panel = s.q("#yt-comments-left-panel"), player = s.q("#player").outerHTML;
  await s.w.chrome.storage.local.set({ unrelatedPreference: true });
  await s.flush();
  assert.equal(s.q("#yt-comments-left-panel"), panel);
  assert.equal(s.app.leftDrawer.open, true);
  assert.equal(s.q("#player").outerHTML, player);
  await s.w.chrome.storage.local.set({ unrelatedPreference: false });
  await s.flush();
  assert.equal(s.q("#yt-comments-left-panel"), panel);
});
