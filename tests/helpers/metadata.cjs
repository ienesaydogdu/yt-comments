const { markup } = require("./setup.cjs");
const { setupLeft } = require("./left.cjs");

const videoId = (index) => `meta${String(index).padStart(7, "0")}`;
const metadata = (index) => ({ title: `İstenen video ${index}`, author_name: `Kanal ${index}`,
  thumbnail_url: `https://i.ytimg.com/vi/${videoId(index)}/hqdefault.jpg` });

function emptyCard(index) {
  return `<ytd-compact-video-renderer><a href="/watch?v=${videoId(index)}"><span id="video-title"></span>
    </a><ytd-channel-name></ytd-channel-name></ytd-compact-video-renderer>`;
}

function createRequest(url, options, resolve, reject) {
  return { url, options,
    respond: (data, ok = true) => resolve({ ok, json: async () => data }),
    invalid: () => resolve({ ok: true, json: async () => { throw new SyntaxError("Invalid JSON"); } }),
    fail: () => reject(new Error("Network failure"))
  };
}

function fetchQueue(w, ignoreAbort) {
  const calls = [];
  w.fetch = (url, options) => new Promise((resolve, reject) => {
    calls.push(createRequest(url, options, resolve, reject));
    if (!ignoreAbort) options.signal.addEventListener("abort", () => reject(new w.DOMException("Aborted", "AbortError")), { once: true });
  });
  return calls;
}

function positionCards(s) {
  const nativeRectangle = s.w.HTMLElement.prototype.getBoundingClientRect;
  s.w.HTMLElement.prototype.getBoundingClientRect = function () {
    if (this.classList.contains("yt-comments-left-scroll")) return { top: 0, bottom: 200 };
    if (this.parentElement?.classList.contains("yt-comments-left-list")) {
      const index = [...this.parentElement.children].indexOf(this);
      const top = index * 300 - s.q(".yt-comments-left-scroll").scrollTop;
      return { top, bottom: top + 96 };
    }
    return nativeRectangle.call(this);
  };
}

async function setupMetadata(t, options = {}) {
  const cards = Array.from({ length: options.count ?? 4 }, (_, index) => emptyCard(index + 1)).join("");
  const html = markup.replace('<a href="/watch?v=next">Öneri</a>', cards);
  const s = await setupLeft(t, { html });
  s.calls = fetchQueue(s.w, options.ignoreAbort);
  positionCards(s);
  s.scroll = async (top) => {
    s.q(".yt-comments-left-scroll").scrollTop = top;
    s.q(".yt-comments-left-scroll").dispatchEvent(new s.w.Event("scroll"));
    await s.flush();
  };
  return s;
}

module.exports = { setupMetadata, videoId, metadata, emptyCard };
