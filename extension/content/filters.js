"use strict";

{
  const app = globalThis["yt-comments"];

  app.restoreFilters = function restoreFilters() {
    if (!app.placement?.filters) return;
    app.restorePosition(app.placement.filters);
    app.placement.filters = null;
  };

  function replaceFilters(filters) {
    const previous = app.placement.filters;
    previous?.node.remove();
    previous?.marker.remove();
    app.placement.filters = app.savePosition(filters);
    app.placement.header.append(filters);
  }

  app.placeFilters = function placeFilters() {
    const current = app.placement.filters;
    if (current && (!current.node.isConnected || !current.marker.isConnected)) app.restoreFilters();
    const filters = app.placement.related.node.querySelector(
      "yt-related-chip-cloud-renderer, yt-chip-cloud-renderer"
    );
    if (filters) replaceFilters(filters);
  };
}
