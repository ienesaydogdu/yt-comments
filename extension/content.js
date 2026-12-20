(() => {
  "use strict";

  // Keep the native elements, including their event handlers and loaded replies.
  let enabled = true;
  let recommendationLayout = "vertical";
  let ready = false;
  let navigating = false;
  let placement = null;
  let timer = null;
  const wideScreen = window.matchMedia("(min-width: 1100px)");
  const routeKey = () => location.pathname + location.search;
  let currentRoute = routeKey();

  function schedule() {
    if (timer !== null) return;
    timer = window.setTimeout(() => {
      timer = null;
      reconcile();
    }, 100);
  }

  const observer = new MutationObserver(schedule);
  const observerOptions = {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ["theater", "fullscreen", "hidden", "is-two-columns_", "is-two-columns"]
  };
  const observe = () => observer.observe(document.documentElement, observerOptions);
  const resizeObserver = new ResizeObserver(schedule);
  const cardSelector = "ytd-compact-video-renderer, ytd-compact-radio-renderer, ytd-compact-playlist-renderer, ytd-video-renderer, ytd-rich-item-renderer, yt-lockup-view-model";

  function clearRail() {
    if (!placement) return;
    placement.related.node.removeAttribute("data-yc-track-root");
    placement.related.node.querySelectorAll("[data-yc-card], [data-yc-track], [data-yc-track-root]")
      .forEach((node) => {
        node.removeAttribute("data-yc-card");
        node.removeAttribute("data-yc-track");
        node.removeAttribute("data-yc-track-root");
      });
  }

  function restoreFilters() {
    if (!placement?.filters) return;
    restorePosition(placement.filters);
    placement.filters = null;
  }

  function placeFilters() {
    const current = placement.filters;
    if (current && (!current.node.isConnected || !current.marker.isConnected)) restoreFilters();
    if (placement.filters) return;
    const filters = placement.related.node.querySelector("yt-related-chip-cloud-renderer, yt-chip-cloud-renderer");
    if (!filters) return;
    placement.filters = savePosition(filters);
    placement.header.append(filters);
  }

  function decorateRail() {
    const related = placement.related.node;
    clearRail();
    const cards = [...related.querySelectorAll(cardSelector)]
      .filter((node) => !node.parentElement.closest(cardSelector));
    if (!cards.length) return;
    let track = cards[0].parentElement;
    while (track !== related && !cards.every((card) => track.contains(card))) track = track.parentElement;
    track.setAttribute("data-yc-track-root", "");
    for (const card of cards) {
      card.setAttribute("data-yc-card", "");
      for (let parent = card.parentElement; parent !== track; parent = parent.parentElement) {
        parent.setAttribute("data-yc-track", "");
      }
    }
  }

  function applyRecommendationLayout() {
    if (!placement) return;
    const horizontal = recommendationLayout === "horizontal";
    const wasHorizontal = placement.watch.getAttribute("data-yc-layout") === "horizontal";
    placement.watch.setAttribute("data-yc-layout", recommendationLayout);
    if (horizontal) {
      document.documentElement.setAttribute("data-yc-page-fixed", "");
      if (!wasHorizontal) window.scrollTo({ top: 0, left: 0, behavior: "instant" });
      placement.related.node.tabIndex = 0;
      placement.related.node.setAttribute("role", "region");
      placement.related.node.setAttribute("aria-label", "Önerilen videolar — yatay kaydırılabilir alan");
      placeFilters();
      decorateRail();
    } else {
      document.documentElement.removeAttribute("data-yc-page-fixed");
      clearRail();
      restoreFilters();
      restoreRelatedAttributes();
    }
  }

  function restoreRelatedAttributes() {
    for (const [name, value] of Object.entries(placement.relatedAttributes)) {
      if (value === null) placement.related.node.removeAttribute(name);
      else placement.related.node.setAttribute(name, value);
    }
  }

  function scrollRecommendations(event) {
    if (!placement || recommendationLayout !== "horizontal" || event.ctrlKey || event.defaultPrevented) return;
    const related = placement.related.node;
    // Keep native nested controls (e.g. filter chips) in charge of their own wheel events.
    if (event.target.closest("yt-chip-cloud-renderer")) return;
    event.preventDefault();
    const unit = event.deltaMode === 1 ? 32 : event.deltaMode === 2 ? related.clientWidth : 1;
    const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
    related.scrollLeft += delta * unit;
  }

  function savePosition(node) {
    const marker = document.createComment("yan-yana: original position");
    node.before(marker);
    return { node, marker, parent: node.parentNode };
  }

  function restorePosition(saved) {
    const replacement = saved.parent.querySelector(saved.node.id
      ? `${saved.node.localName}#${saved.node.id}` : saved.node.localName);
    if (replacement && replacement !== saved.node) {
      saved.node.remove();
      saved.marker.remove();
      return;
    }
    if (saved.marker.parentNode) {
      saved.marker.replaceWith(saved.node);
    } else if (saved.parent.isConnected && saved.node.isConnected) {
      // YouTube can replace the original subtree during navigation.
      saved.parent.append(saved.node);
    }
  }

  function restore() {
    if (!placement) return;
    clearRail();
    restoreFilters();
    restoreRelatedAttributes();
    placement.related.node.removeEventListener("wheel", scrollRecommendations);
    placement.watch.removeAttribute("data-yc-layout");
    placement.watch.style.removeProperty("--yc-workspace-height");
    placement.watch.style.removeProperty("--yc-player-height");
    document.documentElement.removeAttribute("data-yc-page-fixed");
    restorePosition(placement.comments);
    restorePosition(placement.related);
    placement.panel.remove();
    placement.recommendations.remove();
    placement.watch.removeAttribute("data-yan-yana");
    resizeObserver.disconnect();
    placement = null;
  }

  function eligible(watch) {
    return ready && enabled && !navigating && location.pathname === "/watch"
      && new URLSearchParams(location.search).has("v") && wideScreen.matches
      && watch && !watch.hidden && !watch.hasAttribute("theater")
      && !watch.hasAttribute("fullscreen") && !document.fullscreenElement;
  }

  function updateHeight() {
    if (!placement) return;
    const top = Math.max(72, placement.panel.getBoundingClientRect().top);
    const height = Math.max(240, window.innerHeight - top - 16);
    placement.panel.style.setProperty("--yan-yana-height", `${Math.round(height)}px`);
    const primary = placement.watch.querySelector("#primary-inner");
    const workspaceTop = Math.max(56, primary.getBoundingClientRect().top);
    const workspaceHeight = Math.max(240, Math.round(window.innerHeight - workspaceTop - 16));
    placement.watch.style.setProperty("--yc-workspace-height", `${workspaceHeight}px`);
    if (recommendationLayout === "horizontal") {
      const below = placement.watch.querySelector("#below");
      const belowHeight = below?.getBoundingClientRect().height || 0;
      const playerHeight = Math.max(160, workspaceHeight - belowHeight - 8);
      placement.watch.style.setProperty("--yc-player-height", `${Math.floor(playerHeight)}px`);
    } else {
      placement.watch.style.removeProperty("--yc-player-height");
    }
  }

  function mount(watch, comments, related, secondary) {
    const commentsPosition = savePosition(comments);
    const relatedPosition = savePosition(related);
    const panel = document.createElement("section");
    panel.id = "yan-yana-panel";
    panel.setAttribute("aria-label", "YouTube Comments yorum paneli");
    const toolbar = document.createElement("div");
    toolbar.className = "yan-yana-toolbar";
    const close = document.createElement("button");
    close.type = "button";
    close.textContent = "Normal düzene dön";
    close.addEventListener("click", () => {
      enabled = false;
      schedule();
      chrome.storage.local.set({ enabled: false }).catch(() => {});
    });
    toolbar.append(close);
    const scroll = document.createElement("div");
    scroll.className = "yan-yana-scroll";
    scroll.tabIndex = 0;
    scroll.setAttribute("role", "region");
    scroll.setAttribute("aria-label", "Yorumlar — bağımsız kaydırılabilir alan");
    scroll.append(comments);
    panel.append(toolbar, scroll);

    const recommendations = document.createElement("section");
    recommendations.id = "yan-yana-recommendations";
    const heading = document.createElement("h2");
    heading.textContent = "Önerilen videolar";
    const header = document.createElement("div");
    header.className = "yc-recommendations-header";
    header.append(heading);
    recommendations.append(header, related);
    commentsPosition.marker.after(recommendations);
    secondary.prepend(panel);
    watch.setAttribute("data-yan-yana", "active");
    placement = {
      watch, comments: commentsPosition, related: relatedPosition,
      panel, recommendations, header, scroll, filters: null,
      relatedAttributes: Object.fromEntries(["tabindex", "role", "aria-label"].map((name) => [name, related.getAttribute(name)]))
    };
    related.addEventListener("wheel", scrollRecommendations, { passive: false });
    const player = watch.querySelector("#player");
    if (player) resizeObserver.observe(player);
    const below = watch.querySelector("#below");
    if (below) resizeObserver.observe(below);
    applyRecommendationLayout();
    updateHeight();
  }

  function reconcile() {
    // Disconnect while moving nodes so our own edits cannot cause a feedback loop.
    observer.disconnect();
    try {
      const nextRoute = routeKey();
      const routeChanged = nextRoute !== currentRoute;
      currentRoute = nextRoute;
      const watch = document.querySelector("ytd-watch-flexy:not([hidden])");
      if (placement && (routeChanged || !eligible(watch)
        || placement.watch !== watch || !placement.panel.isConnected
        || placement.comments.node.parentNode !== placement.scroll
        || placement.related.node.parentNode !== placement.recommendations
        || watch?.querySelector("#primary-inner ytd-comments#comments")
        || watch?.querySelector("#secondary-inner #related")
        || !placement.comments.marker.isConnected || !placement.related.marker.isConnected)) {
        restore();
      }
      if (!eligible(watch)) return;
      const secondary = watch.querySelector("#secondary-inner");
      const primary = watch.querySelector("#primary-inner");
      // A narrow/single-column YouTube experiment should keep its native layout.
      if (!secondary || !primary || secondary.getBoundingClientRect().width < 250
        || secondary.getBoundingClientRect().left < primary.getBoundingClientRect().right - 10) {
        restore();
        return;
      }
      if (placement) {
        applyRecommendationLayout();
        updateHeight();
        return;
      }
      const comments = primary.querySelector("ytd-comments#comments");
      const related = secondary.querySelector("#related");
      if (!comments || !related || comments.contains(related) || related.contains(comments)) return;
      mount(watch, comments, related, secondary);
    } finally {
      observe();
    }
  }

  document.addEventListener("yt-navigate-start", () => {
    navigating = true;
    observer.disconnect();
    restore();
    observe();
  });
  document.addEventListener("yt-navigate-finish", () => { navigating = false; schedule(); });
  document.addEventListener("yt-page-data-updated", schedule);
  document.addEventListener("fullscreenchange", schedule);
  window.addEventListener("popstate", schedule);
  window.addEventListener("resize", schedule, { passive: true });
  wideScreen.addEventListener("change", schedule);
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === "local") {
      if (changes.enabled) enabled = changes.enabled.newValue !== false;
      if (changes.recommendationLayout) {
        recommendationLayout = changes.recommendationLayout.newValue === "horizontal" ? "horizontal" : "vertical";
      }
      schedule();
    }
  });
  chrome.runtime.onMessage.addListener((message, _sender, respond) => {
    if (message?.type === "YAN_YANA_STATUS") {
      respond({ active: Boolean(placement), enabled, recommendationLayout, watchPage: location.pathname === "/watch" });
    }
  });
  observe();
  chrome.storage.local.get({ enabled: true, recommendationLayout: "vertical" }).then((settings) => {
    enabled = settings.enabled !== false;
    recommendationLayout = settings.recommendationLayout === "horizontal" ? "horizontal" : "vertical";
  }).catch(() => {
    // Layout still works if extension storage is temporarily unavailable.
  }).finally(() => { ready = true; schedule(); });
})();
