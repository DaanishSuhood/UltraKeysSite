// What UltraKeys does to text as it is typed, for the demo. The rules are the app's own: lib/Bindings.ahk and
// lib/AutoCorrect.ahk (abbreviations and typos), lib/Calc.ahk (sums). No page code here, so Node can test it.
globalThis.UltraExpand = (function () {
  const ENDS = "-()[]{}:;'\"/\\,.?!\n \t"; // the keys that end an abbreviation
  const two = (n) => String(n).padStart(2, "0");

  // Snippets the app starts with. Instant ones don't wait for an ending key; "|" is where the caret ends up.
  const INSTANT = {
    ";date": (d) => d.getFullYear() + "-" + two(d.getMonth() + 1) + "-" + two(d.getDate()),
    ";time": (d) => two(d.getHours()) + ":" + two(d.getMinutes()),
    ";mail": () => "Hi |,\n\nThanks,\n",
  };
  const WORDS = { btw: "by the way" };

  // ---------- Sums: =12*7= ----------

  function sum(expr) {
    const s = expr.replace(/[x×]/gi, "*").replace(/÷/g, "/");
    if (!/^[0-9.+\-*/^%()]+$/.test(s)) return "";
    let i = 0, ops = 0;
    const fail = () => { throw new Error("not a sum"); };
    function add() {
      let v = term();
      while (s[i] === "+" || s[i] === "-") { const c = s[i++]; ops++; const r = term(); v = c === "+" ? v + r : v - r; }
      return v;
    }
    function term() {
      let v = power();
      while (s[i] === "*" || s[i] === "/") {
        const c = s[i++]; ops++;
        const r = power();
        if (c === "/" && r === 0) fail();
        v = c === "*" ? v * r : v / r;
      }
      return v;
    }
    function power() { // right to left: 2^3^2 is 2^9
      const v = unary();
      if (s[i] !== "^") return v;
      i++; ops++;
      return Math.pow(v, power());
    }
    function unary() {
      if (s[i] === "-") { i++; return -unary(); }
      if (s[i] === "+") { i++; return unary(); }
      let v = atom();
      while (s[i] === "%") { i++; ops++; v /= 100; }
      return v;
    }
    function atom() {
      if (s[i] === "(") { i++; const v = add(); if (s[i++] !== ")") fail(); return v; }
      const m = /^(\d+\.?\d*|\.\d+)/.exec(s.slice(i)) || fail();
      i += m[0].length;
      return Number(m[0]);
    }
    try {
      const v = add();
      if (i < s.length || !ops || !Number.isFinite(v)) return "";
      // Past 2^53 a browser's numbers round off where the app's don't, so leave those alone.
      if (Math.abs(v) > Number.MAX_SAFE_INTEGER) return "";
      const t = v.toFixed(10).replace(/\.?0+$/, "");
      return t === "-0" ? "0" : t;
    } catch { return ""; }
  }

  // ---------- Typos ----------

  function fix(word) {
    const typos = globalThis.UltraTypos, right = typos.get(word.toLowerCase());
    if (!right) return "";
    const first = (t) => t[0].toUpperCase() + t.slice(1), low = word.toLowerCase();
    if (word === low) return right;
    if (word === first(low)) return first(right);
    return word === low.toUpperCase() ? right.toUpperCase() : "";
  }

  // text: everything before the caret, its last character just typed. Returns what to replace, or null:
  // {from: where it starts, text: what goes there, back: how far the caret steps back, was, now}.
  function expand(text, now) {
    const last = text.slice(-1);
    if (last === "=") {
      const m = /(?:^|[^\w)\].=])(=([^=\s]{1,50})=)$/.exec(text.slice(-60));
      const answer = m && sum(m[2]);
      if (answer) return { from: text.length - m[1].length, text: answer, back: 0, was: m[1], now: answer };
    }
    for (const abbr in INSTANT) {
      if (!text.toLowerCase().endsWith(abbr)) continue;
      const parts = INSTANT[abbr](now || new Date()).split("|"), out = parts.join("");
      return { from: text.length - abbr.length, text: out, back: (parts[1] || "").length, was: abbr,
        now: parts.length > 1 ? "a short email" : out };
    }
    if (!ENDS.includes(last)) return null;
    const m = /(?:^|[^\p{L}\p{N}])([\p{L}\p{N}]+)$/u.exec(text.slice(0, -1).slice(-40));
    if (!m) return null;
    const word = m[1], out = WORDS[word.toLowerCase()] || fix(word);
    if (!out) return null;
    return { from: text.length - 1 - word.length, text: out + last, back: 0, was: word, now: out };
  }

  return { expand, sum };
})();
