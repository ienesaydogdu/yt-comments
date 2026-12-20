"use strict";

{
  const app = globalThis["yt-comments"];

  app.restoreFilters = function restoreFilters() {
    if (!app.placement?.filters) return;
    app.restorePosition(app.placement.filters);
    app.placement.filters = null;
  };

  app.placeFilters = function placeFilters() {
    const current = app.placement.filters;
    if (current && (!current.node.isConnected || !current.marker.isConnected)) app.restoreFilters();
    if (app.placement.filters) return;
    const filters = app.placement.related.node.querySelector(
      "yt-related-chip-cloud-renderer, yt-chip-cloud-renderer"
    );
    if (!filters) return;
    app.placement.filters = app.savePosition(filters);
    app.placement.header.append(filters);
  };
}
