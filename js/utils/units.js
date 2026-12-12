// Number formatting / parsing with SI prefixes (units.js). No DOM.
// Spec: docs/outlines/C10-C11.md, section "(1) Helper dùng chung cần viết trước".
//
// Conventions of the project:
//   - decimal comma ("20,8 ms"), a space before the unit, prefixes p n µ m (none) k M G,
//   - `digits` = number of SIGNIFICANT digits, trailing zeros are dropped,
//   - negative numbers use the real minus sign "−" (U+2212), like the lesson text.

const PREFIXES = [
  [-12, "p"],
  [-9, "n"],
  [-6, "µ"],
  [-3, "m"],
  [0, ""],
  [3, "k"],
  [6, "M"],
  [9, "G"],
];
const MINUS = "−";

// Number -> plain decimal string with a comma, without trailing zeros.
function plain(n) {
  let s = String(n);
  if (/e/i.test(s)) s = n.toFixed(12).replace(/\.?0+$/, "");
  return s.replace(".", ",");
}

// formatSI(0.0208, "s") -> "20,8 ms"; formatSI(195, "Ω") -> "195 Ω"; formatSI(0, "V") -> "0 V".
// A unit of "" gives "4,7k" (no space, because there is nothing to separate).
export function formatSI(value, unit = "", digits = 3) {
  if (typeof value !== "number" || !Number.isFinite(value)) return "—";
  const d = Math.max(1, Math.min(15, Math.round(digits)));
  const sign = value < 0 ? MINUS : "";
  const abs = Math.abs(value);
  const tail = (prefix) => (unit ? ` ${prefix}${unit}` : prefix);
  if (abs === 0) return `0${unit ? ` ${unit}` : ""}`;
  // Round to `d` significant digits first, then choose the prefix (so 999,96 k -> "1 M", not "1000 k").
  const rounded = Number(abs.toPrecision(d));
  const exp3 = Math.floor(Math.floor(Math.log10(rounded) + 1e-12) / 3) * 3;
  const e = Math.max(-12, Math.min(9, exp3));
  const prefix = PREFIXES.find(([p]) => p === e)[1];
  const mant = Number((rounded / 10 ** e).toPrecision(d));
  return sign + plain(mant) + tail(prefix);
}

// Shortcuts.
export const formatTime = (seconds, digits = 3) => formatSI(seconds, "s", digits);
export const formatFreq = (hz, digits = 3) => formatSI(hz, "Hz", digits);

// formatPercent(0.597) -> "59,7%"; `digits` = decimals after the comma (default 1); trailing zeros dropped.
export function formatPercent(x, digits = 1) {
  if (typeof x !== "number" || !Number.isFinite(x)) return "—";
  const v = Number((x * 100).toFixed(digits));
  return `${v < 0 ? MINUS : ""}${plain(Math.abs(v))}%`;
}

const PREFIX_VALUE = { p: 1e-12, n: 1e-9, "µ": 1e-6, "μ": 1e-6, u: 1e-6, m: 1e-3, k: 1e3, K: 1e3, M: 1e6, G: 1e9 };

// parseSI("4,7k") -> 4700; parseSI("10 nF") -> 1e-8; parseSI("2.2 µ") -> 2.2e-6; invalid -> NaN.
// Accepts "," or "." as decimal separator, "u" for "µ", "e" exponents ("1e-3"), "-" or "−".
// A letter that is a prefix letter is read as a prefix ("10 m" = 10 milli); other letters are the unit.
export function parseSI(text) {
  if (typeof text === "number") return text;
  const m = String(text ?? "")
    .trim()
    .replace(/−/g, "-")
    .match(/^([+-]?\s*(?:\d+(?:[.,]\d*)?|[.,]\d+)(?:[eE][+-]?\d+)?)\s*([a-zA-Zµμ]*[^\s\d]*)$/);
  if (!m) return NaN;
  const num = Number(m[1].replace(/\s+/g, "").replace(",", "."));
  if (!Number.isFinite(num)) return NaN;
  const rest = m[2];
  if (!rest) return num;
  const first = rest[0];
  return first in PREFIX_VALUE ? num * PREFIX_VALUE[first] : num;
}
