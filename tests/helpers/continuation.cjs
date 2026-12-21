const { setupLeft, card } = require("./left.cjs");

function installContinuation(s) {
  const node = s.w.document.createElement("ytd-continuation-item-renderer");
  node.polymerController = {
    data: { trigger: "CONTINUATION_TRIGGER_ON_ITEM_SHOWN", continuationEndpoint: {} },
    spinnerActive: false, endOfList: false, showButton: false,
    triggerContinuation() { this.spinnerActive = true; s.requests.push(node); }
  };
  s.related.append(node);
  s.next = node;
  return node;
}

async function setupContinuation(t) {
  const s = await setupLeft(t);
  s.requests = [];
  installContinuation(s);
  Object.defineProperty(s.app.leftDrawer.scroll, "clientHeight", { value: 200 });
  Object.defineProperty(s.app.leftDrawer.scroll, "scrollHeight", { get: () => 1000 + s.related.querySelectorAll("ytd-compact-video-renderer").length * 100 });
  s.nearEnd = async () => {
    const scroll = s.app.leftDrawer.scroll;
    scroll.scrollTop = scroll.scrollHeight;
    scroll.dispatchEvent(new s.w.Event("scroll"));
    await s.flush();
  };
  s.settle = async () => { await s.flush(); await s.flush(); };
  return s;
}

function finishPage(s, count = 2, more = true) {
  s.next.polymerController.spinnerActive = false;
  s.next.remove();
  const first = s.related.querySelectorAll("ytd-compact-video-renderer").length + 1;
  for (let index = first; index < first + count; index++) s.related.insertAdjacentHTML("beforeend", card(index));
  if (more) installContinuation(s);
  s.related.dispatchEvent(new s.w.Event("yt-next-continuation-data-updated"));
}

module.exports = { setupContinuation, finishPage, installContinuation };
