const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { JSDOM } = require("jsdom");

const source = fs.readFileSync(path.join(__dirname, "../extension/content.js"), "utf8");
const markup = `
  <ytd-watch-flexy>
    <div id="columns">
      <div id="primary"><div id="primary-inner">
        <div id="player">Video</div>
        <div id="below"><div id="metadata">Açıklama</div>
          <ytd-comments id="comments"><button id="reply">Yanıtla</button></ytd-comments>
          <div id="after-comments">Sonraki bölüm</div>
        </div>
      </div></div>
      <div id="secondary"><div id="secondary-inner">
        <div id="playlist">Oynatma listesi</div>
        <ytd-watch-next-secondary-results-renderer id="related"><a href="/watch?v=next">Öneri</a></ytd-watch-next-secondary-results-renderer>
        <div id="after-related">Diğer</div>
      </div></div>
    </div>
  </ytd-watch-flexy>`;

async function setup(t, { enabled = true, recommendationLayout = "vertical", url = "https://www.youtube.com/watch?v=first", html = markup, storageFails = false } = {}) {
  const dom = new JSDOM(html, { url, runScripts: "outside-only", pretendToBeVisual: true });
  const { window: w } = dom;
  t.after(() => w.close());
  let wide = true;
  let columns = true;
  const changes = [];
  const messages = [];
  const stored = { enabled, recommendationLayout };
  let mediaListener;
  const media = { get matches() { return wide; }, addEventListener(_name, listener) { mediaListener = listener; } };
  w.matchMedia = () => media;
  w.scrollTo = () => {};
  w.ResizeObserver = class { observe() {} disconnect() {} };
  w.HTMLElement.prototype.getBoundingClientRect = function () {
    if (this.id === "primary-inner") return { top: 80, right: 850, left: 24, width: 826 };
    if (this.id === "secondary-inner") return { top: 80, right: 1276, left: columns ? 874 : 24, width: 402 };
    return { top: 80, right: 1276, left: 874, width: 402 };
  };
  w.chrome = {
    storage: {
      local: {
        get: async () => { if (storageFails) throw new Error("storage unavailable"); return { ...stored }; },
        set: async (value) => {
          const changed = {};
          for (const [key, newValue] of Object.entries(value)) {
            changed[key] = { oldValue: stored[key], newValue };
            stored[key] = newValue;
          }
          changes.forEach((fn) => fn(changed, "local"));
        }
      },
      onChanged: { addListener(fn) { changes.push(fn); } }
    },
    runtime: { onMessage: { addListener(fn) { messages.push(fn); } } }
  };
  const q = (selector) => w.document.querySelector(selector);
  const comments = q("#comments");
  const related = q("#related");
  const commentsParent = comments?.parentNode;
  const relatedParent = related?.parentNode;
  const flush = () => new Promise((resolve) => setTimeout(resolve, 160));
  w.eval(source);
  await flush();
  return {
    w, q, comments, related, commentsParent, relatedParent, flush,
    setEnabled: async (value) => { await w.chrome.storage.local.set({ enabled: value }); await flush(); },
    setLayout: async (value) => { await w.chrome.storage.local.set({ recommendationLayout: value }); await flush(); },
    setWide: async (value) => { wide = value; mediaListener(); await flush(); },
    setColumns: async (value) => { columns = value; w.dispatchEvent(new w.Event("resize")); await flush(); },
    fire: (name) => w.document.dispatchEvent(new w.Event(name)),
    status: () => { let value; messages[0]({ type: "YAN_YANA_STATUS" }, {}, (result) => { value = result; }); return value; }
  };
}

test("moves the same native nodes, preserves handlers, and restores their exact order", async (t) => {
  const s = await setup(t);
  let replies = 0;
  s.q("#reply").addEventListener("click", () => replies++);
  assert.equal(s.q(".yan-yana-scroll > #comments"), s.comments);
  assert.equal(s.q("#yan-yana-recommendations > #related"), s.related);
  s.q("#reply").click();
  assert.equal(replies, 1);
  assert.equal(s.status().active, true);
  await s.setEnabled(false);
  assert.equal(s.comments.parentNode, s.commentsParent);
  assert.equal(s.comments.previousElementSibling.id, "metadata");
  assert.equal(s.comments.nextElementSibling.id, "after-comments");
  assert.equal(s.related.parentNode, s.relatedParent);
  assert.equal(s.related.previousElementSibling.id, "playlist");
  assert.equal(s.related.nextElementSibling.id, "after-related");
  assert.equal(s.q("#yan-yana-panel"), null);
  s.q("#reply").click();
  assert.equal(replies, 2);
  await s.setEnabled(true);
  assert.equal(s.q(".yan-yana-scroll > #comments"), s.comments);
});

