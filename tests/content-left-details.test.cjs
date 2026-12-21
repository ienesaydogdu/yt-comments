const { test } = require("node:test");
const assert = require("node:assert/strict");
const { setupLeft } = require("./helpers/left.cjs");

test("legacy recommendation metadata includes views, publication, duration and badges", async (t) => {
  const s = await setupLeft(t);
  s.related.querySelector("ytd-compact-video-renderer").insertAdjacentHTML("beforeend", `
    <div id="metadata-line"><span>32 B görüntüleme</span><span>2 gün önce</span></div>
    <ytd-thumbnail-overlay-time-status-renderer>12:34</ytd-thumbnail-overlay-time-status-renderer>
    <ytd-badge-supported-renderer><span class="badge">Yeni</span></ytd-badge-supported-renderer>`);
  s.open();
  assert.equal(s.q(".yt-comments-left-details").textContent, "32 B görüntüleme · 2 gün önce");
  assert.equal(s.q(".yt-comments-left-duration").textContent, "12:34");
  assert.equal(s.q(".yt-comments-left-badges").textContent, "Yeni");
  assert.equal(s.q(".yt-comments-left-item small").textContent, "Kanal 1");
});

test("modern rows preserve separate channel, views and date text", async (t) => {
  const s = await setupLeft(t), card = s.related.querySelector("ytd-compact-video-renderer");
  card.querySelector("ytd-channel-name").remove();
  card.insertAdjacentHTML("beforeend", `<div class="yt-content-metadata-view-model">
    <div class="yt-content-metadata-view-model__metadata-row">Modern kanal</div>
    <div class="yt-content-metadata-view-model__metadata-row"><span class="yt-content-metadata-view-model__metadata-text">1,2 Mn görüntüleme</span><span class="yt-content-metadata-view-model__metadata-text">3 hafta önce</span></div>
    </div><span class="badge-shape-wiz__text">1:02:30</span><span class="badge-shape-wiz__text">CANLI</span>`);
  s.open();
  assert.equal(s.q(".yt-comments-left-item small").textContent, "Modern kanal");
  assert.equal(s.q(".yt-comments-left-details").textContent, "1,2 Mn görüntüleme · 3 hafta önce");
  assert.equal(s.q(".yt-comments-left-duration").textContent, "1:02:30");
  assert.equal(s.q(".yt-comments-left-badges").textContent, "CANLI");
});

test("metadata changes in the original renderer update the open drawer without replacing its link", async (t) => {
  const s = await setupLeft(t);
  s.related.querySelector("ytd-compact-video-renderer").insertAdjacentHTML("beforeend", '<div id="metadata-line"><span>100 görüntüleme</span></div>');
  s.open();
  const first = s.q(".yt-comments-left-item");
  s.related.querySelector("#metadata-line span").textContent = "101 görüntüleme";
  await s.flush();
  assert.equal(first.querySelector(".yt-comments-left-details").textContent, "101 görüntüleme");
  assert.equal(s.q(".yt-comments-left-item"), first);
});
