"use strict";

{
  const app = globalThis["yt-comments"];
  function createItem() {
    const node = app.element("li");
    const link = app.element("a", { class: "yt-comments-left-item" });
    const preview = app.element("span", { class: "yt-comments-left-thumbnail" });
    const title = app.element("strong");
    const channel = app.element("small");
    const caption = app.element("span", { class: "yt-comments-left-caption" });
    caption.append(title, channel);
    const details = app.createLeftDetails(preview, caption);
    link.append(preview, caption);
    node.append(link);
    return { node, link, preview, title, channel, ...details, image: null, signature: "" };
  }

  function updateImage(drawer, view, source) {
    if (!source) { view.image?.remove(); view.image = null; return; }
    if (!view.image) {
      view.image = app.element("img", { alt: "", loading: "lazy", decoding: "async" });
      view.image.addEventListener("error", () => app.leftImageFailed(drawer, view));
      view.preview.append(view.image);
    }
    if (view.image.getAttribute("src") !== source) view.image.setAttribute("src", source);
  }

  function updateItem(drawer, view, item) {
    view.data = item;
    const signature = JSON.stringify([globalThis["yt-comments-i18n"].language, item]);
    if (view.signature === signature) return;
    view.link.href = item.href;
    view.link.title = item.title || app.t("loadingVideo");
    view.title.textContent = view.link.title;
    view.channel.textContent = item.channel;
    view.channel.hidden = !item.channel;
    app.updateLeftDetails(view, item);
    updateImage(drawer, view, item.image);
    view.signature = signature;
  }

  function placeItem(drawer, item, index) {
    const key = `${index}:${item.href}`;
    const view = drawer.items.get(key) || createItem();
    drawer.items.set(key, view);
    updateItem(drawer, view, item);
    const current = drawer.list.children[index];
    if (current !== view.node) drawer.list.insertBefore(view.node, current || null);
    return key;
  }

  app.syncLeftList = function syncLeftList(drawer) {
    const items = app.recommendationCards(app.placement.related.node)
      .map((card) => app.readLeftCard(drawer, card)).filter(Boolean);
    const wanted = new Set(items.map((item, index) => placeItem(drawer, item, index)));
    for (const [key, view] of drawer.items) {
      if (wanted.has(key)) continue;
      view.node.remove();
      drawer.items.delete(key);
    }
    drawer.empty.hidden = items.length > 0;
    app.queueLeftMetadata(drawer);
  };
}