test("does not apply a stored disabled preference", async (t) => {
  const s = await setup(t, { enabled: false });
  assert.equal(s.q("#yan-yana-panel"), null);
  assert.equal(s.comments.parentNode, s.commentsParent);
  await s.setEnabled(true);
  assert.ok(s.q("#yan-yana-panel"));
});

test("the panel button disables and restores the layout", async (t) => {
  const s = await setup(t);
  s.q(".yan-yana-toolbar button").click();
  await s.flush();
  assert.equal(s.status().enabled, false);
  assert.equal(s.comments.parentNode, s.commentsParent);
});

test("restores for theater, fullscreen, narrow viewport, and single-column layouts", async (t) => {
  const s = await setup(t);
  for (const attr of ["theater", "fullscreen", "hidden"]) {
    s.q("ytd-watch-flexy").setAttribute(attr, "");
    await s.flush();
    assert.equal(s.q("#yan-yana-panel"), null, attr);
    s.q("ytd-watch-flexy").removeAttribute(attr);
    await s.flush();
    assert.ok(s.q("#yan-yana-panel"), attr);
  }
  Object.defineProperty(s.w.document, "fullscreenElement", { configurable: true, value: s.q("#player") });
  s.fire("fullscreenchange");
  await s.flush();
  assert.equal(s.q("#yan-yana-panel"), null);
  Object.defineProperty(s.w.document, "fullscreenElement", { configurable: true, value: null });
  s.fire("fullscreenchange");
  await s.flush();
  assert.ok(s.q("#yan-yana-panel"));
  await s.setWide(false);
  assert.equal(s.q("#yan-yana-panel"), null);
  await s.setWide(true);
  assert.ok(s.q("#yan-yana-panel"));
  await s.setColumns(false);
  assert.equal(s.q("#yan-yana-panel"), null);
  await s.setColumns(true);
  assert.ok(s.q("#yan-yana-panel"));
});

test("restores before SPA navigation and resets scroll on the next video", async (t) => {
  const s = await setup(t);
  s.q(".yan-yana-scroll").scrollTop = 450;
  s.fire("yt-navigate-start");
  assert.equal(s.comments.parentNode, s.commentsParent);
  s.w.history.pushState({}, "", "/watch?v=second");
  s.fire("yt-navigate-finish");
  await s.flush();
  assert.equal(s.q(".yan-yana-scroll").scrollTop, 0);
  assert.equal(s.w.document.querySelectorAll("#yan-yana-panel").length, 1);
  s.fire("yt-navigate-start");
  s.w.history.pushState({}, "", "/results?search_query=music");
  s.fire("yt-navigate-finish");
  await s.flush();
  assert.equal(s.q("#yan-yana-panel"), null);
});

test("handles a URL change detected through popstate", async (t) => {
  const s = await setup(t);
  const panel = s.q("#yan-yana-panel");
  s.w.history.pushState({}, "", "/watch?v=another");
  s.w.dispatchEvent(new s.w.Event("popstate"));
  await s.flush();
  assert.notEqual(s.q("#yan-yana-panel"), panel);
  assert.equal(s.w.document.querySelectorAll("#comments").length, 1);
});

test("waits for late-loaded comments without hiding recommendations", async (t) => {
  const s = await setup(t, { html: markup.replace(/<ytd-comments[\s\S]*?<\/ytd-comments>/, "") });
  assert.equal(s.q("#yan-yana-panel"), null);
  assert.equal(s.related.parentNode, s.relatedParent);
  const comments = s.w.document.createElement("ytd-comments");
  comments.id = "comments";
  s.q("#below").append(comments);
  await s.flush();
  assert.equal(s.q(".yan-yana-scroll > #comments"), comments);
});

