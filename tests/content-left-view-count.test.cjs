const { test } = require("node:test");
const assert = require("node:assert/strict");
const { setupLeft } = require("./helpers/left.cjs");

const families = [
  ["current", "ytContentMetadataViewModelMetadataRow", "ytContentMetadataViewModelMetadataText"],
  ["wiz", "yt-content-metadata-view-model-wiz__metadata-row", "yt-content-metadata-view-model-wiz__metadata-text"]
];

for (const [name, row, part] of families) {
  test(`${name} recommendation classes show view counts separately from channel names`, async (t) => {
    const s = await setupLeft(t), card = s.related.querySelector("ytd-compact-video-renderer");
    card.querySelector("ytd-channel-name").remove();
    card.insertAdjacentHTML("beforeend", `<yt-content-metadata-view-model>
      <div class="${row}"><span class="${part}"><a href="/@channel">Örnek kanal</a></span></div>
      <div class="${row}"><span class="${part}">1,2 Mn görüntüleme</span><span class="${part}">3 hafta önce</span></div>
      </yt-content-metadata-view-model>`);
    s.open();
    assert.equal(s.q(".yt-comments-left-item small").textContent, "Örnek kanal");
    assert.equal(s.q(".yt-comments-left-details").textContent, "1,2 Mn görüntüleme · 3 hafta önce");
  });
}

test("a single view-count row is not mistaken for the channel and hidden", async (t) => {
  const s = await setupLeft(t), card = s.related.querySelector("ytd-compact-video-renderer");
  card.querySelector("ytd-channel-name").remove();
  card.insertAdjacentHTML("beforeend", `<yt-content-metadata-view-model><div class="ytContentMetadataViewModelMetadataRow">
    <span class="ytContentMetadataViewModelMetadataText">850 B görüntüleme</span>
    </div></yt-content-metadata-view-model>`);
  s.open();
  assert.equal(s.q(".yt-comments-left-details").textContent, "850 B görüntüleme");
  assert.equal(s.q(".yt-comments-left-item small").textContent, "");
});

test("inline metadata keeps views without repeating the channel", async (t) => {
  const s = await setupLeft(t), card = s.related.querySelector("ytd-compact-video-renderer");
  card.querySelector("ytd-channel-name").remove();
  card.insertAdjacentHTML("beforeend", `<yt-content-metadata-view-model><div class="ytContentMetadataViewModelMetadataRow">
    <span class="ytContentMetadataViewModelMetadataText"><a href="/@channel">Örnek kanal</a></span>
    <span class="ytContentMetadataViewModelMetadataText">42 B görüntüleme</span>
    </div></yt-content-metadata-view-model>`);
  s.open();
  assert.equal(s.q(".yt-comments-left-item small").textContent, "Örnek kanal");
  assert.equal(s.q(".yt-comments-left-details").textContent, "42 B görüntüleme");
});

test("metadata-line direct text is preserved when YouTube supplies no span children", async (t) => {
  const s = await setupLeft(t);
  s.related.querySelector("ytd-compact-video-renderer").insertAdjacentHTML("beforeend", '<div id="metadata-line">128.456 görüntüleme</div>');
  s.open();
  assert.equal(s.q(".yt-comments-left-details").textContent, "128.456 görüntüleme");
});

test("late metadata classes trigger an open-drawer refresh without replacing its link", async (t) => {
  const s = await setupLeft(t), card = s.related.querySelector("ytd-compact-video-renderer");
  card.insertAdjacentHTML("beforeend", '<yt-content-metadata-view-model><div id="late-count">101 görüntüleme</div></yt-content-metadata-view-model>');
  s.open();
  const first = s.q(".yt-comments-left-item");
  card.querySelector("#late-count").className = "ytContentMetadataViewModelMetadataRow";
  await s.flush();
  assert.equal(first.querySelector(".yt-comments-left-details").textContent, "101 görüntüleme");
  assert.equal(s.q(".yt-comments-left-item"), first);
});
