const { test } = require("node:test");
const assert = require("node:assert/strict");
const { setup, markup } = require("./helpers/setup.cjs");
const filterMarkup = '<yt-related-chip-cloud-renderer><yt-chip-cloud-renderer><button>Tümü</button></yt-chip-cloud-renderer></yt-related-chip-cloud-renderer>';

function withFilters() {
  return markup.replace('<a href="/watch?v=next">Öneri</a>', filterMarkup);
}

function withNestedComments() {
  return markup.replace('<ytd-comments id="comments">', '<ytd-item-section-renderer id="comments-host"><ytd-comments id="comments">')
    .replace('</ytd-comments>', '</ytd-comments></ytd-item-section-renderer>');
}

test("places native filters beside the heading without losing their event handlers", async (t) => {
  const s = await setup(t, { html: withFilters() });
  const filters = s.q("yt-related-chip-cloud-renderer");
  let clicks = 0;
  filters.querySelector("button").addEventListener("click", () => clicks++);
  await s.setLayout("horizontal");
  assert.equal(filters.parentNode, s.q(".yt-comments-recommendations-header"));
  assert.equal(filters.previousElementSibling.tagName, "H2");
  filters.querySelector("button").click();
  assert.equal(clicks, 1);
});

for (const exit of ["vertical", "disabled"]) {
  test(`restores native filters on ${exit}`, async (t) => {
    const s = await setup(t, { html: withFilters(), recommendationLayout: "horizontal" });
    const filters = s.q("yt-related-chip-cloud-renderer");
    if (exit === "vertical") await s.setLayout("vertical");
    else await s.setEnabled(false);
    assert.equal(filters.parentNode, s.related);
    assert.equal(s.related.firstElementChild, filters);
    assert.equal(s.w.document.querySelectorAll("yt-related-chip-cloud-renderer").length, 1);
  });
}

test("waits for late filters and restores a nested recommendation host", async (t) => {
  const s = await setup(t, { html: withNestedComments(), recommendationLayout: "horizontal" });
  assert.equal(s.q("#yt-comments-recommendations").parentNode.id, "comments-host");
  const filters = s.w.document.createElement("yt-chip-cloud-renderer");
  s.related.prepend(filters);
  await s.flush();
  assert.equal(filters.parentNode, s.q(".yt-comments-recommendations-header"));
  await s.setEnabled(false);
  assert.equal(filters.parentNode, s.related);
  assert.equal(s.comments.parentNode.id, "comments-host");
});

async function refreshNativeFilters(t) {
  const s = await setup(t, { html: withFilters(), recommendationLayout: "horizontal" });
  const previous = s.q("yt-related-chip-cloud-renderer");
  const filters = s.w.document.createElement("yt-related-chip-cloud-renderer");
  filters.innerHTML = "<yt-chip-cloud-renderer><button>Canlı</button></yt-chip-cloud-renderer>";
  s.related.prepend(filters);
  await s.flush();
  return { s, previous, filters };
}

test("replaces stale header filters when YouTube renders a fresh filter row", async (t) => {
  const { s, previous, filters } = await refreshNativeFilters(t);
  assert.equal(previous.isConnected, false);
  assert.equal(filters.parentNode, s.q(".yt-comments-recommendations-header"));
  assert.equal(s.related.querySelector("yt-related-chip-cloud-renderer"), null);
  assert.equal(s.w.document.querySelectorAll("yt-chip-cloud-renderer").length, 1);
});

for (const exit of ["vertical", "disabled"]) {
  test(`restores the latest filter row on ${exit}`, async (t) => {
    const { s, filters } = await refreshNativeFilters(t);
    if (exit === "vertical") await s.setLayout("vertical");
    else await s.setEnabled(false);
    assert.equal(filters.parentNode, s.related);
    assert.equal(s.w.document.querySelectorAll("yt-chip-cloud-renderer").length, 1);
  });
}
