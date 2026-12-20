"use strict";

const toggle = document.querySelector("#enabled");
const status = document.querySelector("#status");
const layout = document.querySelector("#recommendation-layout");
const layoutHint = document.querySelector("#layout-hint");

function updateLayoutHint() {
  layoutHint.textContent = layout.value === "horizontal"
    ? "Videoların üzerinde tekerleği çevir: öneriler sağa/sola aksın. Ana sayfa sabit kalır."
    : "Öneriler açıklamanın altında dikey listelenir; ana sayfa aşağı kayar.";
}

async function refreshStatus() {
  if (!toggle.checked) {
    status.textContent = "Kapalı. YouTube kendi düzenini kullanıyor.";
    return;
  }
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    const response = await chrome.tabs.sendMessage(tab.id, { type: "YAN_YANA_STATUS" });
    status.textContent = response.active
      ? "Hazır. Yorumları sağdaki panelde okuyabilirsin."
      : response.watchPage
        ? "Normal izleme moduna geç ve pencereyi genişlet. Yorumlar yüklenince panel açılır."
        : "Bir YouTube videosu aç; panel otomatik yerleşsin.";
  } catch {
    status.textContent = "YouTube’da bir video aç. Sekme önceden açıksa sayfayı bir kez yenile.";
  }
}

toggle.addEventListener("change", async () => {
  toggle.disabled = true;
  try {
    await chrome.storage.local.set({ enabled: toggle.checked });
    // Content scripts update asynchronously after storage.onChanged.
    window.setTimeout(refreshStatus, 250);
  } catch {
    toggle.checked = !toggle.checked;
    status.textContent = "Ayar kaydedilemedi. Tekrar deneyebilirsin.";
  } finally {
    toggle.disabled = false;
  }
});

layout.addEventListener("change", async () => {
  const previous = layout.dataset.saved || "vertical";
  layout.disabled = true;
  try {
    await chrome.storage.local.set({ recommendationLayout: layout.value });
    layout.dataset.saved = layout.value;
    updateLayoutHint();
  } catch {
    layout.value = previous;
    status.textContent = "Görünüm kaydedilemedi. Tekrar deneyebilirsin.";
  } finally {
    layout.disabled = false;
  }
});

chrome.storage.local.get({ enabled: true, recommendationLayout: "vertical" }).then((settings) => {
  toggle.checked = settings.enabled !== false;
  layout.value = settings.recommendationLayout === "horizontal" ? "horizontal" : "vertical";
  layout.dataset.saved = layout.value;
  layout.disabled = false;
  updateLayoutHint();
  toggle.disabled = false;
  refreshStatus();
}).catch(() => { status.textContent = "Ayarlar okunamadı. Eklentiyi yeniden açmayı dene."; });
