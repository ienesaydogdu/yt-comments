"use strict";

{
  const app = globalThis["yt-comments"];

  function createScroll(comments) {
    const scroll = app.localElement("div", {
      class: "yt-comments-scroll", tabindex: "0", role: "region",
      "data-yt-comments-label": "commentsRegion"
    });
    scroll.append(comments);
    return scroll;
  }

  function createRecommendations(related) {
    const recommendations = app.element("section", { id: "yt-comments-recommendations" });
    const header = app.element("div", { class: "yt-comments-recommendations-header" });
    header.append(app.localElement("h2", {}, "recommendationsLabel"));
    recommendations.append(header, related);
    return { recommendations };
  }

  app.createPanels = function createPanels(comments, related) {
    const panel = app.localElement("section", {
      id: "yt-comments-panel", "data-yt-comments-label": "commentsPanel"
    });
    const scroll = createScroll(comments);
    panel.append(scroll);
    return { panel, scroll, ...createRecommendations(related) };
  };
}
