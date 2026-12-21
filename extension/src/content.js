(function runContentScript() {
  "use strict";

  const STORAGE_KEY = "cfQuickSubmit";
  const BADGE_ID = "cfqs-autofill-badge";
  const OBSERVER_TIMEOUT_MS = 5000;
  const core = globalThis.CFQuickSubmitCore;

  if (!core) {
    return;
  }

  let hasAutofilled = false;
  let userEditedField = false;
  let isApplyingValue = false;
  let observer = null;
  let observerTimer = null;
  let scheduled = false;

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
        const targetSubmit = core.detectSubmitPage(url.href);
        if (!targetSubmit || !core.shouldUseProblemForSubmitPage(targetSubmit, problem)) {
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
      url: core.canonicalizeProblemUrl(window.location.href) || window.location.href,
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

  function candidateSelects() {
    const selectors = [
      'select[name="submittedProblemIndex"]',
      'select[name="submittedProblemCode"]',
      'select[name="problemCode"]',
      'select[name*="problem" i]',
      'select[id*="problem" i]',
      'select[aria-label*="problem" i]'
    ];

    const seen = new Set();
    const candidates = [];

    for (const selector of selectors) {
      for (const select of document.querySelectorAll(selector)) {
        if (!seen.has(select)) {
          seen.add(select);
          candidates.push(select);
        }
      }
    }

    return candidates;
  }

  function findProblemField() {
    const directInput = candidateInputs().find((input) => !input.disabled && !input.readOnly);
    if (directInput) {
      return { kind: "input", element: directInput };
    }

    const directSelect = candidateSelects().find((select) => !select.disabled);
    if (directSelect) {
      return { kind: "select", element: directSelect };
    }

    const rows = Array.from(document.querySelectorAll("tr, p, div"));
    for (const row of rows) {
      const labelText = row.textContent.replace(/\s+/g, " ").trim().toLowerCase();
      if (!/^problem\s*:/.test(labelText)) {
        continue;
      }

      const input = row.querySelector('input[type="text"], input:not([type])');
      if (input && !input.disabled && !input.readOnly) {
        return { kind: "input", element: input };
      }

      const select = row.querySelector("select");
      if (select && !select.disabled) {
        return { kind: "select", element: select };
      }
    }

    return null;
  }

  function attachUserEditListener(element) {
    if (element.dataset.cfqsBound === "1") {
      return;
    }
    element.dataset.cfqsBound = "1";

    const onEdit = () => {
      if (!isApplyingValue) {
        userEditedField = true;
      }
    };

    element.addEventListener("input", onEdit);
    element.addEventListener("change", onEdit);
  }

  function dispatchFieldEvents(element) {
    element.dispatchEvent(new Event("input", { bubbles: true }));
    element.dispatchEvent(new Event("change", { bubbles: true }));
  }

  function setInputValue(input, value) {
    const prototype = Object.getPrototypeOf(input);
    const descriptor = Object.getOwnPropertyDescriptor(prototype, "value");

    isApplyingValue = true;
    try {
      if (descriptor && descriptor.set) {
        descriptor.set.call(input, value);
      } else {
        input.value = value;
      }
      dispatchFieldEvents(input);
    } finally {
      isApplyingValue = false;
    }
  }

  function findMatchingOption(select, code, submitPage) {
    const options = Array.from(select.options);
    const index = core.extractProblemIndex(code, submitPage.contestId);
    const upperCode = core.cleanProblemCode(code);

    if (index) {
      const exactIndex = options.find((opt) => core.cleanProblemIndex(opt.value) === index);
      if (exactIndex) {
        return exactIndex;
      }
    }

    const exactCode = options.find((opt) => core.cleanProblemCode(opt.value) === upperCode);
    if (exactCode) {
      return exactCode;
    }

    if (index) {
      const byLabel = options.find((opt) => {
        const text = String(opt.textContent || "").trim().toUpperCase();
        return text === index || text.startsWith(`${index} -`) || text.startsWith(`${index} `);
      });
      if (byLabel) {
        return byLabel;
      }
    }

    return null;
  }

  function setSelectOption(select, option) {
    isApplyingValue = true;
    try {
      select.value = option.value;
      dispatchFieldEvents(select);
    } finally {
      isApplyingValue = false;
    }
  }

  function showAutofillBadge(target, label) {
    const existing = document.getElementById(BADGE_ID);
    if (existing) {
      existing.textContent = `Autofilled ${label}`;
      return;
    }

    const badge = document.createElement("span");
    badge.id = BADGE_ID;
    badge.textContent = `Autofilled ${label}`;
    badge.title = "Filled automatically by CF Quick Submit";
    badge.setAttribute("role", "status");
    Object.assign(badge.style, {
      display: "inline-block",
      marginLeft: "8px",
      padding: "2px 7px",
      fontSize: "11px",
      fontWeight: "600",
      lineHeight: "1.4",
      color: "#0f766e",
      background: "#ccfbf1",
      border: "1px solid #99f6e4",
      borderRadius: "999px",
      verticalAlign: "middle",
      fontFamily: "system-ui, -apple-system, sans-serif"
    });

    target.insertAdjacentElement("afterend", badge);
  }

  function stopObserver() {
    if (observer) {
      observer.disconnect();
      observer = null;
    }
    if (observerTimer) {
      window.clearTimeout(observerTimer);
      observerTimer = null;
    }
  }

  async function autofillSubmitPage() {
    if (hasAutofilled || userEditedField) {
      return;
    }

    const submitPage = core.detectSubmitPage(window.location.href);
    if (!submitPage) {
      return;
    }

    const state = await readState();
    if (!state.enabled) {
      stopObserver();
      return;
    }

    const codeFromUrl = core.detectProblemCodeFromSearch(window.location.href);
    const validUrlCode = codeFromUrl && core.isCodeValidForSubmitPage(codeFromUrl, submitPage)
      ? codeFromUrl
      : "";
    const storedProblem = state.lastProblem;
    const code = validUrlCode || (core.shouldUseProblemForSubmitPage(submitPage, storedProblem) ? storedProblem.code : "");

    if (!code) {
      return;
    }

    const field = findProblemField();
    if (!field) {
      return;
    }

    attachUserEditListener(field.element);

    if (field.kind === "input") {
      if (field.element.value.trim()) {
        hasAutofilled = true;
        stopObserver();
        return;
      }

      setInputValue(field.element, code);
      showAutofillBadge(field.element, code);
      hasAutofilled = true;
      stopObserver();
      return;
    }

    const option = findMatchingOption(field.element, code, submitPage);
    if (!option) {
      return;
    }

    const alreadySelected = field.element.value === option.value;
    if (!alreadySelected) {
      setSelectOption(field.element, option);
      const displayLabel = core.extractProblemIndex(code, submitPage.contestId) || code;
      showAutofillBadge(field.element, displayLabel);
    }

    hasAutofilled = true;
    stopObserver();
  }

  function scheduleAutofill() {
    if (scheduled || hasAutofilled || userEditedField) {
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

    const submitPage = core.detectSubmitPage(window.location.href);
    if (!submitPage) {
      return;
    }

    await autofillSubmitPage();

    if (!hasAutofilled) {
      observer = new MutationObserver(scheduleAutofill);
      observer.observe(document.documentElement, {
        childList: true,
        subtree: true
      });
      observerTimer = window.setTimeout(stopObserver, OBSERVER_TIMEOUT_MS);
    }

    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible") {
        scheduleAutofill();
      }
    });
  }

  init();
})();
