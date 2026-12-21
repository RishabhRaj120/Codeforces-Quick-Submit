(function exposeCore(root) {
  "use strict";

  const DEFAULT_ORIGIN = "https://codeforces.com";
  const PROBLEM_CODE_RE = /^(\d+)([A-Z0-9]+)$/;

  function toUrl(input) {
    try {
      return new URL(String(input), DEFAULT_ORIGIN);
    } catch (_error) {
      return null;
    }
  }

  function isCodeforcesHost(hostname) {
    const host = String(hostname || "").toLowerCase();
    return host === "codeforces.com" || host.endsWith(".codeforces.com");
  }

  function cleanProblemIndex(index) {
    let raw = String(index || "");
    try {
      raw = decodeURIComponent(raw);
    } catch (_error) {
      // Keep raw string if it contains malformed percent-encoding.
    }
    return raw.replace(/[^a-z0-9]/gi, "").toUpperCase();
  }

  function cleanProblemCode(code) {
    let raw = String(code || "");
    try {
      raw = decodeURIComponent(raw);
    } catch (_error) {
      // Keep raw string if it contains malformed percent-encoding.
    }
    return raw.replace(/[^a-z0-9]/gi, "").toUpperCase();
  }

  function buildProblemCode(contestId, index) {
    const cleanContestId = String(contestId || "").replace(/\D/g, "");
    const cleanIndex = cleanProblemIndex(index);
    if (!cleanContestId || !cleanIndex) {
      return "";
    }
    return `${cleanContestId}${cleanIndex}`;
  }

  function parseProblemCode(code) {
    const cleaned = cleanProblemCode(code);
    const match = cleaned.match(PROBLEM_CODE_RE);
    if (!match) {
      return null;
    }
    return {
      code: cleaned,
      contestId: match[1],
      index: match[2]
    };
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
      if (!value) {
        continue;
      }
      const parsed = parseProblemCode(value);
      if (parsed) {
        return parsed.code;
      }
    }

    return "";
  }

  function canonicalizeProblemUrl(input) {
    const url = toUrl(input);
    if (!url || !isCodeforcesHost(url.hostname)) {
      return "";
    }
    url.hash = "";
    url.searchParams.delete("cfqsProblem");
    return url.href;
  }

  function shouldUseProblemForSubmitPage(submitPage, problem) {
    if (!submitPage || !problem || !problem.code) {
      return false;
    }

    if (submitPage.kind === "problemset") {
      return problem.kind !== "gym" && problem.kind !== "group";
    }

    if (submitPage.kind === "group") {
      if (problem.kind !== "group") {
        return false;
      }
      if (submitPage.groupId && problem.groupId && submitPage.groupId.toLowerCase() !== problem.groupId.toLowerCase()) {
        return false;
      }
      return !submitPage.contestId || !problem.contestId || submitPage.contestId === problem.contestId;
    }

    if (submitPage.kind === "gym") {
      if (problem.kind !== "gym") {
        return false;
      }
      return !submitPage.contestId || !problem.contestId || submitPage.contestId === problem.contestId;
    }

    // contest submit page: allow contest and problemset problems from the same contestId
    if (problem.kind === "gym" || problem.kind === "group") {
      return false;
    }
    return !submitPage.contestId || !problem.contestId || submitPage.contestId === problem.contestId;
  }

  function isCodeValidForSubmitPage(code, submitPage) {
    const parsed = parseProblemCode(code);
    if (!parsed) {
      return false;
    }
    if (!submitPage || !submitPage.contestId) {
      return true;
    }
    return parsed.contestId === submitPage.contestId;
  }

  function extractProblemIndex(code, contestId) {
    const parsed = parseProblemCode(code);
    if (!parsed) {
      return "";
    }
    if (contestId && parsed.contestId !== String(contestId)) {
      return "";
    }
    return parsed.index;
  }

  function buildSubmitUrl(problem, origin) {
    if (!problem || !problem.code) {
      return "";
    }

    let baseOrigin = DEFAULT_ORIGIN;
    if (origin) {
      const parsedOrigin = toUrl(origin);
      if (parsedOrigin && isCodeforcesHost(parsedOrigin.hostname)) {
        baseOrigin = parsedOrigin.origin;
      }
    }

    let path = "/problemset/submit";
    if (problem.kind === "group" && problem.groupId && problem.contestId) {
      path = `/group/${encodeURIComponent(problem.groupId)}/contest/${encodeURIComponent(problem.contestId)}/submit`;
    } else if (problem.kind === "gym" && problem.contestId) {
      path = `/gym/${encodeURIComponent(problem.contestId)}/submit`;
    } else if (problem.kind === "contest" && problem.contestId) {
      path = `/contest/${encodeURIComponent(problem.contestId)}/submit`;
    }

    const url = new URL(path, baseOrigin);
    url.searchParams.set("cfqsProblem", cleanProblemCode(problem.code));
    return url.href;
  }

  const api = {
    buildProblemCode,
    buildSubmitUrl,
    canonicalizeProblemUrl,
    cleanProblemCode,
    cleanProblemIndex,
    detectProblemCodeFromSearch,
    detectProblemFromUrl,
    detectSubmitPage,
    extractProblemIndex,
    isCodeValidForSubmitPage,
    isCodeforcesHost,
    parseProblemCode,
    shouldUseProblemForSubmitPage
  };

  root.CFQuickSubmitCore = api;

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
})(typeof globalThis !== "undefined" ? globalThis : window);
