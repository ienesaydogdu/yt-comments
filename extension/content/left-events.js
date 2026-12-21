"use strict";

{
  const app = globalThis["yt-comments"];
  const scrollKeys = new Set(["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " "]);

  app.cancelLeftDwell = function cancelLeftDwell() {
    const drawer = app.leftDrawer;
    if (!drawer || drawer.timer === null) return;
    window.clearTimeout(drawer.timer);
    drawer.timer = null;
  };

  function closeOnMove(event) {
    const { panel, edge } = app.leftDrawer;
    const bounds = panel.getBoundingClientRect();
    const inside = event.clientX >= 0 && event.clientX <= bounds.width
      && event.clientY >= bounds.top && event.clientY <= bounds.bottom;
    if (inside || panel.contains(event.target) || edge.contains(event.target) || panel.contains(document.activeElement)) return;
    app.closeLeftDrawer();
  }

  function mouseMoved(event) {
    if (app.leftDrawer?.open) return closeOnMove(event);
    if (!app.leftDrawerAvailable() || event.clientX < 0 || event.clientX > 12) {
      app.cancelLeftDwell();
      return;
    }
    const drawer = app.leftDrawer;
    if (drawer.timer !== null) return;
    drawer.timer = window.setTimeout(() => {
      drawer.timer = null;
      if (app.leftDrawer === drawer) app.openLeftDrawer();
    }, 300);
  }

  function outsideClicked(event) {
    const drawer = app.leftDrawer;
    if (!drawer?.open || drawer.panel.contains(event.target) || drawer.edge.contains(event.target)) return;
    app.closeLeftDrawer();
  }

  function keyPressed(event) {
    const drawer = app.leftDrawer;
    if (!drawer?.open) return;
    const inside = drawer.panel.contains(event.target);
    if (event.key === "Escape") {
      app.closeLeftDrawer(inside);
      if (inside) { event.preventDefault(); event.stopPropagation(); }
    } else if (inside && scrollKeys.has(event.key)) event.stopPropagation();
  }

  function visibilityChanged() {
    app.cancelLeftDwell();
    const drawer = app.leftDrawer;
    if (!drawer) return;
    if (document.hidden) app.stopLeftMetadata(drawer);
    else app.queueLeftMetadata(drawer);
  }

  app.listenToLeftDrawer = function listenToLeftDrawer() {
    document.addEventListener("mousemove", mouseMoved, { passive: true });
    document.addEventListener("mouseleave", app.cancelLeftDwell);
    document.addEventListener("visibilitychange", visibilityChanged);
    document.addEventListener("pointerdown", outsideClicked);
    document.addEventListener("keydown", keyPressed);
    window.addEventListener("blur", app.cancelLeftDwell);
  };
}