test("uses newly rendered native nodes when YouTube replaces them", async (t) => {
  const s = await setup(t);
  const comments = s.w.document.createElement("ytd-comments");
  comments.id = "comments";
  const related = s.w.document.createElement("ytd-watch-next-secondary-results-renderer");
  related.id = "related";
  s.commentsParent.append(comments);
  s.relatedParent.append(related);
  await s.flush();
  assert.equal(s.q(".yan-yana-scroll > #comments"), comments);
  assert.equal(s.q("#yan-yana-recommendations > #related"), related);
  assert.equal(s.w.document.querySelectorAll("#comments").length, 1);
  assert.equal(s.w.document.querySelectorAll("#related").length, 1);
  await s.setEnabled(false);
  assert.equal(comments.parentNode, s.commentsParent);
  assert.equal(related.parentNode, s.relatedParent);
});

test("remounts when YouTube replaces the entire below subtree", async (t) => {
  const s = await setup(t);
  const below = s.w.document.createElement("div");
  below.id = "below";
  below.innerHTML = '<ytd-comments id="comments">Yeni yorumlar</ytd-comments>';
  s.q("#below").replaceWith(below);
  await s.flush();
  assert.equal(s.q(".yan-yana-scroll > #comments").textContent, "Yeni yorumlar");
  assert.equal(s.w.document.querySelectorAll("#related").length, 1);
});

test("does not duplicate panels under unrelated DOM mutations", async (t) => {
  const s = await setup(t);
  const panel = s.q("#yan-yana-panel");
  for (let i = 0; i < 10; i++) s.q("#metadata").append(s.w.document.createElement("span"));
  await s.flush();
  await s.flush();
  assert.equal(s.q("#yan-yana-panel"), panel);
  assert.equal(s.w.document.querySelectorAll("#yan-yana-panel").length, 1);
  assert.equal(s.w.document.querySelectorAll("#yan-yana-recommendations").length, 1);
});

test("skips non-watch pages and watch URLs without a video id", async (t) => {
  for (const pathname of ["/", "/shorts/123", "/watch"]) {
    const s = await setup(t, { url: `https://www.youtube.com${pathname}` });
    assert.equal(s.q("#yan-yana-panel"), null);
  }
});

test("recovers from unavailable storage and updates panel height on resize", async (t) => {
  const s = await setup(t, { storageFails: true });
  assert.ok(s.q("#yan-yana-panel"));
  s.w.innerHeight = 740;
  s.w.dispatchEvent(new s.w.Event("resize"));
  await s.flush();
  assert.equal(s.q("#yan-yana-panel").style.getPropertyValue("--yan-yana-height"), "644px");
});

test("manifest references packaged files and only requests local setting storage", () => {
  const root = path.join(__dirname, "../extension");
  const manifest = JSON.parse(fs.readFileSync(path.join(root, "manifest.json"), "utf8"));
  assert.equal(manifest.manifest_version, 3);
  assert.deepEqual(manifest.permissions, ["storage"]);
  assert.deepEqual(manifest.content_scripts[0].matches, ["https://www.youtube.com/*"]);
  for (const file of [...manifest.content_scripts[0].js, ...manifest.content_scripts[0].css, manifest.action.default_popup]) {
    assert.ok(fs.existsSync(path.join(root, file)), file);
  }
});

test("removes the watch-and-read label and keeps the restore button", async (t) => {
  const s = await setup(t);
  assert.equal(s.q(".yan-yana-toolbar").textContent, "Normal düzene dön");
});

test("switches saved recommendation layout without rebuilding comments and unlocks on exit", async (t) => {
  const s = await setup(t);
  const panel = s.q("#yan-yana-panel");
  s.q(".yan-yana-scroll").scrollTop = 200;
  await s.setLayout("horizontal");
  assert.equal(s.q("ytd-watch-flexy").getAttribute("data-yc-layout"), "horizontal");
  assert.ok(s.w.document.documentElement.hasAttribute("data-yc-page-fixed"));
  assert.equal(s.q("#yan-yana-panel"), panel);
  assert.equal(s.q(".yan-yana-scroll").scrollTop, 200);
  assert.equal(s.status().recommendationLayout, "horizontal");
  assert.equal(s.related.getAttribute("tabindex"), "0");
  await s.setLayout("vertical");
  assert.equal(s.w.document.documentElement.hasAttribute("data-yc-page-fixed"), false);
  assert.equal(s.related.hasAttribute("tabindex"), false);
  assert.equal(s.q("#yan-yana-panel"), panel);
  await s.setLayout("horizontal");
  await s.setEnabled(false);
  assert.equal(s.w.document.documentElement.hasAttribute("data-yc-page-fixed"), false);
  assert.equal(s.q("ytd-watch-flexy").hasAttribute("data-yc-layout"), false);
  assert.equal(s.related.parentNode, s.relatedParent);
});

