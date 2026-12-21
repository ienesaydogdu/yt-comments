const { test } = require("node:test");
const assert = require("node:assert/strict");
const { setupMetadata, metadata } = require("./helpers/metadata.cjs");

for (const failure of ["http", "json", "network"]) {
  test(`${failure} failure offers retry without automatic repeated requests`, async (t) => {
    const s = await setupMetadata(t, { count: 1 });
    s.open();
    await s.flush();
    if (failure === "http") s.calls[0].respond({}, false);
    if (failure === "json") s.calls[0].invalid();
    if (failure === "network") s.calls[0].fail();
    await s.flush();
    await s.scroll(0);
    assert.equal(s.calls.length, 1);
    assert.equal(s.app.leftDrawer.retry.hidden, false);
    assert.match(s.app.leftDrawer.message.textContent, /alınamadı/);
  });
}

test("retry requests missing metadata again and clears the failure when successful", async (t) => {
  const s = await setupMetadata(t, { count: 1 });
  s.open();
  await s.flush();
  s.calls[0].fail();
  await s.flush();
  s.app.leftDrawer.retry.click();
  await s.flush();
  s.calls[1].respond(metadata(1));
  await s.flush();
  assert.equal(s.q(".yt-comments-left-item strong").textContent, metadata(1).title);
  assert.equal(s.app.leftDrawer.loading.hidden, true);
});

test("untrusted response HTML and image hosts cannot introduce executable content", async (t) => {
  const s = await setupMetadata(t, { count: 1 });
  s.open();
  await s.flush();
  s.calls[0].respond({ title: "<img src=x onerror=alert(1)>", author_name: "<script>alert(1)</script>",
    thumbnail_url: "https://example.com/tracker.jpg", html: "<script>alert(1)</script>" });
  await s.flush();
  assert.equal(s.q(".yt-comments-left-item strong").textContent, "<img src=x onerror=alert(1)>");
  assert.equal(s.q(".yt-comments-left-item img"), null);
  assert.equal(s.q("#yt-comments-left-panel script"), null);
  assert.equal(s.app.leftDrawer.retry.hidden, false);
});

test("an empty or null response retains the card and allows retry", async (t) => {
  const s = await setupMetadata(t, { count: 1 });
  s.open();
  await s.flush();
  s.calls[0].respond(null);
  await s.flush();
  assert.equal(s.q(".yt-comments-left-list").children.length, 1);
  assert.equal(s.app.leftDrawer.retry.hidden, false);
});

test("a failed native thumbnail triggers a metadata request for a replacement", async (t) => {
  const s = await setupMetadata(t, { count: 1 });
  s.related.querySelector("#video-title").textContent = "Başlık";
  s.related.querySelector("ytd-channel-name").textContent = "Kanal";
  s.related.querySelector("a").insertAdjacentHTML("beforeend", '<img src="https://i.ytimg.com/broken.jpg">');
  s.open();
  await s.flush();
  assert.equal(s.calls.length, 0);
  s.q(".yt-comments-left-item img").dispatchEvent(new s.w.Event("error"));
  await s.flush();
  assert.equal(s.calls.length, 1);
  s.calls[0].respond(metadata(1));
  await s.flush();
  assert.equal(s.q(".yt-comments-left-item img").src, metadata(1).thumbnail_url);
});

test("retry permits a previously failed fetched thumbnail URL to load again", async (t) => {
  const s = await setupMetadata(t, { count: 1 });
  s.open();
  await s.flush();
  s.calls[0].respond(metadata(1));
  await s.flush();
  s.q(".yt-comments-left-item img").dispatchEvent(new s.w.Event("error"));
  await s.flush();
  s.app.leftDrawer.retry.click();
  await s.flush();
  s.calls[1].respond(metadata(1));
  await s.flush();
  assert.equal(s.q(".yt-comments-left-item img").src, metadata(1).thumbnail_url);
});

test("a metadata request that times out is aborted and becomes retryable", async (t) => {
  const s = await setupMetadata(t, { count: 1 }), originalTimeout = s.w.setTimeout.bind(s.w);
  let expire;
  s.w.setTimeout = (callback, delay) => {
    if (delay !== 8000) return originalTimeout(callback, delay);
    expire = callback;
    return -1;
  };
  s.open();
  await s.flush();
  expire();
  await s.flush();
  assert.equal(s.calls[0].options.signal.aborted, true);
  assert.equal(s.app.leftDrawer.retry.hidden, false);
});
