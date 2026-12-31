"use strict";

{
  const app = globalThis["yt-comments"];

  function visible(drawer, view) {
    const bounds = drawer.scroll.getBoundingClientRect(), item = view.node.getBoundingClientRect();
    return item.bottom >= bounds.top - 160 && item.top <= bounds.bottom + 160;
  }

  function updateStatus(drawer) {
    const pending = drawer.metadata.jobs.size > 0 || drawer.continuation.pending;
    const failed = drawer.continuation.failed || [...drawer.items.values()].some((view) => view.data.missing && drawer.metadata.cache.has(view.data.key));
    drawer.loading.hidden = !pending && !failed;
    drawer.message.textContent = pending ? app.t("loadingVideo") : failed ? app.t("failedVideo") : "";
    if (drawer.continuation.pending) drawer.message.textContent = app.t("loadingRecommendations");
    else if (drawer.continuation.failed) drawer.message.textContent = app.t("failedRecommendations");
    drawer.retry.hidden = !failed;
    drawer.retry.disabled = pending;
  }

  app.updateLeftStatus = updateStatus;

  function loadVisible(drawer) {
    drawer.metadata.frame = null;
    if (app.leftDrawer !== drawer || !drawer.open || !app.leftDrawerAvailable()) return;
    for (const view of drawer.items.values()) {
      const { key, missing } = view.data;
      if (drawer.metadata.jobs.size >= 2) break;
      if (!missing || drawer.metadata.cache.has(key) || drawer.metadata.jobs.has(key) || !visible(drawer, view)) continue;
      app.fetchLeftMetadata(drawer, key);
    }
    app.checkLeftContinuation(drawer);
    updateStatus(drawer);
  }

  app.queueLeftMetadata = function queueLeftMetadata(drawer) {
    if (!drawer.open || drawer.metadata.frame !== null) return;
    drawer.metadata.frame = window.requestAnimationFrame(() => loadVisible(drawer));
  };

  function retryMissing(drawer) {
    for (const view of drawer.items.values()) if (view.data.missing) drawer.metadata.cache.delete(view.data.key);
    drawer.metadata.badImages.clear();
    if (drawer.continuation.failed) app.retryLeftContinuation(drawer);
    app.syncLeftList(drawer);
  }

  function createStatus(drawer) {
    drawer.loading = app.element("div", { class: "yt-comments-left-loading", hidden: "" });
    drawer.message = app.element("span", { role: "status" });
    drawer.retry = app.localElement("button", { type: "button", hidden: "" }, "retry");
    drawer.retry.addEventListener("click", () => retryMissing(drawer));
    drawer.loading.append(drawer.message, drawer.retry);
    drawer.panel.append(drawer.loading);
  }

  app.initLeftMetadata = function initLeftMetadata(drawer) {
    app.initLeftContinuation(drawer);
    drawer.metadata = { cache: new Map(), jobs: new Map(), badImages: new Set(), frame: null };
    createStatus(drawer);
    drawer.scroll.addEventListener("scroll", () => app.queueLeftMetadata(drawer), { passive: true });
    drawer.panel.addEventListener("transitionend", () => app.queueLeftMetadata(drawer));
  };

  app.leftImageFailed = function leftImageFailed(drawer, view) {
    if (app.leftDrawer !== drawer || !view.image) return;
    drawer.metadata.badImages.add(view.image.getAttribute("src"));
    if (drawer.open) app.syncLeftList(drawer);
  };
}
