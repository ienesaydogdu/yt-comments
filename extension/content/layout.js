"use strict";

{
  const app = globalThis["yt-comments"];

  function enableHorizontal(wasHorizontal) {
    document.documentElement.setAttribute("data-yt-comments-page-fixed", "");
    if (!wasHorizontal) window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    const related = app.placement.related.node;
    related.tabIndex = 0;
    related.setAttribute("role", "region");
    related.setAttribute("aria-label", "Önerilen videolar — yatay kaydırılabilir alan");
    app.placeFilters();
    app.decorateRail();
  }

  function enableVertical() {
    document.documentElement.removeAttribute("data-yt-comments-page-fixed");
    app.clearRail();
    app.restoreFilters();
    app.restoreRelatedAttributes();
  }

  app.applyLayout = function applyLayout() {
    if (!app.placement) return;
    const { watch } = app.placement;
    const wasHorizontal = watch.getAttribute("data-yt-comments-layout") === "horizontal";
    watch.setAttribute("data-yt-comments-layout", app.recommendationLayout);
    if (app.recommendationLayout === "horizontal") enableHorizontal(wasHorizontal);
    else enableVertical();
    app.updateLeftDrawer();
  };

  function createPlacement(watch, comments, related) {
    const positions = { comments: app.savePosition(comments), related: app.savePosition(related) };
    const relatedAttributes = Object.fromEntries(
      ["tabindex", "role", "aria-label"].map((name) => [name, related.getAttribute(name)])
    );
    return { watch, ...positions, ...app.createPanels(comments, related), relatedAttributes, filters: null };
  }

  app.mount = function mount(watch, comments, related, secondary) {
    const placement = createPlacement(watch, comments, related);
    placement.comments.marker.after(placement.recommendations);
    secondary.prepend(placement.panel);
    watch.setAttribute("data-yt-comments", "active");
    app.placement = placement;
    related.addEventListener("wheel", app.scrollRecommendations, { passive: false });
    app.observeSize(watch);
    app.applyLayout();
    app.updateHeight();
  };

  function clearWatch(watch) {
    watch.removeAttribute("data-yt-comments-layout");
    watch.removeAttribute("data-yt-comments");
    watch.style.removeProperty("--yt-comments-workspace-height");
    watch.style.removeProperty("--yt-comments-player-height");
    document.documentElement.removeAttribute("data-yt-comments-page-fixed");
  }

  app.restore = function restore() {
    if (!app.placement) return;
    app.destroyLeftDrawer();
    app.clearRail();
    app.restoreFilters();
    app.restoreRelatedAttributes();
    const { watch, comments, related, panel, recommendations } = app.placement;
    related.node.removeEventListener("wheel", app.scrollRecommendations);
    clearWatch(watch);
    [comments, related].forEach(app.restorePosition);
    panel.remove();
    recommendations.remove();
    app.resizeObserver.disconnect();
    app.placement = null;
  };
}
