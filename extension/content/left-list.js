"use strict";

{
  const app = globalThis["yt-comments"];
  const text = (node) => (node?.textContent || "").replace(/\s+/g, " ").trim();

  function videoUrl(value) {
    try {
      const url = new URL(value, location.origin);
      if (url.origin !== location.origin) return null;
      const watch = url.pathname === "/watch" && url.searchParams.has("v");
      const playlist = url.pathname === "/playlist" && url.searchParams.has("list");
      const shorts = /^\/shorts\/[^/]+\/?$/.test(url.pathname);
      return watch || playlist || shorts ? url.href : null;
    } catch { return null; }
  }

  function httpsImage(value) {
    if (!value) return "";
    try {
      const url = new URL(value, location.origin);
      return url.protocol === "https:" ? url.href : "";
    } catch { return ""; }
  }

  function thumbnail(card) {
    const image = card.querySelector("ytd-thumbnail img, yt-thumbnail-view-model img, img");
    if (!image) return "";
    const sources = [image.currentSrc, image.getAttribute("src"), image.getAttribute("data-src"), image.getAttribute("data-thumb")];
    return sources.map(httpsImage).find(Boolean) || "";
  }

  function readCard(card) {
    const links = [...card.querySelectorAll("a[href]")];
    const link = links.find((node) => videoUrl(node.getAttribute("href")));
    if (!link) return null;
    const title = text(card.querySelector("#video-title, h3")) || link.getAttribute("title") || text(link);
    if (!title) return null;
    return {
      href: videoUrl(link.getAttribute("href")), title, image: thumbnail(card),
      channel: text(card.querySelector("ytd-channel-name, #channel-name, .yt-content-metadata-view-model__metadata-row, .yt-content-metadata-view-model"))
    };
  }

  function createItem() {
    const node = app.element("li");
    const link = app.element("a", { class: "yt-comments-left-item" });
    const preview = app.element("span", { class: "yt-comments-left-thumbnail", "aria-hidden": "true" });
    const title = app.element("strong");
    const channel = app.element("small");
    const caption = app.element("span", { class: "yt-comments-left-caption" });
    caption.append(title, channel);
    link.append(preview, caption);
    node.append(link);
    return { node, link, preview, title, channel, image: null, signature: "" };
  }

  function updateImage(view, source) {
    if (!source) { view.image?.remove(); view.image = null; return; }
    if (!view.image) {
      view.image = app.element("img", { alt: "", loading: "lazy", decoding: "async" });
      view.preview.append(view.image);
    }
    if (view.image.getAttribute("src") !== source) view.image.setAttribute("src", source);
  }

  function updateItem(view, item) {
    const signature = JSON.stringify(item);
    if (view.signature === signature) return;
    view.link.href = item.href;
    view.link.title = item.title;
    view.title.textContent = item.title;
    view.channel.textContent = item.channel;
    view.channel.hidden = !item.channel;
    updateImage(view, item.image);
    view.signature = signature;
  }

  function placeItem(drawer, item, index) {
    const key = `${index}:${item.href}`;
    const view = drawer.items.get(key) || createItem();
    drawer.items.set(key, view);
    updateItem(view, item);
    const current = drawer.list.children[index];
    if (current !== view.node) drawer.list.insertBefore(view.node, current || null);
    return key;
  }

  app.syncLeftList = function syncLeftList(drawer) {
    const items = app.recommendationCards(app.placement.related.node).map(readCard).filter(Boolean);
    const wanted = new Set(items.map((item, index) => placeItem(drawer, item, index)));
    for (const [key, view] of drawer.items) {
      if (wanted.has(key)) continue;
      view.node.remove();
      drawer.items.delete(key);
    }
    drawer.empty.hidden = items.length > 0;
  };
}
