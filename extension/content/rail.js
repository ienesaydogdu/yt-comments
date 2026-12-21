"use strict";

{
  const app = globalThis["yt-comments"];
  const attributes = ["data-yt-comments-card", "data-yt-comments-track", "data-yt-comments-track-root"];
  const cardSelector = [
    "ytd-compact-video-renderer", "ytd-compact-radio-renderer", "ytd-compact-playlist-renderer",
    "ytd-video-renderer", "ytd-rich-item-renderer", "yt-lockup-view-model"
  ].join(", ");

  function clearAttributes(node) {
    attributes.forEach((name) => node.removeAttribute(name));
  }

  app.clearRail = function clearRail() {
    if (!app.placement) return;
    const related = app.placement.related.node;
    clearAttributes(related);
    related.querySelectorAll(attributes.map((name) => `[${name}]`).join(", "))
      .forEach(clearAttributes);
  };

  function findTrack(cards, related) {
    let track = cards[0].parentElement;
    while (track !== related && !cards.every((card) => track.contains(card))) {
      track = track.parentElement;
    }
    return track;
  }

  function markCard(card, track) {
    card.setAttribute("data-yt-comments-card", "");
    for (let parent = card.parentElement; parent !== track; parent = parent.parentElement) {
      parent.setAttribute("data-yt-comments-track", "");
    }
  }

  app.recommendationCards = function recommendationCards(related) {
    return [...related.querySelectorAll(cardSelector)]
      .filter((node) => !node.parentElement.closest(cardSelector));
  };

  app.decorateRail = function decorateRail() {
    const related = app.placement.related.node;
    app.clearRail();
    const cards = app.recommendationCards(related);
    if (!cards.length) return;
    const track = findTrack(cards, related);
    track.setAttribute("data-yt-comments-track-root", "");
    cards.forEach((card) => markCard(card, track));
  };

  function wheelDistance(event, related) {
    const unit = event.deltaMode === 1 ? 32 : event.deltaMode === 2 ? related.clientWidth : 1;
    const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
    return delta * unit;
  }

  app.scrollRecommendations = function scrollRecommendations(event) {
    if (!app.placement || app.recommendationLayout !== "horizontal") return;
    if (event.ctrlKey || event.defaultPrevented) return;
    if (event.target.closest("yt-chip-cloud-renderer")) return;
    event.preventDefault();
    const related = app.placement.related.node;
    related.scrollLeft += wheelDistance(event, related);
  };
}
