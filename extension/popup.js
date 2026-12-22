"use strict";

const toggle = document.querySelector("#enabled");
const status = document.querySelector("#status");
const leftToggle = document.querySelector("#left-recommendations");

function describeStatus(response) {
  if (response.active) return "Hazır. Yorumları sağdaki panelde okuyabilirsin.";
  return response.watchPage
    ? "Normal izleme moduna geç ve pencereyi genişlet. Yorumlar yüklenince panel açılır."
    : "Bir YouTube videosu aç; panel otomatik yerleşsin.";
}

async function refreshStatus() {
  if (!toggle.checked) {
    status.textContent = "Kapalı. YouTube kendi düzenini kullanıyor.";
    return;
  }
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    const response = await chrome.tabs.sendMessage(tab.id, { type: "yt-comments:status" });
    status.textContent = describeStatus(response);
  } catch {
    status.textContent = "YouTube’da bir video aç. Sekme önceden açıksa sayfayı bir kez yenile.";
  }
}

async function saveSetting(control, values, onSuccess, onFailure) {
  control.disabled = true;
  try {
    await chrome.storage.local.set(values);
    onSuccess();
  } catch {
    onFailure();
  } finally {
    control.disabled = false;
  }
}

function toggleSaveFailed() {
  toggle.checked = !toggle.checked;
  status.textContent = "Ayar kaydedilemedi. Tekrar deneyebilirsin.";
}

function toggleChanged() {
  saveSetting(toggle, { enabled: toggle.checked },
    () => window.setTimeout(refreshStatus, 250), toggleSaveFailed);
}

function leftSaved() {
  leftToggle.dataset.saved = String(leftToggle.checked);
}

function leftSaveFailed() {
  leftToggle.checked = leftToggle.dataset.saved === "true";
  status.textContent = "Ayar kaydedilemedi. Tekrar deneyebilirsin.";
}

function leftChanged() {
  saveSetting(leftToggle, { leftRecommendations: leftToggle.checked }, leftSaved, leftSaveFailed);
}

function loadSettings(settings) {
  toggle.checked = settings.enabled !== false;
  toggle.disabled = false;
  leftToggle.checked = settings.leftRecommendations === true;
  leftToggle.disabled = false;
  leftSaved();
  refreshStatus();
}

function loadFailed() {
  status.textContent = "Ayarlar okunamadı. Eklentiyi yeniden açmayı dene.";
}

toggle.addEventListener("change", toggleChanged);
leftToggle.addEventListener("change", leftChanged);
chrome.storage.local.get({ enabled: true, leftRecommendations: false })
  .then(loadSettings).catch(loadFailed);
