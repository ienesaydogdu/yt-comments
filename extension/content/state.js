"use strict";

globalThis["yt-comments"] = {
  enabled: true,
  recommendationLayout: "vertical",
  leftRecommendations: false,
  ready: false,
  navigating: false,
  placement: null,
  timer: null,
  wideScreen: window.matchMedia("(min-width: 1100px)"),
  currentRoute: location.pathname + location.search,
  observerOptions: {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ["theater", "fullscreen", "hidden", "is-two-columns_", "is-two-columns"]
  }
};
