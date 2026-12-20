"use strict";

{
  const app = globalThis["yt-comments"];

  function disableLayout() {
    app.enabled = false;
    app.schedule();
    chrome.storage.local.set({ enabled: false }).catch(() => {});
  }

  function createToolbar() {
    const toolbar = app.element("div", { class: "yt-comments-toolbar" });
    const close = app.element("button", { type: "button" }, "Normal düzene dön");
    close.addEventListener("click", disableLayout);
    toolbar.append(close);
    return toolbar;
  }

  function createScroll(comments) {
    const scroll = app.element("div", {
      class: "yt-comments-scroll", tabindex: "0", role: "region",
      "aria-label": "Yorumlar — bağımsız kaydırılabilir alan"
    });
    scroll.append(comments);
    return scroll;
  }

  function createRecommendations(related) {
    const recommendations = app.element("section", { id: "yt-comments-recommendations" });
    const header = app.element("div", { class: "yt-comments-recommendations-header" });
    header.append(app.element("h2", {}, "Önerilen videolar"));
    recommendations.append(header, related);
    return { recommendations, header };
  }

  app.createPanels = function createPanels(comments, related) {
    const panel = app.element("section", {
      id: "yt-comments-panel", "aria-label": "YouTube Comments yorum paneli"
    });
    const scroll = createScroll(comments);
    panel.append(createToolbar(), scroll);
    return { panel, scroll, ...createRecommendations(related) };
  };
}
