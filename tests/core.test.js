"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const core = require("../extension/src/core.js");

test("detectProblemFromUrl handles problemset, contest, gym, group, and mirrors", () => {
  assert.deepEqual(
    core.detectProblemFromUrl("https://codeforces.com/problemset/problem/1850/c"),
    { code: "1850C", contestId: "1850", index: "C", kind: "problemset", groupId: "" }
  );

  assert.deepEqual(
    core.detectProblemFromUrl("https://mirror.codeforces.com/contest/2000/problem/B1/"),
    { code: "2000B1", contestId: "2000", index: "B1", kind: "contest", groupId: "" }
  );

  assert.deepEqual(
    core.detectProblemFromUrl("https://codeforces.com/gym/104000/problem/F"),
    { code: "104000F", contestId: "104000", index: "F", kind: "gym", groupId: "" }
  );

  assert.deepEqual(
    core.detectProblemFromUrl("https://codeforces.com/group/AbCd123/contest/555/problem/a2"),
    { code: "555A2", contestId: "555", index: "A2", kind: "group", groupId: "AbCd123" }
  );

  assert.equal(core.detectProblemFromUrl("https://example.com/problemset/problem/1850/A"), null);
  assert.equal(core.detectProblemFromUrl("https://codeforces.com/contest/1850"), null);
});

test("detectSubmitPage identifies all submit URL formats", () => {
  assert.deepEqual(core.detectSubmitPage("https://codeforces.com/problemset/submit"), {
    kind: "problemset",
    contestId: "",
    groupId: ""
  });

  assert.deepEqual(core.detectSubmitPage("https://m1.codeforces.com/contest/1850/submit?cfqsProblem=1850A"), {
    kind: "contest",
    contestId: "1850",
    groupId: ""
  });

  assert.deepEqual(core.detectSubmitPage("https://codeforces.com/gym/104000/submit"), {
    kind: "gym",
    contestId: "104000",
    groupId: ""
  });

  assert.deepEqual(core.detectSubmitPage("https://codeforces.com/group/xyz/contest/42/submit/"), {
    kind: "group",
    contestId: "42",
    groupId: "xyz"
  });

  assert.equal(core.detectSubmitPage("https://codeforces.com/contest/1850/my"), null);
});

test("detectProblemCodeFromSearch extracts valid problem codes and ignores invalid ones", () => {
  assert.equal(core.detectProblemCodeFromSearch("https://codeforces.com/problemset/submit?cfqsProblem=1850a"), "1850A");
  assert.equal(core.detectProblemCodeFromSearch("https://codeforces.com/problemset/submit?problemCode=4-a"), "4A");
  assert.equal(core.detectProblemCodeFromSearch("https://codeforces.com/problemset/submit?problem=invalid"), "");
  assert.equal(core.detectProblemCodeFromSearch("https://codeforces.com/problemset/submit"), "");
});

test("clean helpers survive malformed percent-encoding", () => {
  assert.equal(core.cleanProblemCode("%E0%A4%A"), "E0A4A");
  assert.equal(core.cleanProblemIndex("%"), "");
});

test("shouldUseProblemForSubmitPage enforces contest, gym, and group isolation", () => {
  const contestProb = { code: "1850A", contestId: "1850", index: "A", kind: "contest", groupId: "" };
  const problemsetProb = { code: "1850A", contestId: "1850", index: "A", kind: "problemset", groupId: "" };
  const gymProb = { code: "104000B", contestId: "104000", index: "B", kind: "gym", groupId: "" };
  const groupProb = { code: "555C", contestId: "555", index: "C", kind: "group", groupId: "TeamX" };

  assert.equal(core.shouldUseProblemForSubmitPage({ kind: "problemset", contestId: "", groupId: "" }, contestProb), true);
  assert.equal(core.shouldUseProblemForSubmitPage({ kind: "problemset", contestId: "", groupId: "" }, gymProb), false);
  assert.equal(core.shouldUseProblemForSubmitPage({ kind: "problemset", contestId: "", groupId: "" }, groupProb), false);

  assert.equal(core.shouldUseProblemForSubmitPage({ kind: "contest", contestId: "1850", groupId: "" }, problemsetProb), true);
  assert.equal(core.shouldUseProblemForSubmitPage({ kind: "contest", contestId: "1999", groupId: "" }, contestProb), false);
  assert.equal(core.shouldUseProblemForSubmitPage({ kind: "contest", contestId: "104000", groupId: "" }, gymProb), false);

  assert.equal(core.shouldUseProblemForSubmitPage({ kind: "gym", contestId: "104000", groupId: "" }, gymProb), true);
  assert.equal(core.shouldUseProblemForSubmitPage({ kind: "gym", contestId: "104000", groupId: "" }, contestProb), false);

  assert.equal(core.shouldUseProblemForSubmitPage({ kind: "group", contestId: "555", groupId: "teamx" }, groupProb), true);
  assert.equal(core.shouldUseProblemForSubmitPage({ kind: "group", contestId: "555", groupId: "Other" }, groupProb), false);
});

test("isCodeValidForSubmitPage and extractProblemIndex work properly", () => {
  assert.equal(core.isCodeValidForSubmitPage("1850C1", { kind: "contest", contestId: "1850" }), true);
  assert.equal(core.isCodeValidForSubmitPage("1851C1", { kind: "contest", contestId: "1850" }), false);
  assert.equal(core.isCodeValidForSubmitPage("1851C1", { kind: "problemset", contestId: "" }), true);
  assert.equal(core.isCodeValidForSubmitPage("bad", { kind: "problemset", contestId: "" }), false);

  assert.equal(core.extractProblemIndex("1850C1", "1850"), "C1");
  assert.equal(core.extractProblemIndex("1850C1", "1851"), "");
  assert.equal(core.extractProblemIndex("1850C1", ""), "C1");
});

test("canonicalizeProblemUrl strips hash and cfqsProblem param", () => {
  assert.equal(
    core.canonicalizeProblemUrl("https://codeforces.com/problemset/problem/1850/A?locale=en&cfqsProblem=1850A#section"),
    "https://codeforces.com/problemset/problem/1850/A?locale=en"
  );
  assert.equal(core.canonicalizeProblemUrl("https://evil.example/foo"), "");
});

test("buildSubmitUrl builds correct submit links and preserves Codeforces mirrors", () => {
  assert.equal(
    core.buildSubmitUrl({ code: "1850A", contestId: "1850", kind: "problemset" }),
    "https://codeforces.com/problemset/submit?cfqsProblem=1850A"
  );
  assert.equal(
    core.buildSubmitUrl({ code: "1850A", contestId: "1850", kind: "contest" }, "https://mirror.codeforces.com"),
    "https://mirror.codeforces.com/contest/1850/submit?cfqsProblem=1850A"
  );
  assert.equal(
    core.buildSubmitUrl({ code: "104000F", contestId: "104000", kind: "gym" }),
    "https://codeforces.com/gym/104000/submit?cfqsProblem=104000F"
  );
  assert.equal(
    core.buildSubmitUrl({ code: "555A2", contestId: "555", kind: "group", groupId: "AbCd123" }),
    "https://codeforces.com/group/AbCd123/contest/555/submit?cfqsProblem=555A2"
  );
  assert.equal(
    core.buildSubmitUrl({ code: "1850A", contestId: "1850", kind: "contest" }, "https://evil.example"),
    "https://codeforces.com/contest/1850/submit?cfqsProblem=1850A"
  );
});
