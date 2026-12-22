"use strict";

{
  const app = globalThis["yt-comments"];

  app.applyLayout = function applyLayout() {
    if (app.placement) app.updateLeftDrawer();
  };

  function createPlacement(watch, comments, related) {
    const positions = { comments: app.savePosition(comments), related: app.savePosition(related) };
    return { watch, ...positions, ...app.createPanels(comments, related) };
  }

  app.mount = function mount(watch, comments, related, secondary) {
    const placement = createPlacement(watch, comments, related);
    placement.comments.marker.after(placement.recommendations);
    secondary.prepend(placement.panel);
    watch.setAttribute("data-yt-comments", "active");
    app.placement = placement;
    app.observeSize(watch);
    app.applyLayout();
    app.updateHeight();
  };

  app.restore = function restore() {
    if (!app.placement) return;
    app.destroyLeftDrawer();
    const { watch, comments, related, panel, recommendations } = app.placement;
    watch.removeAttribute("data-yt-comments");
    [comments, related].forEach(app.restorePosition);
    panel.remove();
    recommendations.remove();
    app.resizeObserver.disconnect();
    app.placement = null;
  };
}
