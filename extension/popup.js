"use strict";

const toggle = document.querySelector("#enabled");
const status = document.querySelector("#status");
const leftToggle = document.querySelector("#left-recommendations");
const leftHint = document.querySelector("#left-hint");
const languageSelect = document.querySelector("#language");
const locale = globalThis["yt-comments-i18n"];
let saving = false;

function setStatus(key) {
  locale.bind(status, key);
}

function renderLanguage() {
  locale.setLanguage(languageSelect.value);
  languageSelect.value = locale.preference;
  languageSelect.dataset.saved = locale.preference;
  document.documentElement.lang = locale.language;
  locale.translate(document);
}

function updateControls() {
  toggle.disabled = saving;
  leftToggle.disabled = saving || !toggle.checked;
  languageSelect.disabled = saving;
  locale.bind(leftHint, toggle.checked ? "drawerHint" : "drawerRequiresComments");
}

function describeStatus(response) {
  if (response.active) return "statusActive";
  return response.watchPage ? "statusWaiting" : "statusOpenVideo";
}

async function refreshStatus() {
  if (!toggle.checked) {
    setStatus("statusOff");
    return;
  }
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    const response = await chrome.tabs.sendMessage(tab.id, { type: "yt-comments:status" });
    setStatus(describeStatus(response));
  } catch {
    setStatus("statusRefresh");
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
  setStatus("statusSaveFailed");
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
  setStatus("statusSaveFailed");
}

function leftChanged() {
  if (!toggle.checked) {
    leftToggle.checked = false;
    return;
  }
  saveSetting({ leftRecommendations: leftToggle.checked }, leftSaved, leftSaveFailed);
}

function loadSettings(settings) {
  languageSelect.value = ["en", "tr"].includes(settings.language) ? settings.language : "auto";
  renderLanguage();
  toggle.checked = settings.enabled !== false;
  toggle.dataset.saved = String(toggle.checked);
  leftToggle.checked = toggle.checked && settings.leftRecommendations === true;
  leftSaved();
  updateControls();
  refreshStatus();
}

function loadFailed() {
  setStatus("statusLoadFailed");
}

function languageSaveFailed() {
  languageSelect.value = languageSelect.dataset.saved;
  setStatus("statusSaveFailed");
}

function languageChanged() {
  saveSetting({ language: languageSelect.value }, renderLanguage, languageSaveFailed);
}

async function readSettings() {
  try {
    loadSettings(await chrome.storage.local.get({ enabled: true, leftRecommendations: false, language: "auto" }));
  } catch {
    loadFailed();
  }
}

renderLanguage();
toggle.addEventListener("change", toggleChanged);
leftToggle.addEventListener("change", leftChanged);
languageSelect.addEventListener("change", languageChanged);
readSettings();
