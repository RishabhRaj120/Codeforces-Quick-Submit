(function exposeCore(root) {
  "use strict";

  function toUrl(input) {
    try {
      return new URL(String(input), "https://codeforces.com");
    } catch (_error) {
      return null;
    }
  }

  function isCodeforcesHost(hostname) {
    return hostname === "codeforces.com" || hostname.endsWith(".codeforces.com");
  }

  function cleanProblemIndex(index) {
    return decodeURIComponent(String(index || ""))
      .replace(/[^a-z0-9]/gi, "")
      .toUpperCase();
  }

  function cleanProblemCode(code) {
    return decodeURIComponent(String(code || ""))
      .replace(/[^a-z0-9]/gi, "")
      .toUpperCase();
  }

  function buildProblemCode(contestId, index) {
    const cleanContestId = String(contestId || "").replace(/\D/g, "");
    const cleanIndex = cleanProblemIndex(index);
    if (!cleanContestId || !cleanIndex) {
      return "";
    }
    return `${cleanContestId}${cleanIndex}`;
  }

  function detectProblemFromUrl(input) {
    const url = toUrl(input);
    if (!url || !isCodeforcesHost(url.hostname)) {
      return null;
    }

    const path = url.pathname.replace(/\/+$/, "");
    const patterns = [
      { kind: "problemset", re: /^\/problemset\/problem\/(\d+)\/([^/]+)$/i },
      { kind: "contest", re: /^\/contest\/(\d+)\/problem\/([^/]+)$/i },
      { kind: "gym", re: /^\/gym\/(\d+)\/problem\/([^/]+)$/i },
      { kind: "group", re: /^\/group\/([^/]+)\/contest\/(\d+)\/problem\/([^/]+)$/i, group: true }
    ];

    for (const pattern of patterns) {
      const match = path.match(pattern.re);
      if (!match) {
        continue;
      }

      const contestId = pattern.group ? match[2] : match[1];
      const index = pattern.group ? match[3] : match[2];
      const code = buildProblemCode(contestId, index);

      if (!code) {
        return null;
      }

      return {
        code,
        contestId,
        index: cleanProblemIndex(index),
        kind: pattern.kind,
        groupId: pattern.group ? match[1] : ""
      };
    }

    return null;
  }

  function detectSubmitPage(input) {
    const url = toUrl(input);
    if (!url || !isCodeforcesHost(url.hostname)) {
      return null;
    }

    const path = url.pathname.replace(/\/+$/, "");
    const patterns = [
      { kind: "problemset", re: /^\/problemset\/submit$/i },
      { kind: "contest", re: /^\/contest\/(\d+)\/submit$/i },
      { kind: "gym", re: /^\/gym\/(\d+)\/submit$/i },
      { kind: "group", re: /^\/group\/([^/]+)\/contest\/(\d+)\/submit$/i, group: true }
    ];

    for (const pattern of patterns) {
      const match = path.match(pattern.re);
      if (!match) {
        continue;
      }

      return {
        kind: pattern.kind,
        contestId: pattern.group ? match[2] : match[1] || "",
        groupId: pattern.group ? match[1] : ""
      };
    }

    return null;
  }

  function detectProblemCodeFromSearch(input) {
    const url = toUrl(input);
    if (!url) {
      return "";
    }

    const keys = [
      "cfqsProblem",
      "submittedProblemCode",
      "problemCode",
      "problem",
      "code"
    ];

    for (const key of keys) {
      const value = url.searchParams.get(key);
      const code = cleanProblemCode(value);
      if (/^\d+[A-Z0-9]+$/.test(code)) {
        return code;
      }
    }

    return "";
  }

  const api = {
    buildProblemCode,
    cleanProblemCode,
    cleanProblemIndex,
    detectProblemCodeFromSearch,
    detectProblemFromUrl,
    detectSubmitPage
  };

  root.CFQuickSubmitCore = api;

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
})(typeof globalThis !== "undefined" ? globalThis : window);
