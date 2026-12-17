// node tools/demo/test-expand.mjs: checks that the demo's typing follows the app's rules.
import "./typos.js";
import "./expand.js";
const at = new Date(2026, 11, 7, 9, 5);
// Types a string one character at a time, as the demo does.
function type(s) {
  let t = "", caret = 0;
  for (const ch of s) {
    t = t.slice(0, caret) + ch + t.slice(caret); caret++;
    const r = UltraExpand.expand(t.slice(0, caret), at);
    if (r) { t = t.slice(0, r.from) + r.text + t.slice(caret); caret = r.from + r.text.length - r.back; }
  }
  return t;
}
const cases = [
  ["btw ", "by the way "], ["BTW.", "by the way."], ["xbtw ", "xbtw "], ["btw", "btw"],
  [";date", "2026-12-07"], ["on;time", "on09:05"], [";mailSam", "Hi Sam,\n\nThanks,\n"],
  ["teh ", "the "], ["Teh ", "The "], ["TEH ", "THE "], ["tEh ", "tEh "], ["alot ", "a lot "], ["Dont,", "Don't,"], ["breteh ", "breteh "],
  ["=12*7=", "84"], ["=200*15%=", "30"], ["=2^3^2=", "512"], ["=1/4=", "0.25"], ["=10/3=", "3.3333333333"], ["=(2+3)x4=", "20"],
  ["=0.1+0.2=", "0.3"], ["=-5+5=", "0"], ["=100+20=", "120"], ["=1/0=", "=1/0="], ["=5=", "=5="], ["a=1+2=", "a=1+2="], ["=1 + 2=", "=1 + 2="], ["=abc=", "=abc="],
  ["Teh parcel left on ;date, btw. It has =12*8= boxes.", "The parcel left on 2026-12-07, by the way. It has 96 boxes."],
];
let bad = 0;
for (const [typed, want] of cases) { const got = type(typed); if (got !== want) { bad++; console.log("FAIL", JSON.stringify({ typed, want, got })); } }
console.log(cases.length - bad + " of " + cases.length + " passed");
process.exit(bad ? 1 : 0);
