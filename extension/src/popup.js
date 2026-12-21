(function runPopup() {
  "use strict";

  const STORAGE_KEY = "cfQuickSubmit";
  const core = globalThis.CFQuickSubmitCore;

  const enabled = document.getElementById("enabled");
  const version = document.getElementById("version");
  const kindBadge = document.getElementById("kind-badge");
  const lastCode = document.getElementById("last-code");
  const lastLink = document.getElementById("last-link");
  const lastTime = document.getElementById("last-time");
  const emptyHint = document.getElementById("empty-hint");
  const openSubmit = document.getElementById("open-submit");
  const clear = document.getElementById("clear");

  const KIND_LABELS = {
    problemset: "Problemset",
    contest: "Contest",
    gym: "Gym",
    group: "Group"
  };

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

  function getOriginFromUrl(urlString) {
    try {
      return new URL(urlString).origin;
    } catch (_error) {
      return "https://codeforces.com";
    }
  }

  async function render() {
    const state = await readState();
    const problem = state.lastProblem && state.lastProblem.code ? state.lastProblem : null;

    enabled.checked = Boolean(state.enabled);

    if (problem) {
      const label = KIND_LABELS[problem.kind] || "";
      kindBadge.textContent = label;
      kindBadge.hidden = !label;

      lastCode.textContent = problem.code;
      lastTime.textContent = formatTime(problem.savedAt);
      emptyHint.hidden = true;

      if (problem.url) {
        lastLink.href = problem.url;
        lastLink.hidden = false;
        lastLink.textContent = problem.title || "Open problem";
      } else {
        lastLink.hidden = true;
        lastLink.removeAttribute("href");
      }

      const submitUrl = core
        ? core.buildSubmitUrl(problem, getOriginFromUrl(problem.url))
        : "";

      if (submitUrl) {
        openSubmit.href = submitUrl;
        openSubmit.setAttribute("aria-disabled", "false");
      } else {
        openSubmit.removeAttribute("href");
        openSubmit.setAttribute("aria-disabled", "true");
      }

      clear.disabled = false;
    } else {
      kindBadge.hidden = true;
      lastCode.textContent = "None yet";
      lastTime.textContent = "";
      lastLink.hidden = true;
      lastLink.removeAttribute("href");
      emptyHint.hidden = false;
      openSubmit.removeAttribute("href");
      openSubmit.setAttribute("aria-disabled", "true");
      clear.disabled = true;
    }
  }

  if (typeof chrome !== "undefined" && chrome.runtime && chrome.runtime.getManifest) {
    const manifest = chrome.runtime.getManifest();
    if (manifest && manifest.version) {
      version.textContent = `v${manifest.version}`;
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
