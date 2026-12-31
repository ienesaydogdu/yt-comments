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
    if (changes.language) app.setLanguage(changes.language.newValue);
    app.schedule();
  }

  function respondStatus(message, _sender, respond) {
    if (message?.type !== "yt-comments:status") return;
    respond({
      active: Boolean(app.placement), enabled: app.enabled,
      leftRecommendations: app.leftRecommendations,
      watchPage: location.pathname === "/watch"
    });
  }

  function loadSettings(settings) {
    app.enabled = settings.enabled !== false;
    app.leftRecommendations = settings.leftRecommendations === true;
    app.setLanguage(settings.language);
  }

  function finishStartup() {
    if (!app.ensureContext()) return;
    app.ready = true;
    app.schedule();
  }

  function listenToPage() {
    app.listen(document, "yt-navigate-start", navigateStart);
    app.listen(document, "yt-navigate-finish", navigateFinish);
    app.listen(document, "yt-page-data-updated", app.schedule);
    app.listen(document, "fullscreenchange", app.schedule);
    app.listen(window, "popstate", app.schedule);
    app.listen(window, "resize", app.schedule, { passive: true });
    app.listen(app.wideScreen, "change", app.schedule);
  }

  async function readSettings() {
    let settings;
    try {
      settings = await chrome.storage.local.get({ enabled: true, leftRecommendations: false, language: "auto" });
    } catch {
      finishStartup();
      return;
    }
    if (!app.ensureContext()) return;
    loadSettings(settings);
    finishStartup();
  }

  app.start = function start() {
    if (!app.ensureContext()) return;
    listenToPage();
    app.listenToLeftDrawer();
    try {
      app.listenChrome(chrome.storage.onChanged, updateSettings);
      app.listenChrome(chrome.runtime.onMessage, respondStatus);
    } catch (error) {
      if (app.ensureContext()) throw error;
      return;
    }
    app.observe();
    readSettings();
  };
}
