(function runPopup() {
  "use strict";

  const STORAGE_KEY = "cfQuickSubmit";
  const enabled = document.getElementById("enabled");
  const lastCode = document.getElementById("last-code");
  const lastLink = document.getElementById("last-link");
  const lastTime = document.getElementById("last-time");
  const clear = document.getElementById("clear");

  function getStorage(keys) {
    return new Promise((resolve) => {
      chrome.storage.local.get(keys, (result) => resolve(result || {}));
    });
  }

  function setStorage(value) {
    return new Promise((resolve) => {
      chrome.storage.local.set(value, () => resolve());
    });
  }

  async function readState() {
    const result = await getStorage(STORAGE_KEY);
    return {
      enabled: true,
      lastProblem: null,
      ...(result[STORAGE_KEY] || {})
    };
  }

  async function savePatch(patch) {
    const state = await readState();
    await setStorage({
      [STORAGE_KEY]: {
        ...state,
        ...patch
      }
    });
  }

  function formatTime(iso) {
    if (!iso) {
      return "";
    }

    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) {
      return "";
    }

    return `Saved ${date.toLocaleString([], {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    })}`;
  }

  async function render() {
    const state = await readState();
    const problem = state.lastProblem;

    enabled.checked = state.enabled;
    lastCode.textContent = problem && problem.code ? problem.code : "None yet";
    lastTime.textContent = problem ? formatTime(problem.savedAt) : "";

    if (problem && problem.url) {
      lastLink.href = problem.url;
      lastLink.hidden = false;
      lastLink.textContent = problem.title || "Open problem";
    } else {
      lastLink.hidden = true;
      lastLink.removeAttribute("href");
    }
  }

  enabled.addEventListener("change", async () => {
    await savePatch({ enabled: enabled.checked });
    await render();
  });

  clear.addEventListener("click", async () => {
    await savePatch({ lastProblem: null });
    await render();
  });

  render();
})();
