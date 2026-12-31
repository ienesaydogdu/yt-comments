const fs = require("node:fs");
const path = require("node:path");
const { JSDOM } = require("jsdom");
const { createChrome } = require("./chrome.cjs");
const { root } = require("./extension.cjs");

function forwardMessage(content, message) {
  return new Promise((resolve) => content.state.messages[0](message, {}, resolve));
}

function configurePopup(w, state, content) {
  w.chrome = createChrome(state);
  w.chrome.tabs = {
    query: async () => [{ id: 1 }],
    sendMessage: async (_id, message) => content
      ? forwardMessage(content, message) : { active: true, watchPage: true }
  };
}

function createSession(w, state) {
  return {
    w, state, stored: state.settings, q: (selector) => w.document.querySelector(selector),
    flush: () => new Promise((resolve) => setImmediate(resolve)),
    fail: () => { state.failWrites = true; }
  };
}

function loadPopup(window) {
  for (const script of window.document.querySelectorAll("script[src]")) {
    window.eval(fs.readFileSync(path.join(root, script.getAttribute("src")), "utf8"));
  }
}

async function setupPopup(t, settings = {}, content = null, uiLanguage = "tr-TR", configure = () => {}) {
  const dom = new JSDOM(fs.readFileSync(path.join(root, "popup.html"), "utf8"), { runScripts: "outside-only" });
  t.after(() => dom.window.close());
  const state = content?.state ?? {
    settings: { enabled: true, leftRecommendations: false, ...settings }, uiLanguage, changes: [], messages: []
  };
  configurePopup(dom.window, state, content);
  configure(dom.window, state);
  const session = createSession(dom.window, state);
  loadPopup(dom.window);
  await session.flush();
  return session;
}

module.exports = { setupPopup };
