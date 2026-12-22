"use strict";

{
  const app = globalThis["yt-comments"];
  const cardSelector = [
    "ytd-compact-video-renderer", "ytd-compact-radio-renderer", "ytd-compact-playlist-renderer",
    "ytd-video-renderer", "ytd-rich-item-renderer", "yt-lockup-view-model"
  ].join(", ");

  app.recommendationCards = function recommendationCards(related) {
    return [...related.querySelectorAll(cardSelector)]
      .filter((node) => !node.parentElement.closest(cardSelector));
  };
}
