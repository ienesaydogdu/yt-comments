"use strict";

{
  const app = globalThis["yt-comments"];
  app.leftDrawer = null;

  function createHeader(panel) {
    const header = app.element("div", { class: "yt-comments-left-header" });
    const title = app.localElement("h2", { id: "yt-comments-left-title" }, "recommendationsLabel");
    const close = app.localElement("button", { type: "button", "data-yt-comments-label": "closeRecommendations" }, null, "×");
    close.addEventListener("click", () => app.closeLeftDrawer(true));
    header.append(title, close);
    panel.append(header);
  }

  function createContent(panel) {
    const scroll = app.localElement("div", {
      class: "yt-comments-left-scroll", role: "region", tabindex: "0", "data-yt-comments-label": "recommendationsRegion"
    });
    const list = app.element("ul", { class: "yt-comments-left-list" });
    const empty = app.localElement("p", { class: "yt-comments-left-empty" }, "emptyRecommendations");
    scroll.append(empty, list);
    panel.append(scroll);
    return { scroll, list, empty };
  }

  function createDrawer() {
    const panel = app.element("aside", {
      id: "yt-comments-left-panel", "aria-labelledby": "yt-comments-left-title", "aria-hidden": "true", inert: ""
    });
    const edge = app.localElement("button", {
      id: "yt-comments-left-edge", type: "button", "data-yt-comments-label": "openRecommendations",
      "aria-controls": "yt-comments-left-panel", "aria-expanded": "false", "data-yt-comments-title": "recommendationsLabel"
    }, null, "›");
    createHeader(panel);
    const content = createContent(panel);
    edge.addEventListener("click", (event) => app.openLeftDrawer(event.detail === 0));
    panel.addEventListener("mouseleave", () => { if (!panel.contains(document.activeElement)) app.closeLeftDrawer(); });
    document.body.append(edge, panel);
    return { panel, edge, ...content, open: false, timer: null, items: new Map() };
  }

  function mountDrawer() {
    const drawer = createDrawer();
    drawer.watch = app.placement.watch;
    drawer.route = location.pathname + location.search;
    drawer.observer = new MutationObserver(app.schedule);
    drawer.observer.observe(app.placement.related.node, {
      childList: true, subtree: true, characterData: true, attributes: true,
      attributeFilter: ["href", "src", "srcset", "title", "aria-label", "data-src", "data-thumb", "class"]
    });
    app.leftDrawer = drawer;
    app.initLeftMetadata(drawer);
  }

  app.leftDrawerAvailable = function leftDrawerAvailable() {
    if (!app.ensureContext()) return false;
    const drawer = app.leftDrawer;
    return drawer && app.placement && app.enabled && app.leftRecommendations && !app.navigating
      && !document.hidden && app.wideScreen.matches && !document.fullscreenElement
      && !drawer.watch.matches("[hidden], [theater], [fullscreen]")
      && drawer.route === location.pathname + location.search;
  };

  app.openLeftDrawer = function openLeftDrawer(keyboard = false) {
    app.cancelLeftDwell();
    if (!app.leftDrawerAvailable()) return;
    const drawer = app.leftDrawer;
    if (!drawer.open) drawer.previousFocus = document.activeElement;
    app.syncLeftList(drawer);
    drawer.open = true;
    drawer.panel.removeAttribute("inert");
    drawer.panel.setAttribute("aria-hidden", "false");
    drawer.panel.setAttribute("data-yt-comments-open", "");
    drawer.edge.setAttribute("aria-expanded", "true");
    if (keyboard) drawer.scroll.focus({ preventScroll: true });
    app.prepareLeftRecommendations(drawer);
  };

  function restoreFocus(drawer, keyboard) {
    if (!drawer.panel.contains(document.activeElement)) return;
    if (keyboard) drawer.edge.focus({ preventScroll: true });
    else if (drawer.previousFocus?.isConnected) drawer.previousFocus.focus({ preventScroll: true });
    else document.activeElement?.blur();
  }

  app.closeLeftDrawer = function closeLeftDrawer(keyboard = false) {
    app.cancelLeftDwell();
    const drawer = app.leftDrawer;
    if (!drawer) return;
    app.stopLeftMetadata(drawer);
    restoreFocus(drawer, keyboard);
    drawer.open = false;
    drawer.panel.setAttribute("inert", "");
    drawer.panel.setAttribute("aria-hidden", "true");
    drawer.panel.removeAttribute("data-yt-comments-open");
    drawer.edge.setAttribute("aria-expanded", "false");
  };

  app.destroyLeftDrawer = function destroyLeftDrawer() {
    const drawer = app.leftDrawer;
    if (!drawer) return;
    app.closeLeftDrawer();
    drawer.observer.disconnect();
    drawer.panel.remove();
    drawer.edge.remove();
    app.leftDrawer = null;
  };

  app.updateLeftDrawer = function updateLeftDrawer() {
    if (!app.leftRecommendations || !app.placement) return app.destroyLeftDrawer();
    const drawer = app.leftDrawer;
    if (drawer && (!drawer.panel.isConnected || !drawer.edge.isConnected)) app.destroyLeftDrawer();
    if (!app.leftDrawer) mountDrawer();
    if (app.leftDrawer.open) app.syncLeftList(app.leftDrawer);
  };
}
