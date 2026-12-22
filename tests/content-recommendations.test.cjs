const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { setup, markup } = require("./helpers/setup.cjs");
const cards = fs.readFileSync(path.join(__dirname, "fixtures/recommendations.html"), "utf8");

test("native filters stay inside the recommendation list and retain their handlers", async (t) => {
  const filters = '<yt-related-chip-cloud-renderer><button>Tümü</button></yt-related-chip-cloud-renderer>';
  const s = await setup(t, { html: markup.replace('<a href="/watch?v=next">Öneri</a>', filters) });
  const native = s.q("yt-related-chip-cloud-renderer");
  let clicks = 0;
  native.querySelector("button").onclick = () => clicks++;
  s.fire("yt-page-data-updated");
  await s.flush();
  assert.equal(native.parentNode, s.related);
  native.querySelector("button").click();
  await s.setEnabled(false);
  assert.equal(native.parentNode, s.related);
  assert.equal(clicks, 1);
});

test("recommendation cards are read across sections without duplicating nested renderers", async (t) => {
  const s = await setup(t);
  s.related.innerHTML = cards;
  await s.flush();
  const found = s.w["yt-comments"].recommendationCards(s.related);
  assert.deepEqual([...found].map((node) => node.id), ["card-a", "card-b"]);
  assert.equal(s.related.querySelector("[data-yt-comments-card], [data-yt-comments-track-root]"), null);
});

for (const input of [{ deltaY: 100 }, { deltaX: 100 }, { deltaY: 100, ctrlKey: true }]) {
  test(`recommendations retain native wheel handling for ${JSON.stringify(input)}`, async (t) => {
    const s = await setup(t);
    const event = new s.w.WheelEvent("wheel", { bubbles: true, cancelable: true, ...input });
    s.related.dispatchEvent(event);
    assert.equal(event.defaultPrevented, false);
  });
}
