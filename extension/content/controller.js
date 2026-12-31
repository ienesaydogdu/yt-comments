"use strict";

{
  const app = globalThis["yt-comments"];

  app.schedule = function schedule() {
    if (!app.ensureContext() || app.timer !== null) return;
    app.timer = window.setTimeout(() => {
      app.timer = null;
      if (app.ensureContext()) reconcile();
    }, 100);
  };

  app.observe = function observe() {
    if (app.ensureContext()) app.observer.observe(document.documentElement, app.observerOptions);
  };

  function eligible(watch) {
    return app.ready && app.enabled && !app.navigating && app.wideScreen.matches
      && location.pathname === "/watch" && new URLSearchParams(location.search).has("v")
      && watch && !watch.hidden && !watch.hasAttribute("theater")
      && !watch.hasAttribute("fullscreen") && !document.fullscreenElement;
  }

  function placementBroken(watch) {
    const p = app.placement;
    return p.watch !== watch || !p.panel.isConnected
      || p.comments.node.parentNode !== p.scroll || p.related.node.parentNode !== p.recommendations
      || watch?.querySelector("#primary-inner ytd-comments#comments")
      || watch?.querySelector("#secondary-inner #related")
      || !p.comments.marker.isConnected || !p.related.marker.isConnected;
  }

  function hasTwoColumns(primary, secondary) {
    if (!secondary || !primary) return false;
    const side = secondary.getBoundingClientRect();
    return side.width >= 250 && side.left >= primary.getBoundingClientRect().right - 10;
  }

  function mountNative(watch, primary, secondary) {
    const comments = primary.querySelector("ytd-comments#comments");
    const related = secondary.querySelector("#related");
    if (!comments || !related || comments.contains(related) || related.contains(comments)) return;
    app.mount(watch, comments, related, secondary);
  }

  function arrange(watch) {
    const primary = watch.querySelector("#primary-inner");
    const secondary = watch.querySelector("#secondary-inner");
    if (!hasTwoColumns(primary, secondary)) return app.restore();
    if (!app.placement) return mountNative(watch, primary, secondary);
    app.applyLayout();
    app.updateHeight();
  }

  function updateRoute(watch) {
    const route = location.pathname + location.search;
    const changed = route !== app.currentRoute;
    app.currentRoute = route;
    if (app.placement && (changed || !eligible(watch) || placementBroken(watch))) app.restore();
  }

  function reconcile() {
    app.observer.disconnect();
    try {
      const watch = document.querySelector("ytd-watch-flexy:not([hidden])");
      updateRoute(watch);
      if (eligible(watch)) arrange(watch);
    } finally {
      app.observe();
    }
  }

  app.observer = new MutationObserver(app.schedule);
  app.resizeObserver = new ResizeObserver(app.schedule);
}