test("horizontal wheel handling supports both directions, trackpad, line/page units and Ctrl zoom", async (t) => {
  const s = await setup(t, { recommendationLayout: "horizontal" });
  let left = 0;
  Object.defineProperty(s.related, "scrollLeft", { get: () => left, set: (value) => { left = Math.max(0, Math.min(1000, value)); } });
  Object.defineProperty(s.related, "clientWidth", { value: 500 });
  const wheel = (options) => {
    const event = new s.w.WheelEvent("wheel", { bubbles: true, cancelable: true, ...options });
    s.related.dispatchEvent(event);
    return event;
  };
  assert.equal(wheel({ deltaY: 100 }).defaultPrevented, true);
  assert.equal(left, 100);
  wheel({ deltaY: -40 });
  assert.equal(left, 60);
  wheel({ deltaX: 25, deltaY: 2 });
  assert.equal(left, 85);
  wheel({ deltaY: 2, deltaMode: 1 });
  assert.equal(left, 149);
  wheel({ deltaY: 1, deltaMode: 2 });
  assert.equal(left, 649);
  assert.equal(wheel({ deltaY: 2000 }).defaultPrevented, true);
  assert.equal(left, 1000);
  assert.equal(wheel({ deltaY: 100 }).defaultPrevented, true, "right edge still contains wheel");
  assert.equal(wheel({ deltaY: -2000 }).defaultPrevented, true);
  assert.equal(left, 0);
  assert.equal(wheel({ deltaY: -100 }).defaultPrevented, true, "left edge still contains wheel");
  assert.equal(wheel({ deltaY: 100, ctrlKey: true }).defaultPrevented, false);
  assert.equal(left, 0);
  await s.setLayout("vertical");
  assert.equal(wheel({ deltaY: 100 }).defaultPrevented, false);
  assert.equal(left, 0);
});

test("decorates native cards across sections, accepts late cards and cleans attributes", async (t) => {
  const s = await setup(t, { recommendationLayout: "horizontal" });
  s.related.innerHTML = '<div id="items"><ytd-item-section-renderer><div id="contents"><ytd-compact-video-renderer id="card-a"><a href="/watch?v=a">A</a></ytd-compact-video-renderer></div></ytd-item-section-renderer><ytd-item-section-renderer><div id="contents"><ytd-rich-item-renderer id="card-b"><yt-lockup-view-model>B</yt-lockup-view-model></ytd-rich-item-renderer></div></ytd-item-section-renderer></div>';
  await s.flush();
  assert.equal(s.related.querySelectorAll("[data-yc-card]").length, 2);
  assert.ok(s.q("#items").hasAttribute("data-yc-track-root"));
  assert.equal(s.q("#card-b yt-lockup-view-model").hasAttribute("data-yc-card"), false);
  const extra = s.w.document.createElement("yt-lockup-view-model");
  s.q("#items").append(extra);
  await s.flush();
  assert.ok(extra.hasAttribute("data-yc-card"));
  await s.setLayout("vertical");
  assert.equal(s.related.querySelectorAll("[data-yc-card], [data-yc-track], [data-yc-track-root]").length, 0);
  assert.equal(s.related.hasAttribute("data-yc-track-root"), false);
});

