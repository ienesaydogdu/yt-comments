const fs = require("node:fs");
const path = require("node:path");
const { JSDOM } = require("jsdom");
const { loadExtension } = require("./extension.cjs");
const { configureEnvironment, setWide, setColumns } = require("./environment.cjs");
const { createChrome, readStatus } = require("./chrome.cjs");
const markup = fs.readFileSync(path.join(__dirname, "../fixtures/watch.html"), "utf8");

function closeWindow(window) {
  const app = window["yt-comments"];
  app?.observer.disconnect();
  app?.resizeObserver.disconnect();
  app?.destroyLeftDrawer();
  if (app?.timer !== null) window.clearTimeout(app?.timer);
  window.close();
}

function createWindow(t, options) {
  const dom = new JSDOM(options.html ?? markup, {
    url: options.url ?? "https://www.youtube.com/watch?v=first",
    runScripts: "outside-only", pretendToBeVisual: true
  });
  t.after(() => closeWindow(dom.window));
  return dom.window;
}

function createState(options) {
  return {
    settings: { enabled: options.enabled ?? true, recommendationLayout: options.recommendationLayout ?? "vertical",
      leftRecommendations: options.leftRecommendations ?? false },
    wide: true, columns: true, changes: [], messages: [], storageFails: options.storageFails ?? false
  };
}

async function setSetting(session, values) {
  await session.w.chrome.storage.local.set(values);
  await session.flush();
}

function attachPreferences(session) {
  session.setEnabled = (value) => setSetting(session, { enabled: value });
  session.setLayout = (value) => setSetting(session, { recommendationLayout: value });
  session.setLeftRecommendations = (value) => setSetting(session, { leftRecommendations: value });
  session.setWide = (value) => setWide(session, value);
  session.setColumns = (value) => setColumns(session, value);
}

function captureNative(session) {
  session.comments = session.q("#comments");
  session.related = session.q("#related");
  session.commentsParent = session.comments?.parentNode;
  session.relatedParent = session.related?.parentNode;
}

function createSession(w, state) {
  const session = {
    w, state, q: (selector) => w.document.querySelector(selector),
    flush: () => new Promise((resolve) => setTimeout(resolve, 160)),
    fire: (name) => w.document.dispatchEvent(new w.Event(name)),
    status: () => readStatus(state)
  };
  captureNative(session);
  attachPreferences(session);
  return session;
}

async function setup(t, options = {}) {
  const w = createWindow(t, options);
  const state = createState(options);
  configureEnvironment(w, state);
  w.chrome = createChrome(state);
  const session = createSession(w, state);
  loadExtension(w);
  await session.flush();
  return session;
}

module.exports = { setup, markup };
