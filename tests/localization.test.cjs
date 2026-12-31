const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { setupPopup } = require("./helpers/popup.cjs");
const { setupLeft } = require("./helpers/left.cjs");
const { setupMetadata } = require("./helpers/metadata.cjs");
const { manifest, root } = require("./helpers/extension.cjs");

async function changeLanguage(popup, value) {
  popup.q("#language").value = value;
  popup.q("#language").dispatchEvent(new popup.w.Event("change"));
  await popup.flush();
}

for (const [browser, language] of [["tr-TR", "tr"], ["TR_tr", "tr"], ["en-US", "en"],
  ["de-DE", "en"], ["ar", "en"], ["trouble", "en"]]) {
  test(`automatic language uses ${language} for browser ${browser}`, async (t) => {
    const s = await setupPopup(t, {}, null, browser);
    assert.equal(s.w.document.documentElement.lang, language);
    assert.equal(s.q("#language").value, "auto");
    assert.equal(s.q('label[for="enabled"] span').textContent,
      language === "tr" ? "Yorumları sağa taşı" : "Move comments to the right");
    assert.equal(s.stored.language, undefined);
  });
}

test("manual language overrides the browser, persists, and can return to automatic", async (t) => {
  const s = await setupPopup(t, { unrelatedPreference: "keep" }, null, "en-US");
  await changeLanguage(s, "tr");
  assert.equal(s.stored.language, "tr");
  assert.equal(s.q("#about-link span").textContent, "Hakkımda");
  const reopened = await setupPopup(t, s.stored, null, "en-US");
  assert.equal(reopened.w.document.documentElement.lang, "tr");
  assert.equal(reopened.q("#language").value, "tr");
  await changeLanguage(reopened, "auto");
  assert.equal(reopened.w.document.documentElement.lang, "en");
  assert.equal(reopened.q("#about-link span").textContent, "About Me");
  assert.equal(reopened.stored.unrelatedPreference, "keep");
});

test("unknown saved languages fall back to the browser without changing storage", async (t) => {
  const s = await setupPopup(t, { language: "unsupported" }, null, "tr-TR");
  assert.equal(s.q("#language").value, "auto");
  assert.equal(s.w.document.documentElement.lang, "tr");
  assert.equal(s.stored.language, "unsupported");
});

test("language selection remains available while comments are disabled", async (t) => {
  const s = await setupPopup(t, { enabled: false });
  await changeLanguage(s, "en");
  assert.match(s.q("#status").textContent, /^Off\./);
  assert.match(s.q("#left-hint").textContent, /Turn on/);
  assert.equal(s.q("#left-recommendations").disabled, true);
  assert.equal(s.q("#enabled").checked, false);
  assert.equal(s.q("#language").disabled, false);
});

test("failed language writes restore the selection and keep the previous translation", async (t) => {
  const s = await setupPopup(t, { language: "tr" });
  s.fail();
  await changeLanguage(s, "en");
  assert.equal(s.stored.language, "tr");
  assert.equal(s.q("#language").value, "tr");
  assert.equal(s.w.document.documentElement.lang, "tr");
  assert.match(s.q("#status").textContent, /kaydedilemedi/);
  assert.equal(s.q("#language").disabled, false);
});

function captureLayout(s) {
  return { panel: s.q("#yt-comments-panel"), drawer: s.app.leftDrawer,
    first: s.q(".yt-comments-left-item"), player: s.q("#player").outerHTML,
    comments: s.comments.outerHTML, relatedParent: s.related.parentNode };
}

function assertPreserved(s, before) {
  assert.equal(s.q("#yt-comments-panel"), before.panel);
  assert.equal(s.app.leftDrawer, before.drawer);
  assert.equal(s.app.leftDrawer.open, true);
  assert.equal(s.q(".yt-comments-left-item"), before.first);
  assert.equal(s.w.document.activeElement, before.first);
  assert.equal(s.app.leftDrawer.scroll.scrollTop, 120);
  assert.equal(s.q("#player").outerHTML, before.player);
  assert.equal(s.comments.outerHTML, before.comments);
  assert.equal(s.related.parentNode, before.relatedParent);
}

function assertEnglishPanels(s) {
  assert.equal(s.q("#yt-comments-left-title").textContent, "Recommended videos");
  assert.equal(s.q("#yt-comments-recommendations h2").textContent, "Recommended videos");
  assert.equal(s.q(".yt-comments-scroll").getAttribute("aria-label"), "Comments — independently scrollable area");
  assert.equal(s.q("#yt-comments-left-edge").getAttribute("aria-label"), "Open recommended videos");
  assert.equal(s.q("#yt-comments-left-edge").title, "Recommended videos");
  assert.equal(s.app.leftDrawer.retry.textContent, "Try again");
}

test("popup language changes translate the running page without moving native content or losing focus", async (t) => {
  const s = await setupLeft(t), popup = await setupPopup(t, {}, s);
  s.open();
  const before = captureLayout(s);
  before.first.focus();
  s.app.leftDrawer.scroll.scrollTop = 120;
  await changeLanguage(popup, "en");
  await s.flush();
  assertEnglishPanels(s);
  assertPreserved(s, before);
  await changeLanguage(popup, "tr");
  await s.flush();
  assert.equal(s.q("#yt-comments-left-title").textContent, "Önerilen videolar");
  assertPreserved(s, before);
});

test("saved English initializes the content panel before the popup is opened", async (t) => {
  const s = await setupLeft(t, { storedSettings: { language: "en" } });
  s.open();
  assertEnglishPanels(s);
});

test("loading details and retry errors change language without repeating failed requests", async (t) => {
  const s = await setupMetadata(t, { count: 1 });
  s.open();
  await s.flush();
  await s.w.chrome.storage.local.set({ language: "en" });
  assert.equal(s.q(".yt-comments-left-item strong").textContent, "Loading video details…");
  assert.equal(s.app.leftDrawer.message.textContent, "Loading video details…");
  s.calls[0].fail();
  await s.flush();
  assert.equal(s.app.leftDrawer.message.textContent, "Some video details could not be loaded.");
  await s.w.chrome.storage.local.set({ language: "tr" });
  await s.flush();
  assert.match(s.app.leftDrawer.message.textContent, /alınamadı/);
  assert.equal(s.calls.length, 1);
});

test("both translation catalogs cover the same keys and manifest descriptions are localized", async (t) => {
  const s = await setupPopup(t), catalogs = s.w["yt-comments-locales"];
  assert.deepEqual(Object.keys(catalogs.en).sort(), Object.keys(catalogs.tr).sort());
  for (const messages of Object.values(catalogs)) {
    assert.ok(Object.values(messages).every((value) => typeof value === "string" && value.trim()));
  }
  assert.equal(manifest.default_locale, "en");
  assert.equal(manifest.description, "__MSG_extensionDescription__");
  for (const language of ["en", "tr"]) {
    const file = path.join(root, "_locales", language, "messages.json");
    const description = JSON.parse(fs.readFileSync(file, "utf8")).extensionDescription.message;
    assert.ok(description.length > 0 && description.length <= 132);
  }
});
