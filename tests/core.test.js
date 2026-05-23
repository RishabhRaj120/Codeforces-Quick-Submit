const assert = require("assert");
const core = require("../extension/src/core.js");

const problemCases = [
  ["https://codeforces.com/problemset/problem/1093/A", "1093A"],
  ["https://codeforces.com/contest/1093/problem/a", "1093A"],
  ["https://codeforces.com/gym/104857/problem/B2", "104857B2"],
  ["https://codeforces.com/group/abc123/contest/2000/problem/C", "2000C"]
];

for (const [url, code] of problemCases) {
  assert.strictEqual(core.detectProblemFromUrl(url).code, code);
}

assert.strictEqual(core.detectProblemFromUrl("https://example.com/contest/1093/problem/A"), null);
assert.deepStrictEqual(core.detectSubmitPage("https://codeforces.com/problemset/submit").kind, "problemset");
assert.strictEqual(core.detectSubmitPage("https://codeforces.com/contest/1093/submit").contestId, "1093");
assert.strictEqual(core.detectProblemCodeFromSearch("https://codeforces.com/problemset/submit?cfqsProblem=1093A"), "1093A");
assert.strictEqual(core.buildProblemCode("1093", "a"), "1093A");

console.log("Core tests passed");
