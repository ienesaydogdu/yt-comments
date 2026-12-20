const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { setup } = require("./helpers/setup.cjs");
const { setupWheel } = require("./helpers/wheel.cjs");
const cards = fs.readFileSync(path.join(__dirname, "fixtures/recommendations.html"), "utf8");

const wheelCases = [
  ["down", 0, { deltaY: 100 }, 100, true],
  ["up", 100, { deltaY: -40 }, 60, true],
  ["trackpad", 60, { deltaX: 25, deltaY: 2 }, 85, true],
  ["line units", 85, { deltaY: 2, deltaMode: 1 }, 149, true],
  ["page units", 149, { deltaY: 1, deltaMode: 2 }, 649, true],
  ["right limit", 649, { deltaY: 2000 }, 1000, true],
  ["left limit", 1000, { deltaY: -2000 }, 0, true],
  ["left edge", 0, { deltaY: -100 }, 0, true],
  ["right edge", 1000, { deltaY: 100 }, 1000, true],
  ["Ctrl zoom", 0, { deltaY: 100, ctrlKey: true }, 0, false]
];

for (const [name, initial, input, expected, prevented] of wheelCases) {
  test(`horizontal wheel handles ${name}`, async (t) => {
    const s = await setup(t, { recommendationLayout: "horizontal" });
    const wheel = setupWheel(s, initial);
    assert.equal(wheel.dispatch(input).defaultPrevented, prevented);
    assert.equal(wheel.position(), expected);
  });
}

test("returning to vertical mode releases native wheel handling", async (t) => {
  const s = await setup(t, { recommendationLayout: "horizontal" });
  const wheel = setupWheel(s);
  await s.setLayout("vertical");
  assert.equal(wheel.dispatch({ deltaY: 100 }).defaultPrevented, false);
  assert.equal(wheel.position(), 0);
});

test("decorates cards across sections and ignores nested renderers", async (t) => {
  const s = await setup(t, { recommendationLayout: "horizontal" });
  s.related.innerHTML = cards;
  await s.flush();
  assert.equal(s.related.querySelectorAll("[data-yt-comments-card]").length, 2);
  assert.ok(s.q("#items").hasAttribute("data-yt-comments-track-root"));
  assert.equal(s.q("#card-b yt-lockup-view-model").hasAttribute("data-yt-comments-card"), false);
});

test("decorates late cards and clears decoration when switching to vertical", async (t) => {
  const s = await setup(t, { recommendationLayout: "horizontal" });
  s.related.innerHTML = cards;
  await s.flush();
  const extra = s.w.document.createElement("yt-lockup-view-model");
  s.q("#items").append(extra);
  await s.flush();
  assert.ok(extra.hasAttribute("data-yt-comments-card"));
  await s.setLayout("vertical");
  assert.equal(s.related.querySelectorAll("[data-yt-comments-card], [data-yt-comments-track], [data-yt-comments-track-root]").length, 0);
  assert.equal(s.related.hasAttribute("data-yt-comments-track-root"), false);
});
