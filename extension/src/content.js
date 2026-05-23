(function runContentScript() {
  "use strict";

  const STORAGE_KEY = "cfQuickSubmit";
  const core = globalThis.CFQuickSubmitCore;

  if (!core) {
    return;
  }

  function hasStorage() {
    return typeof chrome !== "undefined" && chrome.storage && chrome.storage.local;
  }

  function getStorage(keys) {
    if (!hasStorage()) {
      return Promise.resolve({});
    }

    return new Promise((resolve) => {
      chrome.storage.local.get(keys, (result) => resolve(result || {}));
    });
  }

  function setStorage(value) {
    if (!hasStorage()) {
      return Promise.resolve();
    }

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

  async function patchState(patch) {
    const state = await readState();
    await setStorage({
      [STORAGE_KEY]: {
        ...state,
        ...patch
      }
    });
  }

  function problemTitle() {
    const titleNode = document.querySelector(".problem-statement .title");
    const title = titleNode ? titleNode.textContent : document.title;
    return String(title || "")
      .replace(/\s+/g, " ")
      .replace(/\s+-\s+Codeforces\s*$/i, "")
      .trim();
  }

  function decorateSubmitLinks(problem) {
    const anchors = Array.from(document.querySelectorAll('a[href*="/submit"]'));

    for (const anchor of anchors) {
      try {
        const url = new URL(anchor.href, window.location.href);
        if (!core.detectSubmitPage(url.href)) {
          continue;
        }
        url.searchParams.set("cfqsProblem", problem.code);
        anchor.href = url.href;
      } catch (_error) {
        // Ignore links that are not regular URLs.
      }
    }
  }

  async function rememberCurrentProblem() {
    const problem = core.detectProblemFromUrl(window.location.href);
    if (!problem) {
      return;
    }

    const state = await readState();
    if (!state.enabled) {
      return;
    }

    const lastProblem = {
      ...problem,
      title: problemTitle(),
      url: window.location.href,
      savedAt: new Date().toISOString()
    };

    decorateSubmitLinks(problem);
    await patchState({ lastProblem });
  }

  function candidateInputs() {
    const selectors = [
      'input[name="submittedProblemCode"]',
      'input[name="problemCode"]',
      'input[name*="problem"][type="text" i]',
      'input[id*="problem"][type="text" i]',
      'input[placeholder*="problem code" i]',
      'input[aria-label*="problem" i]'
    ];

    const seen = new Set();
    const candidates = [];

    for (const selector of selectors) {
      for (const input of document.querySelectorAll(selector)) {
        if (!seen.has(input)) {
          seen.add(input);
          candidates.push(input);
        }
      }
    }

    for (const input of document.querySelectorAll('form input[type="text"], form input:not([type])')) {
      const text = [
        input.name,
        input.id,
        input.placeholder,
        input.getAttribute("aria-label")
      ].join(" ").toLowerCase();

      if (text.includes("problem") && !seen.has(input)) {
        seen.add(input);
        candidates.push(input);
      }
    }

    return candidates;
  }

  function findProblemInput() {
    const direct = candidateInputs().find((input) => !input.disabled && !input.readOnly);
    if (direct) {
      return direct;
    }

    const rows = Array.from(document.querySelectorAll("tr, p, div"));
    for (const row of rows) {
      const labelText = row.textContent.replace(/\s+/g, " ").trim().toLowerCase();
      if (!/^problem\s*:/.test(labelText)) {
        continue;
      }

      const input = row.querySelector('input[type="text"], input:not([type])');
      if (input && !input.disabled && !input.readOnly) {
        return input;
      }
    }

    return null;
  }

  function setInputValue(input, value) {
    const prototype = Object.getPrototypeOf(input);
    const descriptor = Object.getOwnPropertyDescriptor(prototype, "value");

    if (descriptor && descriptor.set) {
      descriptor.set.call(input, value);
    } else {
      input.value = value;
    }

    input.dispatchEvent(new Event("input", { bubbles: true }));
    input.dispatchEvent(new Event("change", { bubbles: true }));
  }

  function shouldUseStoredProblem(submitPage, problem) {
    if (!problem || !problem.code) {
      return false;
    }

    return !submitPage.contestId || !problem.contestId || submitPage.contestId === problem.contestId;
  }

  async function autofillSubmitPage() {
    const submitPage = core.detectSubmitPage(window.location.href);
    if (!submitPage) {
      return;
    }

    const state = await readState();
    if (!state.enabled) {
      return;
    }

    const codeFromUrl = core.detectProblemCodeFromSearch(window.location.href);
    const storedProblem = state.lastProblem;
    const code = codeFromUrl || (shouldUseStoredProblem(submitPage, storedProblem) ? storedProblem.code : "");

    if (!code) {
      return;
    }

    const input = findProblemInput();
    if (!input || input.value.trim()) {
      return;
    }

    setInputValue(input, code);
  }

  let scheduled = false;
  function scheduleAutofill() {
    if (scheduled) {
      return;
    }

    scheduled = true;
    window.setTimeout(() => {
      scheduled = false;
      autofillSubmitPage();
    }, 150);
  }

  async function init() {
    await rememberCurrentProblem();
    await autofillSubmitPage();

    if (core.detectSubmitPage(window.location.href)) {
      const observer = new MutationObserver(scheduleAutofill);
      observer.observe(document.documentElement, {
        childList: true,
        subtree: true
      });
    }
  }

  init();
})();
