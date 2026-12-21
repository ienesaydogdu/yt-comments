"use strict";

function appendNativePage(host, data) {
  host.remove();
  for (let index = data.first; index < data.first + data.count; index++) addCard(index);
  if (data.more) addNativeContinuation(data.page + 1);
  document.querySelector("#related").dispatchEvent(new Event("yt-next-continuation-data-updated"));
}

async function requestNativePage(host, page) {
  const owner = host.polymerController;
  if (owner.spinnerActive || owner.endOfList) return;
  owner.spinnerActive = true;
  try {
    const response = await fetch(`/recommendations?page=${page}`);
    if (!response.ok) throw new Error("Request failed");
    appendNativePage(host, await response.json());
  } catch {
    owner.spinnerActive = false;
    host.dispatchEvent(new Event("yt-service-request-error", { bubbles: true }));
  }
}

function addNativeContinuation(page) {
  const host = document.createElement("ytd-continuation-item-renderer");
  host.textContent = "Diğer öneriler…";
  host.polymerController = { data: { trigger: "CONTINUATION_TRIGGER_ON_ITEM_SHOWN" }, spinnerActive: false,
    triggerContinuation: () => requestNativePage(host, page) };
  document.querySelector("#contents").append(host);
  const observer = new IntersectionObserver((entries) => {
    if (entries.some((entry) => entry.isIntersecting)) host.polymerController.triggerContinuation();
  });
  observer.observe(host);
}

addNativeContinuation(1);
document.querySelector("#native-next").onclick = () => {
  document.querySelector("#related ytd-continuation-item-renderer")?.polymerController.triggerContinuation();
};
