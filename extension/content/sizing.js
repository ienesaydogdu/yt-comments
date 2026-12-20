"use strict";

{
  const app = globalThis["yt-comments"];

  function updatePanelHeight() {
    const { panel } = app.placement;
    const top = Math.max(72, panel.getBoundingClientRect().top);
    const height = Math.max(240, window.innerHeight - top - 16);
    panel.style.setProperty("--yt-comments-height", `${Math.round(height)}px`);
  }

  function updatePlayerHeight(workspaceHeight) {
    const { watch } = app.placement;
    if (app.recommendationLayout !== "horizontal") {
      watch.style.removeProperty("--yt-comments-player-height");
      return;
    }
    const belowHeight = watch.querySelector("#below")?.getBoundingClientRect().height || 0;
    const playerHeight = Math.max(160, workspaceHeight - belowHeight - 8);
    watch.style.setProperty("--yt-comments-player-height", `${Math.floor(playerHeight)}px`);
  }

  function updateCardWidth() {
    if (app.recommendationLayout !== "horizontal") return;
    const related = app.placement.related.node;
    const width = related.clientWidth || related.getBoundingClientRect().width;
    if (!width) return;
    const cardWidth = Math.max(1, Math.floor((width - 3 * 12) / 4));
    related.style.setProperty("--yt-comments-card-width", `${cardWidth}px`);
  }

  app.updateHeight = function updateHeight() {
    if (!app.placement) return;
    updateCardWidth();
    updatePanelHeight();
    const { watch } = app.placement;
    const primary = watch.querySelector("#primary-inner");
    const top = Math.max(56, primary.getBoundingClientRect().top);
    const height = Math.max(240, Math.round(window.innerHeight - top - 16));
    watch.style.setProperty("--yt-comments-workspace-height", `${height}px`);
    updatePlayerHeight(height);
  };

  app.observeSize = function observeSize(watch) {
    for (const selector of ["#player", "#below"]) {
      const node = watch.querySelector(selector);
      if (node) app.resizeObserver.observe(node);
    }
  };
}
