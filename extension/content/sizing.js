"use strict";

{
  const app = globalThis["yt-comments"];

  app.updateHeight = function updateHeight() {
    if (!app.placement) return;
    const { panel } = app.placement;
    const top = Math.max(72, panel.getBoundingClientRect().top);
    const height = Math.max(240, window.innerHeight - top - 16);
    panel.style.setProperty("--yt-comments-height", `${Math.round(height)}px`);
  };

  app.observeSize = function observeSize(watch) {
    for (const selector of ["#player", "#below"]) {
      const node = watch.querySelector(selector);
      if (node) app.resizeObserver.observe(node);
    }
  };
}
