const { test } = require("node:test");
const assert = require("node:assert/strict");
const { setupMetadata, metadata, videoId } = require("./helpers/metadata.cjs");

test("opening the drawer requests missing metadata only for visible or nearby videos", async (t) => {
  const s = await setupMetadata(t), parent = s.related.parentNode, player = s.q("#player").outerHTML;
  s.open();
  await s.flush();
  assert.equal(s.calls.length, 2);
  assert.equal(new URL(s.calls[0].url).pathname, "/oembed");
  assert.equal(new URL(s.calls[0].url).searchParams.get("url"), `https://www.youtube.com/watch?v=${videoId(1)}`);
  assert.equal(s.calls[0].options.credentials, "omit");
  assert.equal(s.calls[0].options.redirect, "error");
  assert.equal(s.q(".yt-comments-left-list").children.length, 4);
  assert.equal(s.related.parentNode, parent);
  assert.equal(s.q("#player").outerHTML, player);
});

test("responses fill missing titles, channels and images without changing focused links", async (t) => {
  const s = await setupMetadata(t);
  s.open();
  const first = s.q(".yt-comments-left-item");
  first.focus();
  await s.flush();
  s.calls[0].respond(metadata(1));
  s.calls[1].respond(metadata(2));
  await s.flush();
  assert.equal(first.querySelector("strong").textContent, "İstenen video 1");
  assert.equal(first.querySelector("small").textContent, "Kanal 1");
  assert.equal(first.querySelector("img").src, metadata(1).thumbnail_url);
  assert.equal(s.w.document.activeElement, first);
  assert.equal(s.calls.length, 2);
});

test("scrolling the drawer requests subsequent videos without scrolling the native list", async (t) => {
  const s = await setupMetadata(t);
  s.open();
  await s.flush();
  s.calls[0].respond(metadata(1));
  s.calls[1].respond(metadata(2));
  await s.flush();
  await s.scroll(600);
  assert.equal(s.calls.length, 4);
  assert.match(new URL(s.calls[2].url).searchParams.get("url"), new RegExp(videoId(3)));
  assert.equal(s.related.scrollTop, 0);
  assert.equal(s.q(".yt-comments-left-scroll").scrollTop, 600);
});

test("complete native metadata needs no metadata requests", async (t) => {
  const s = await setupMetadata(t, { count: 1 });
  s.related.querySelector("#video-title").textContent = "Mevcut başlık";
  s.related.querySelector("ytd-channel-name").textContent = "Mevcut kanal";
  s.related.querySelector("a").insertAdjacentHTML("beforeend", `<img src="${metadata(1).thumbnail_url}">`);
  s.open();
  await s.flush();
  assert.equal(s.calls.length, 0);
});

test("native fields take priority over fetched fields and successful results survive reopening", async (t) => {
  const s = await setupMetadata(t, { count: 1 });
  s.related.querySelector("#video-title").textContent = "Mevcut başlık";
  s.open();
  await s.flush();
  s.calls[0].respond(metadata(1));
  await s.flush();
  s.app.closeLeftDrawer();
  s.open();
  await s.flush();
  assert.equal(s.calls.length, 1);
  assert.equal(s.q(".yt-comments-left-item strong").textContent, "Mevcut başlık");
  assert.equal(s.q(".yt-comments-left-item small").textContent, "Kanal 1");
});

test("at most two metadata requests run concurrently", async (t) => {
  const s = await setupMetadata(t);
  s.open();
  s.q(".yt-comments-left-scroll").getBoundingClientRect = () => ({ top: 0, bottom: 10000 });
  await s.flush();
  assert.equal(s.calls.length, 2);
  s.calls[0].respond(metadata(1));
  await s.flush();
  assert.equal(s.calls.length, 3);
  assert.equal(s.app.leftDrawer.metadata.jobs.size, 2);
});

for (const reason of ["close", "disabled", "navigate", "hidden"]) {
  test(`${reason} cancels outstanding metadata requests`, async (t) => {
    const s = await setupMetadata(t);
    s.open();
    await s.flush();
    if (reason === "close") s.app.closeLeftDrawer();
    if (reason === "disabled") await s.setLeftRecommendations(false);
    if (reason === "navigate") s.fire("yt-navigate-start");
    if (reason === "hidden") {
      Object.defineProperty(s.w.document, "hidden", { value: true, configurable: true });
      s.fire("visibilitychange");
    }
    assert.ok(s.calls.every((call) => call.options.signal.aborted));
  });
}

test("a late response after closing cannot replace a newer request or its data", async (t) => {
  const s = await setupMetadata(t, { count: 1, ignoreAbort: true });
  s.open();
  await s.flush();
  s.app.closeLeftDrawer();
  s.open();
  await s.flush();
  s.calls[0].respond({ ...metadata(1), title: "Eski yanıt" });
  s.calls[1].respond(metadata(1));
  await s.flush();
  assert.equal(s.q(".yt-comments-left-item strong").textContent, "İstenen video 1");
  assert.equal(s.app.leftDrawer.metadata.jobs.size, 0);
});

test("watch links with tracking and Shorts links share one canonical request", async (t) => {
  const s = await setupMetadata(t, { count: 2 });
  s.related.querySelectorAll("a")[0].href = `/watch?v=${videoId(1)}&list=private-context&t=10`;
  s.related.querySelectorAll("a")[1].href = `/shorts/${videoId(1)}`;
  s.open();
  await s.flush();
  assert.equal(s.calls.length, 1);
  const target = new URL(new URL(s.calls[0].url).searchParams.get("url"));
  assert.equal(target.search, `?v=${videoId(1)}`);
});
