"use strict";

{
  const app = globalThis["yt-comments"];

  function navigateStart() {
    app.navigating = true;
    app.observer.disconnect();
    app.restore();
    app.observe();
  }

  function navigateFinish() {
    app.navigating = false;
    app.schedule();
  }

  function updateSettings(changes, area) {
    if (area !== "local") return;
    if (changes.enabled) app.enabled = changes.enabled.newValue !== false;
    if (changes.leftRecommendations) app.leftRecommendations = changes.leftRecommendations.newValue === true;
    if (changes.recommendationLayout) {
      app.recommendationLayout = changes.recommendationLayout.newValue === "horizontal"
        ? "horizontal" : "vertical";
    }
    app.schedule();
  }

  function respondStatus(message, _sender, respond) {
    if (message?.type !== "yt-comments:status") return;
    respond({
      active: Boolean(app.placement), enabled: app.enabled,
      leftRecommendations: app.leftRecommendations,
      recommendationLayout: app.recommendationLayout, watchPage: location.pathname === "/watch"
    });
  }

  function loadSettings(settings) {
    app.enabled = settings.enabled !== false;
    app.leftRecommendations = settings.leftRecommendations === true;
    app.recommendationLayout = settings.recommendationLayout === "horizontal" ? "horizontal" : "vertical";
  }

  function finishStartup() {
    app.ready = true;
    app.schedule();
  }

  function listenToPage() {
    document.addEventListener("yt-navigate-start", navigateStart);
    document.addEventListener("yt-navigate-finish", navigateFinish);
    document.addEventListener("yt-page-data-updated", app.schedule);
    document.addEventListener("fullscreenchange", app.schedule);
    window.addEventListener("popstate", app.schedule);
    window.addEventListener("resize", app.schedule, { passive: true });
    app.wideScreen.addEventListener("change", app.schedule);
  }

  app.start = function start() {
    listenToPage();
    app.listenToLeftDrawer();
    chrome.storage.onChanged.addListener(updateSettings);
    chrome.runtime.onMessage.addListener(respondStatus);
    app.observe();
    chrome.storage.local.get({ enabled: true, recommendationLayout: "vertical", leftRecommendations: false })
      .then(loadSettings).catch(() => {}).finally(finishStartup);
  };
}
