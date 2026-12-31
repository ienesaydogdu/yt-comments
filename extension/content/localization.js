"use strict";

{
  const app = globalThis["yt-comments"], locale = globalThis["yt-comments-i18n"];
  app.t = locale.t;

  app.localElement = function localElement(tag, attributes = {}, key, text = "") {
    const node = app.element(tag, attributes, text);
    if (key) node.setAttribute("data-yt-comments-i18n", key);
    locale.translate(node);
    return node;
  };

  app.translatePanels = function translatePanels() {
    const placement = app.placement, drawer = app.leftDrawer;
    const nodes = [placement?.panel, placement?.recommendations, drawer?.panel, drawer?.edge];
    nodes.filter(Boolean).forEach(locale.translate);
  };

  app.setLanguage = function setLanguage(value) {
    locale.setLanguage(value);
    app.translatePanels();
    if (!app.leftDrawer) return;
    app.syncLeftList(app.leftDrawer);
    app.updateLeftStatus(app.leftDrawer);
  };
}
