"use strict";

{
  const app = globalThis["yt-comments"];

  app.element = function element(tag, attributes = {}, text = "") {
    const node = document.createElement(tag);
    for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, value);
    node.textContent = text;
    return node;
  };

  app.savePosition = function savePosition(node) {
    const marker = document.createComment("yt-comments: original position");
    node.before(marker);
    return { node, marker, parent: node.parentNode };
  };

  function findReplacement(saved) {
    const selector = saved.node.id
      ? `${saved.node.localName}#${saved.node.id}` : saved.node.localName;
    return saved.parent.querySelector(selector);
  }

  app.restorePosition = function restorePosition(saved) {
    const replacement = findReplacement(saved);
    if (replacement && replacement !== saved.node) {
      saved.node.remove();
      saved.marker.remove();
    } else if (saved.marker.parentNode) {
      saved.marker.replaceWith(saved.node);
    } else if (saved.parent.isConnected && saved.node.isConnected) {
      saved.parent.append(saved.node);
    }
  };

  app.restoreRelatedAttributes = function restoreRelatedAttributes() {
    const { related, relatedAttributes } = app.placement;
    related.node.style.removeProperty("--yt-comments-card-width");
    for (const [name, value] of Object.entries(relatedAttributes)) {
      if (value === null) related.node.removeAttribute(name);
      else related.node.setAttribute(name, value);
    }
  };
}
