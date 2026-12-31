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
  state.changes.forEach((listener) => listener(changes, "local"));
}

function createChrome(state) {
  return {
    i18n: { getUILanguage: () => state.uiLanguage ?? "tr-TR" },
    storage: {
      local: {
        get: async () => readSettings(state),
        set: async (values) => writeSettings(state, values)
      },
      onChanged: { addListener: (listener) => state.changes.push(listener) }
    },
    runtime: { onMessage: { addListener: (listener) => state.messages.push(listener) } }
  };
}

function readStatus(state) {
  let result;
  state.messages[0]({ type: "yt-comments:status" }, {}, (value) => { result = value; });
  return result;
}

module.exports = { createChrome, readStatus };