test("unlocks horizontal page for theater, narrow screens and navigation, then restores preference", async (t) => {
  const s = await setup(t, { recommendationLayout: "horizontal" });
  for (const attr of ["theater", "fullscreen"]) {
    s.q("ytd-watch-flexy").setAttribute(attr, "");
    await s.flush();
    assert.equal(s.w.document.documentElement.hasAttribute("data-yc-page-fixed"), false);
    s.q("ytd-watch-flexy").removeAttribute(attr);
    await s.flush();
    assert.ok(s.w.document.documentElement.hasAttribute("data-yc-page-fixed"));
  }
  await s.setWide(false);
  assert.equal(s.w.document.documentElement.hasAttribute("data-yc-page-fixed"), false);
  await s.setWide(true);
  assert.ok(s.w.document.documentElement.hasAttribute("data-yc-page-fixed"));
  s.fire("yt-navigate-start");
  assert.equal(s.w.document.documentElement.hasAttribute("data-yc-page-fixed"), false);
  s.w.history.pushState({}, "", "/results?search_query=test");
  s.fire("yt-navigate-finish");
  await s.flush();
  assert.equal(s.w.document.documentElement.hasAttribute("data-yc-page-fixed"), false);
});

test("unknown saved layout falls back to vertical and native accessibility attributes survive", async (t) => {
  const s = await setup(t, {
    recommendationLayout: "unknown",
    html: markup.replace('id="related"', 'id="related" tabindex="-1" role="list" aria-label="Native recommendations"')
  });
  assert.equal(s.status().recommendationLayout, "vertical");
  await s.setLayout("horizontal");
  await s.setEnabled(false);
  assert.equal(s.related.getAttribute("tabindex"), "-1");
  assert.equal(s.related.getAttribute("role"), "list");
  assert.equal(s.related.getAttribute("aria-label"), "Native recommendations");
});

test("moves the native filters beside the heading and restores them in both exit paths", async (t) => {
  const html = markup.replace('<a href="/watch?v=next">Öneri</a>', '<yt-related-chip-cloud-renderer><yt-chip-cloud-renderer><button>Tümü</button></yt-chip-cloud-renderer></yt-related-chip-cloud-renderer><a href="/watch?v=next">Öneri</a>');
  const s = await setup(t, { html });
  const filters = s.q("yt-related-chip-cloud-renderer");
  let clicks = 0;
  filters.querySelector("button").addEventListener("click", () => clicks++);
  await s.setLayout("horizontal");
  assert.equal(filters.parentNode, s.q(".yc-recommendations-header"));
  assert.equal(filters.previousElementSibling.tagName, "H2");
  filters.querySelector("button").click();
  assert.equal(clicks, 1);
  await s.setLayout("vertical");
  assert.equal(filters.parentNode, s.related);
  assert.equal(s.related.firstElementChild, filters);
  await s.setLayout("horizontal");
  await s.setEnabled(false);
  assert.equal(filters.parentNode, s.related);
  assert.equal(s.w.document.querySelectorAll("yt-related-chip-cloud-renderer").length, 1);
});

test("waits for lazy-loaded filters and handles a nested recommendation host", async (t) => {
  const html = markup.replace('<ytd-comments id="comments">', '<ytd-item-section-renderer id="comments-host"><ytd-comments id="comments">')
    .replace('</ytd-comments>', '</ytd-comments></ytd-item-section-renderer>');
  const s = await setup(t, { html, recommendationLayout: "horizontal" });
  assert.equal(s.q("#yan-yana-recommendations").parentNode.id, "comments-host");
  const filters = s.w.document.createElement("yt-chip-cloud-renderer");
  s.related.prepend(filters);
  await s.flush();
  assert.equal(filters.parentNode, s.q(".yc-recommendations-header"));
  await s.setEnabled(false);
  assert.equal(filters.parentNode, s.related);
  assert.equal(s.comments.parentNode.id, "comments-host");
});

test("reserves an explicit player height after measuring metadata and recommendations", async (t) => {
  const s = await setup(t, { recommendationLayout: "horizontal" });
  s.q("#below").getBoundingClientRect = () => ({ height: 410 });
  s.w.innerHeight = 1000;
  s.w.dispatchEvent(new s.w.Event("resize"));
  await s.flush();
  const style = s.q("ytd-watch-flexy").style;
  assert.equal(style.getPropertyValue("--yc-workspace-height"), "904px");
  assert.equal(style.getPropertyValue("--yc-player-height"), "486px");
  await s.setLayout("vertical");
  assert.equal(style.getPropertyValue("--yc-player-height"), "");
  await s.setLayout("horizontal");
  await s.setEnabled(false);
  assert.equal(style.getPropertyValue("--yc-player-height"), "");
  assert.equal(style.getPropertyValue("--yc-workspace-height"), "");
});
