"use strict";

{
  const app = globalThis["yt-comments"];
  let sequence = 0;

  function stamp(drawer) {
    const source = app.placement.related.node, cards = app.recommendationCards(source);
    return { count: cards.length, first: cards[0], last: cards.at(-1), next: source.querySelector("ytd-continuation-item-renderer"),
      firstUrl: cards[0]?.querySelector("a[href]")?.getAttribute("href"), lastUrl: cards.at(-1)?.querySelector("a[href]")?.getAttribute("href") };
  }

  function changed(before, after) {
    return !before || Object.keys(after).some((key) => before[key] !== after[key]);
  }

  function send(drawer, action) {
    const state = drawer.continuation;
    state.before = stamp(drawer);
    state.id = String(++sequence);
    state.action = action;
    state.pending = true;
    state.failed = false;
    state.timeout = window.setTimeout(() => received(drawer, { state: "error" }), 18000);
    document.dispatchEvent(new CustomEvent("yt-comments:native-request", {
      detail: JSON.stringify({ id: state.id, route: drawer.route, action })
    }));
  }

  function received(drawer, response) {
    const state = drawer.continuation;
    window.clearTimeout(state.timeout);
    state.pending = false;
    state.id = null;
    const advanced = changed(state.before, stamp(drawer));
    state.exhausted = response.state === "end";
    state.failed = ["error", "unavailable", "stale"].includes(response.state)
      || (state.action === "continue" && ["updated", "hydrated"].includes(response.state) && !advanced);
    state.before = stamp(drawer);
    app.schedule();
    app.queueLeftMetadata(drawer);
  }

  function responseReceived(event) {
    const drawer = app.leftDrawer;
    if (!drawer || !drawer.continuation.pending || typeof event.detail !== "string" || event.detail.length > 2000) return;
    let response;
    try { response = JSON.parse(event.detail); } catch { return; }
    if (!response || response.id !== drawer.continuation.id || response.route !== drawer.route) return;
    if (drawer.route !== location.pathname + location.search) return;
    if (!["hydrated", "updated", "end", "error", "unavailable", "stale"].includes(response.state)) return;
    received(drawer, response);
  }

  function refresh(drawer) {
    const state = drawer.continuation, current = stamp(drawer);
    if (!state.pending && changed(state.before, current)) {
      state.exhausted = state.failed = false;
      state.before = current;
    }
  }

  app.loadMoreRecommendations = function loadMoreRecommendations(drawer) {
    refresh(drawer);
    const state = drawer.continuation;
    if (state.pending || state.exhausted || state.failed || !app.leftDrawerAvailable()) return;
    send(drawer, "continue");
  };

  app.checkLeftContinuation = function checkLeftContinuation(drawer) {
    refresh(drawer);
    const scroll = drawer.scroll;
    if (drawer.open && scroll.clientHeight > 0 && scroll.scrollHeight - scroll.clientHeight - scroll.scrollTop <= 200) {
      app.loadMoreRecommendations(drawer);
    }
  };

  app.prepareLeftRecommendations = function prepareLeftRecommendations(drawer) {
    if (!drawer.continuation.pending) send(drawer, "hydrate");
    app.queueLeftMetadata(drawer);
  };

  app.retryLeftContinuation = function retryLeftContinuation(drawer) {
    drawer.continuation.failed = false;
    if (!drawer.continuation.pending) app.loadMoreRecommendations(drawer);
  };

  app.stopLeftContinuation = function stopLeftContinuation(drawer) {
    window.clearTimeout(drawer.continuation.timeout);
    drawer.continuation.pending = false;
    drawer.continuation.id = null;
  };

  app.initLeftContinuation = function initLeftContinuation(drawer) {
    drawer.continuation = { pending: false, failed: false, exhausted: false, id: null, before: null };
    drawer.source = app.placement.related.node;
    drawer.originalScrolled = () => {
      const node = drawer.source;
      if (app.recommendationLayout === "horizontal" && node.clientWidth > 0 && node.scrollWidth - node.clientWidth - node.scrollLeft <= 200) {
        app.loadMoreRecommendations(drawer);
      }
    };
    drawer.source.addEventListener("scroll", drawer.originalScrolled, { passive: true });
  };

  document.addEventListener("yt-comments:native-response", responseReceived);
}
