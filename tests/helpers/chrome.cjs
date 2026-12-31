function readSettings(state) {
  if (state.storageFails) throw new Error("storage unavailable");
  return { ...state.settings };
}

function writeSettings(state, values) {
  if (state.failWrites) throw new Error("storage unavailable");
  const changes = {};
  for (const [key, newValue] of Object.entries(values)) {
    changes[key] = { oldValue: state.settings[key], newValue };
    state.settings[key] = newValue;
  }
  [...state.changes].forEach((listener) => listener(changes, "local"));
}

function createEvent(listeners) {
  return { addListener: (listener) => listeners.push(listener),
    removeListener: (listener) => {
      const index = listeners.indexOf(listener);
      if (index !== -1) listeners.splice(index, 1);
    }
  };
}

function runtime(state) {
  return {
    get id() {
      if (state.contextInvalidated === "throw") throw new Error("Extension context invalidated.");
      return state.contextInvalidated ? undefined : "yt-comments-test";
    },
    onMessage: createEvent(state.messages)
  };
}

function createChrome(state) {
  return {
    i18n: { getUILanguage: () => state.uiLanguage ?? "tr-TR" },
    storage: {
      local: {
        get: async () => readSettings(state),
        set: async (values) => writeSettings(state, values)
      },
      onChanged: createEvent(state.changes)
    },
    runtime: runtime(state)
  };
}

function readStatus(state) {
  let result;
  state.messages[0]({ type: "yt-comments:status" }, {}, (value) => { result = value; });
  return result;
}

module.exports = { createChrome, readStatus };
