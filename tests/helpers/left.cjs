const { setup, markup } = require("./setup.cjs");

function card(index) {
  return `<ytd-compact-video-renderer><a href="/watch?v=video-${index}">
    <img src="https://i.ytimg.com/vi/video-${index}/hqdefault.jpg">
    <span id="video-title">Video ${index}</span></a><ytd-channel-name>Kanal ${index}</ytd-channel-name>
    </ytd-compact-video-renderer>`;
}

async function setupLeft(t, options = {}) {
  const html = markup.replace('<a href="/watch?v=next">Öneri</a>', card(1) + card(2));
  const session = await setup(t, { html, leftRecommendations: true, ...options });
  session.app = session.w["yt-comments"];
  session.move = (x) => session.w.document.dispatchEvent(new session.w.MouseEvent("mousemove", { clientX: x }));
  session.open = () => session.app.openLeftDrawer();
  return session;
}

function dwellClock(w) {
  const schedule = w.setTimeout.bind(w), cancel = w.clearTimeout.bind(w);
  const jobs = new Map();
  let now = 0, next = -1;
  w.setTimeout = (callback, delay) => {
    if (delay !== 1000) return schedule(callback, delay);
    const id = next--;
    jobs.set(id, { due: now + delay, callback });
    return id; };
  w.clearTimeout = (id) => { if (!jobs.delete(id)) cancel(id); };
  return (elapsed) => {
    now += elapsed;
    for (const [id, job] of jobs) if (job.due <= now) { jobs.delete(id); job.callback(); }
  };
}

module.exports = { setupLeft, card, dwellClock };
