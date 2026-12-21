"use strict";

{
  const app = globalThis["yt-comments"];
  const text = (node) => (node?.textContent || "").replace(/\s+/g, " ").trim();

  function videoUrl(value) {
    try {
      const url = new URL(value, location.origin);
      if (url.origin !== location.origin) return null;
      const watch = url.pathname === "/watch" && url.searchParams.has("v");
      const playlist = url.pathname === "/playlist" && url.searchParams.has("list");
      const shorts = /^\/shorts\/[^/]+\/?$/.test(url.pathname);
      return watch || playlist || shorts ? url.href : null;
    } catch { return null; }
  }

  app.leftImageUrl = function leftImageUrl(value) {
    if (!value || typeof value !== "string") return "";
    try {
      const url = new URL(value, location.origin);
      return url.protocol === "https:" ? url.href : "";
    } catch { return ""; }
  };

  function thumbnail(card) {
    const image = card.querySelector("ytd-thumbnail img, yt-thumbnail-view-model img, img");
    if (!image) return "";
    const sources = [image.getAttribute("src"), image.currentSrc, image.getAttribute("data-src"), image.getAttribute("data-thumb")];
    return sources.map(app.leftImageUrl).find(Boolean) || "";
  }

  function channelName(card) {
    return text(card.querySelector("ytd-channel-name, #channel-name"))
      || app.leftMetadataChannel(card);
  }

  function readCard(card) {
    const link = [...card.querySelectorAll("a[href]")].find((node) => videoUrl(node.getAttribute("href")));
    if (!link) return null;
    return {
      href: videoUrl(link.getAttribute("href")), image: thumbnail(card),
      title: text(card.querySelector("#video-title, h3")) || link.getAttribute("title") || "",
      channel: channelName(card)
    };
  }

  app.leftVideoKey = function leftVideoKey(href) {
    const url = new URL(href);
    const id = url.pathname === "/watch" ? url.searchParams.get("v")
      : url.pathname.startsWith("/shorts/") ? url.pathname.split("/")[2] : "";
    return /^[\w-]{11}$/.test(id || "") ? `${location.origin}/watch?v=${id}` : null;
  };

  app.readLeftCard = function readLeftCard(drawer, card) {
    const item = readCard(card);
    if (!item) return null;
    item.key = app.leftVideoKey(item.href);
    const cached = drawer.metadata.cache.get(item.key)?.data || {};
    if (drawer.metadata.badImages.has(item.image)) item.image = "";
    for (const field of ["title", "channel", "image"]) item[field] ||= cached[field] || "";
    if (drawer.metadata.badImages.has(item.image)) item.image = "";
    item.missing = Boolean(item.key && (!item.title || !item.channel || !item.image));
    return { ...item, ...app.readLeftDetails(card, item.channel) };
  };
}
