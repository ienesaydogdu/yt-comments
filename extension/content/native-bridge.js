"use strict";

{
  const jobs = new Map();
  const controller = (node) => node?.polymerController ?? node;
  const route = () => location.pathname + location.search;
  const sourceSelector = 'ytd-watch-flexy[data-yt-comments="active"]:not([hidden]):not([theater]):not([fullscreen]) #yt-comments-recommendations > #related';

  function reply(request, state) {
    document.dispatchEvent(new CustomEvent("yt-comments:native-response", {
      detail: JSON.stringify({ id: request.id, route: request.route, state })
    }));
  }

  function hydrate(source) {
    let changed = false;
    for (const node of [source, ...source.querySelectorAll("ytd-item-section-renderer")]) {
      const owner = controller(node), lazy = owner?.ytLazyListBehavior;
      if (!(lazy?.canShowMore || owner?.canShowMore) || typeof lazy?.fillRemainingListItems !== "function") continue;
      lazy.fillRemainingListItems();
      changed = true;
    }
    return changed;
  }

  function continuation(source) {
    return [...source.querySelectorAll("ytd-continuation-item-renderer")].find((node) =>
      !node.closest("ytd-reel-shelf-renderer, ytd-rich-shelf-renderer, ytd-comments")
      && !controller(node)?.isCommentsSection);
  }

  function cleanup(job) {
    window.clearTimeout(job.timeout);
    window.clearTimeout(job.settle);
    for (const name of ["yt-service-request-completed", "yt-service-request-error", "yt-next-continuation-data-updated"]) {
      job.source.removeEventListener(name, job.listener, true);
    }
    document.removeEventListener("yt-navigate-start", job.navigate);
    jobs.delete(job.source);
  }

  function finish(job, state) {
    if (jobs.get(job.source) !== job) return;
    cleanup(job);
    if (job.requests[0].route !== route() || !job.source.isConnected) state = "stale";
    if (state === "updated") {
      try { hydrate(job.source); } catch { state = "error"; }
      const node = continuation(job.source);
      if (state === "updated" && (!node || controller(node)?.endOfList)) state = "end";
    }
    window.setTimeout(() => job.requests.forEach((request) => reply(request, state)), 50);
  }

  function waitForNative(source, request) {
    const job = { source, requests: [request] };
    job.listener = (event) => {
      if (job.settle) return;
      const state = event.type === "yt-service-request-error" ? "error" : "updated";
      job.settle = window.setTimeout(() => finish(job, state), 50);
    };
    job.navigate = () => finish(job, "stale");
    for (const name of ["yt-service-request-completed", "yt-service-request-error", "yt-next-continuation-data-updated"]) {
      source.addEventListener(name, job.listener, true);
    }
    document.addEventListener("yt-navigate-start", job.navigate);
    job.timeout = window.setTimeout(() => finish(job, "error"), 15000);
    jobs.set(source, job); return job;
  }

  function trigger(source, request, node) {
    const owner = controller(node);
    if (owner?.endOfList) return reply(request, "end");
    const job = waitForNative(source, request);
    if (owner?.spinnerActive) return;
    if (owner?.showButton) {
      const button = node.querySelector("#button button, #button tp-yt-paper-button, ytd-button-renderer button");
      if (button && !button.disabled) { button.click(); return; }
    } else if (owner?.data?.trigger === "CONTINUATION_TRIGGER_ON_ITEM_SHOWN" && typeof owner.triggerContinuation === "function") {
      owner.triggerContinuation();
      return;
    }
    finish(job, "unavailable");
  }

  function handle(request, source) {
    if (request.action === "hydrate") { hydrate(source); reply(request, "hydrated"); return; }
    const existing = jobs.get(source);
    if (existing) {
      if (existing.requests.length < 4) existing.requests.push(request);
      else reply(request, "error");
      return;
    }
    if (hydrate(source)) return window.setTimeout(() => reply(request, "hydrated"), 50);
    const node = continuation(source);
    if (!node) return reply(request, "end");
    trigger(source, request, node);
  }

  function requested(event) {
    if (typeof event.detail !== "string" || event.detail.length > 2000) return;
    let request;
    try { request = JSON.parse(event.detail); } catch { return; }
    if (!request || typeof request.id !== "string" || !/^\d{1,12}$/.test(request.id) || request.route !== route() || location.pathname !== "/watch") return;
    if (!["hydrate", "continue"].includes(request.action)) return;
    const source = document.querySelector(sourceSelector);
    if (!source || document.hidden || document.fullscreenElement) return reply(request, "stale");
    try { handle(request, source); } catch {
      const job = jobs.get(source);
      if (job) finish(job, "error");
      else reply(request, "error");
    }
  }

  document.addEventListener("yt-comments:native-request", requested);
}
