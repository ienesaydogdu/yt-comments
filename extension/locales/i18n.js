"use strict";

{
  const messages = globalThis["yt-comments-locales"];
  const browser = browserLanguage();
  let preference = "auto";
  let language;

  function browserLanguage() {
    try {
      return globalThis.chrome?.i18n?.getUILanguage?.() || navigator.language || "en";
    } catch {
      return navigator.language || "en";
    }
  }

  function setLanguage(value) {
    preference = value === "tr" || value === "en" ? value : "auto";
    language = preference === "auto" ? (/^tr(?:[-_]|$)/i.test(browser) ? "tr" : "en") : preference;
  }

  function t(key) {
    return messages[language][key] ?? messages.en[key] ?? key;
  }

  function translateAttribute(root, attribute, target) {
    for (const node of [root, ...root.querySelectorAll(`[${attribute}]`)]) {
      const key = node.getAttribute?.(attribute);
      if (!key) continue;
      const value = t(key);
      if (target && node.getAttribute(target) !== value) node.setAttribute(target, value);
      else if (!target && node.textContent !== value) node.textContent = value;
    }
  }

  function translate(root) {
    translateAttribute(root, "data-yt-comments-i18n", null);
    translateAttribute(root, "data-yt-comments-label", "aria-label");
    translateAttribute(root, "data-yt-comments-title", "title");
  }

  function bind(node, key) {
    node.setAttribute("data-yt-comments-i18n", key);
    translate(node);
  }

  setLanguage("auto");
  globalThis["yt-comments-i18n"] = {
    t, setLanguage, translate, bind,
    get language() { return language; }, get preference() { return preference; }
  };
}
