function rectangle(node, state) {
  if (node.id === "primary-inner") return { top: 80, right: 850, left: 24, width: 826 };
  if (node.id === "secondary-inner") {
    return { top: 80, right: 1276, left: state.columns ? 874 : 24, width: 402 };
  }
  return { top: 80, right: 1276, left: 874, width: 402 };
}

class ResizeObserverStub {
  observe() {}
  disconnect() {}
}

function configureEnvironment(window, state) {
  window.matchMedia = () => ({
    get matches() { return state.wide; },
    addEventListener: (_name, listener) => { state.mediaListener = listener; }
  });
  window.scrollTo = () => {};
  window.ResizeObserver = ResizeObserverStub;
  window.HTMLElement.prototype.getBoundingClientRect = function () {
    return rectangle(this, state);
  };
}

async function setWide(session, value) {
  session.state.wide = value;
  session.state.mediaListener();
  await session.flush();
}

async function setColumns(session, value) {
  session.state.columns = value;
  session.w.dispatchEvent(new session.w.Event("resize"));
  await session.flush();
}

module.exports = { configureEnvironment, setWide, setColumns };
