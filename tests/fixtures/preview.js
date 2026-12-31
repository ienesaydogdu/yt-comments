"use strict";

const listeners = [];
const settings = { enabled: true, leftRecommendations: false };

async function writeSettings(values) {
  const changes = {};
  for (const [key, value] of Object.entries(values)) {
    changes[key] = { newValue: value };
    settings[key] = value;
  }
  listeners.forEach((listener) => listener(changes, "local"));
}

window.chrome = {
  storage: {
    local: { get: async () => ({ ...settings }), set: writeSettings },
    onChanged: { addListener: (listener) => listeners.push(listener),
      removeListener: (listener) => { const index = listeners.indexOf(listener); if (index >= 0) listeners.splice(index, 1); } }
  },
  runtime: { id: "yt-comments-preview", onMessage: { addListener() {}, removeListener() {} } }
};

function addCard(index) {
  const card = document.createElement("yt-lockup-view-model");
  card.innerHTML = `<div class="yt-lockup-view-model">
    <a class="yt-lockup-view-model__content-image" href="/watch?v=meta${String(index).padStart(7, "0")}">Video ${index}</a>
    <div><h3>Önerilen video ${index}</h3><yt-content-metadata-view-model class="ytContentMetadataViewModelHost">
    <div class="ytContentMetadataViewModelMetadataRow"><span class="ytContentMetadataViewModelMetadataText"><a href="/@channel-${index}">Kanal ${index}</a></span></div>
    <div class="ytContentMetadataViewModelMetadataRow"><span class="ytContentMetadataViewModelMetadataText">${index} B görüntüleme</span><span class="ytContentMetadataViewModelMetadataText">${index} gün önce</span></div>
    </yt-content-metadata-view-model><ytd-thumbnail-overlay-time-status-renderer>12:34</ytd-thumbnail-overlay-time-status-renderer></div></div>`;
  card.querySelector("a").insertAdjacentHTML("afterbegin", '<img alt="" src="https://i.ytimg.com/vi/jNQXAC9IVRw/hqdefault.jpg">');
  document.querySelector("#contents").append(card);
}

function addComment(index) {
  const comment = document.createElement("article");
  comment.textContent = `Yorum ${index} — video oynarken bu panel bağımsız kayar.`;
  document.querySelector("#comments").append(comment);
}

function updateMetrics() {
  const metrics = document.querySelector("#metrics");
  const text = [
    `viewport=${innerWidth}x${innerHeight}`, `pageY=${scrollY}`,
    `original=${document.querySelectorAll("#related yt-lockup-view-model").length}`,
    `left=${document.querySelectorAll(".yt-comments-left-list li").length}`
  ].join("; ");
  if (metrics.textContent !== text) metrics.textContent = text;
}

for (let index = 1; index <= 18; index++) addCard(index);
for (let index = 1; index <= 35; index++) addComment(index);
document.querySelector("#preview-enabled").onchange = (event) => writeSettings({ enabled: event.target.checked });
document.querySelector("#theme").onclick = () => document.documentElement.toggleAttribute("dark");
document.querySelector("#preview-left").onchange = (event) => writeSettings({ leftRecommendations: event.target.checked });
setInterval(updateMetrics, 200);
