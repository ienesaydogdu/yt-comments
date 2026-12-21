"use strict";

{
  const app = globalThis["yt-comments"];
  const clean = (value) => typeof value === "string" ? value.replace(/\s+/g, " ").trim().slice(0, 4000) : "";

  function metadataImage(value) {
    const image = app.leftImageUrl(value);
    if (!image) return "";
    const host = new URL(image).hostname;
    return host === "ytimg.com" || host.endsWith(".ytimg.com") ? image : "";
  }

  async function requestMetadata(key, signal) {
    const url = new URL("/oembed", location.origin);
    url.searchParams.set("url", key);
    url.searchParams.set("format", "json");
    const response = await fetch(url.href, { signal, credentials: "omit", redirect: "error", headers: { Accept: "application/json" } });
    if (!response.ok) throw new Error("Metadata unavailable");
    const data = await response.json();
    return { title: clean(data?.title), channel: clean(data?.author_name), image: metadataImage(data?.thumbnail_url) };
  }

  function activeJob(drawer, key, job) {
    return app.leftDrawer === drawer && drawer.open && drawer.metadata.jobs.get(key) === job;
  }

  async function completeRequest(drawer, key, job) {
    try {
      const data = await requestMetadata(key, job.controller.signal);
      if (activeJob(drawer, key, job)) drawer.metadata.cache.set(key, { data });
    } catch {
      if (activeJob(drawer, key, job)) drawer.metadata.cache.set(key, { data: {} });
    } finally {
      window.clearTimeout(job.timeout);
      if (activeJob(drawer, key, job)) {
        drawer.metadata.jobs.delete(key);
        app.syncLeftList(drawer);
      }
    }
  }

  app.fetchLeftMetadata = function fetchLeftMetadata(drawer, key) {
    const job = { controller: new AbortController() };
    job.timeout = window.setTimeout(() => job.controller.abort(), 8000);
    drawer.metadata.jobs.set(key, job);
    completeRequest(drawer, key, job);
  };

  app.stopLeftMetadata = function stopLeftMetadata(drawer) {
    if (!drawer.metadata) return;
    app.stopLeftContinuation(drawer);
    if (drawer.metadata.frame !== null) window.cancelAnimationFrame(drawer.metadata.frame);
    drawer.metadata.frame = null;
    for (const job of drawer.metadata.jobs.values()) {
      window.clearTimeout(job.timeout);
      job.controller.abort();
    }
    drawer.metadata.jobs.clear();
  };
}
