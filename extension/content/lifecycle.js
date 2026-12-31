"use strict";

{
  const app = globalThis["yt-comments"];
  const listeners = new AbortController(), chromeListeners = [];

  function contextAvailable() {
    try { return Boolean(chrome.runtime?.id); } catch { return false; }
  }

  function removeChromeListeners() {
    for (const [event, listener] of chromeListeners) {
      try { event.removeListener(listener); } catch { /* The old extension context may already be gone. */ }
    }
    chromeListeners.length = 0;
  }

  app.stop = function stop() {
    if (app.stopped) return;
    app.stopped = true;
    app.ready = false;
    window.clearTimeout(app.timer);
    app.timer = null;
    listeners.abort();
    removeChromeListeners();
    app.observer?.disconnect();
    app.resizeObserver?.disconnect();
    app.destroyLeftDrawer?.();
    app.restore?.();
  };

  app.ensureContext = function ensureContext() {
    if (app.stopped) return false;
    if (contextAvailable()) return true;
    app.stop();
    return false;
  };

  function guard(listener) {
    return (...args) => {
      if (app.ensureContext()) return listener(...args);
    };
  }

  app.listen = function listen(target, type, listener, options = {}) {
    target.addEventListener(type, guard(listener), { ...options, signal: listeners.signal });
  };

  app.listenChrome = function listenChrome(event, listener) {
    const guarded = guard(listener);
    event.addListener(guarded);
    chromeListeners.push([event, guarded]);
  };
}
