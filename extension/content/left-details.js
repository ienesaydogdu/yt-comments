"use strict";

{
  const app = globalThis["yt-comments"];
  const text = (node) => (node?.textContent || "").replace(/\s+/g, " ").trim();
  const unique = (values) => [...new Set(values.filter(Boolean))];
  const rowSelector = [".yt-content-metadata-view-model__metadata-row",
    ".yt-content-metadata-view-model-wiz__metadata-row", ".ytContentMetadataViewModelMetadataRow"].join(", ");
  const partSelector = [".yt-content-metadata-view-model__metadata-text",
    ".yt-content-metadata-view-model-wiz__metadata-text", ".ytContentMetadataViewModelMetadataText"].join(", ");

  function rowText(row, channel = "") {
    let parts = [...row.querySelectorAll(partSelector)];
    if (!parts.length && row.id === "metadata-line") parts = [...row.children];
    const values = parts.map(text).filter((value) => value && value !== channel && !/^[·•]$/.test(value));
    return parts.length ? values.join(" · ") : text(row);
  }

  app.leftMetadataRows = function leftMetadataRows(card) {
    return [...card.querySelectorAll(rowSelector)];
  };

  app.leftMetadataChannel = function leftMetadataChannel(card) {
    const host = card.querySelector("yt-content-metadata-view-model, .yt-content-metadata-view-model, .yt-content-metadata-view-model-wiz, .ytContentMetadataViewModelHost");
    const author = host?.querySelector('a[href^="/@"], a[href^="/channel/"], a[href^="/c/"], a[href^="/user/"], a[href^="https://www.youtube.com/@"], a[href^="https://www.youtube.com/channel/"]');
    if (author) return text(author);
    const rows = app.leftMetadataRows(card);
    if (!rows.length) return text(host);
    const first = rowText(rows[0]);
    return rows.length > 1 && !/^\p{N}/u.test(first) ? first : "";
  };

  app.readLeftDetails = function readLeftDetails(card, channel) {
    const rows = [...card.querySelectorAll("#metadata-line"), ...app.leftMetadataRows(card)];
    const details = unique(rows.map((row) => rowText(row, channel))).filter((value) => value !== channel);
    const overlays = [...card.querySelectorAll("ytd-thumbnail-overlay-time-status-renderer, .badge-shape-wiz__text, .yt-badge-shape__text")];
    const duration = overlays.map(text).find((value) => /^\d{1,3}:\d{2}(?::\d{2})?$/.test(value)) || "";
    const badges = unique([...card.querySelectorAll("ytd-badge-supported-renderer .badge, .yt-badge-view-model__text, .badge-style-type-verified")]
      .map((node) => text(node) || node.getAttribute("aria-label")).concat(overlays.map(text).filter((value) => value !== duration)));
    return { details, duration, badges };
  };

  app.createLeftDetails = function createLeftDetails(preview, caption) {
    const duration = app.element("span", { class: "yt-comments-left-duration", hidden: "" });
    const details = app.element("small", { class: "yt-comments-left-details", hidden: "" });
    const badges = app.element("small", { class: "yt-comments-left-badges", hidden: "" });
    preview.append(duration);
    caption.append(details, badges);
    return { duration, details, badges };
  };

  app.updateLeftDetails = function updateLeftDetails(view, item) {
    for (const name of ["duration", "details", "badges"]) {
      const value = Array.isArray(item[name]) ? item[name].join(" · ") : item[name];
      view[name].textContent = value || "";
      view[name].hidden = !value;
    }
  };
}
