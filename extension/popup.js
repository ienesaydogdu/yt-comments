"use strict";

const toggle = document.querySelector("#enabled");
const status = document.querySelector("#status");
const leftToggle = document.querySelector("#left-recommendations");
const leftHint = document.querySelector("#left-hint");
let saving = false;

function updateControls() {
  toggle.disabled = saving;
  leftToggle.disabled = saving || !toggle.checked;
  leftHint.textContent = toggle.checked
    ? "İmleci ekranın sol kenarında 0,3 saniye tutarak önerileri aç."
    : "Bu seçeneği kullanmak için önce “Yorumları sağa taşı” ayarını aç.";
}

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

async function saveSetting(values, onSuccess, onFailure) {
  saving = true;
  updateControls();
  try {
    await chrome.storage.local.set(values);
    onSuccess();
  } catch {
    onFailure();
  } finally {
    saving = false;
    updateControls();
  }
}

function toggleSaveFailed() {
  toggle.checked = toggle.dataset.saved === "true";
  leftToggle.checked = leftToggle.dataset.saved === "true";
  status.textContent = "Ayar kaydedilemedi. Tekrar deneyebilirsin.";
}

function toggleChanged() {
  if (!toggle.checked) leftToggle.checked = false;
  saveSetting({ enabled: toggle.checked, leftRecommendations: leftToggle.checked },
    toggleSaved, toggleSaveFailed);
}

function toggleSaved() {
  toggle.dataset.saved = String(toggle.checked);
  leftSaved();
  window.setTimeout(refreshStatus, 250);
}

function leftSaved() {
  leftToggle.dataset.saved = String(leftToggle.checked);
}

function leftSaveFailed() {
  leftToggle.checked = leftToggle.dataset.saved === "true";
  status.textContent = "Ayar kaydedilemedi. Tekrar deneyebilirsin.";
}

function leftChanged() {
  if (!toggle.checked) {
    leftToggle.checked = false;
    return;
  }
  saveSetting({ leftRecommendations: leftToggle.checked }, leftSaved, leftSaveFailed);
}

function loadSettings(settings) {
  toggle.checked = settings.enabled !== false;
  toggle.dataset.saved = String(toggle.checked);
  leftToggle.checked = toggle.checked && settings.leftRecommendations === true;
  leftSaved();
  updateControls();
  refreshStatus();
}

function loadFailed() {
  status.textContent = "Ayarlar okunamadı. Eklentiyi yeniden açmayı dene.";
}

toggle.addEventListener("change", toggleChanged);
leftToggle.addEventListener("change", leftChanged);
chrome.storage.local.get({ enabled: true, leftRecommendations: false })
  .then(loadSettings).catch(loadFailed);
