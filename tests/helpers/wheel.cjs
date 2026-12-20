function setupWheel(session, initial = 0) {
  let left = initial;
  Object.defineProperty(session.related, "scrollLeft", {
    get: () => left,
    set: (value) => { left = Math.max(0, Math.min(1000, value)); }
  });
  Object.defineProperty(session.related, "clientWidth", { value: 500 });
  return { position: () => left, dispatch: (options) => dispatchWheel(session, options) };
}

function dispatchWheel(session, options) {
  const event = new session.w.WheelEvent("wheel", { bubbles: true, cancelable: true, ...options });
  session.related.dispatchEvent(event);
  return event;
}

module.exports = { setupWheel };
