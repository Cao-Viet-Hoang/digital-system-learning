// Pure arithmetic helpers for Chapter 5 (binary / hex / BCD arithmetic).
// No DOM here: every function returns plain data so lessons and widgets can
// show the intermediate steps themselves.
//
// Conventions
//  - Bit strings are written MSB first ("1011" = 11). Bit 0 is the LSB (rightmost).
//  - Arrays indexed by bit/column are LSB first: carries[0] belongs to bit 0.
//  - Inputs a, b may be integers or bit strings (spaces allowed).

const pow2 = (n) => 2 ** n;

function toInt(x) {
  if (typeof x === "string") {
    const s = x.replace(/[\s_.]/g, "");
    return s === "" ? 0 : parseInt(s, 2);
  }
  return x;
}

// Integer -> n-bit string (value is wrapped modulo 2^n).
function toBits(v, n) {
  const m = pow2(n);
  return (((v % m) + m) % m).toString(2).padStart(n, "0");
}

function bitAt(v, i) {
  return Math.floor(v / pow2(i)) % 2;
}

// ---------------------------------------------------------------- add / sub

// n-bit addition a + b + cin.
// carries[i] = carry OUT of bit i (so the carry INTO bit i is carries[i-1], or cin for i = 0).
// overflow = carries[n-1] XOR carries[n-2] (signed overflow; for n = 1 uses cin).
// sum/bits = the n-bit result; unsigned/signed = how that n-bit result reads;
// total = true unsigned sum including the final carry (cout * 2^n + sum).
export function addBits(a, b, n, cin = 0) {
  const A = toInt(a), B = toInt(b);
  const carries = [];
  const carryIn = [];
  const out = [];
  let c = cin ? 1 : 0;
  for (let i = 0; i < n; i++) {
    carryIn.push(c);
    const s = bitAt(A, i) + bitAt(B, i) + c;
    out.push(s % 2);
    c = s >> 1;
    carries.push(c);
  }
  const bits = out.slice().reverse().join("");
  const sum = parseInt(bits, 2);
  const cout = carries[n - 1];
  const overflow = cout ^ (n >= 2 ? carries[n - 2] : (cin ? 1 : 0));
  return {
    sum,
    bits,
    carries,
    carryIn,
    cout,
    overflow,
    unsigned: sum,
    signed: fromTwos(bits),
    total: cout * pow2(n) + sum,
  };
}

// n-bit subtraction a - b - bin.
// borrows[i] = borrow OUT of bit i (needed from the bit on the left).
// bout = final borrow: 1 means a < b + bin (unsigned result is negative).
export function subBits(a, b, n, bin = 0) {
  const A = toInt(a), B = toInt(b);
  const borrows = [];
  const borrowIn = [];
  const out = [];
  let br = bin ? 1 : 0;
  for (let i = 0; i < n; i++) {
    borrowIn.push(br);
    let d = bitAt(A, i) - bitAt(B, i) - br;
    br = 0;
    if (d < 0) { d += 2; br = 1; }
    out.push(d);
    borrows.push(br);
  }
  const bits = out.slice().reverse().join("");
  const diff = parseInt(bits, 2);
  const bout = borrows[n - 1];
  return { diff, bits, borrows, borrowIn, bout, unsigned: diff, signed: fromTwos(bits) };
}

// ------------------------------------------------------- signed number codes

// Value -> n-bit two's complement string, or null if it does not fit (-2^(n-1) .. 2^(n-1)-1).
export function toTwos(value, n) {
  if (value < -pow2(n - 1) || value > pow2(n - 1) - 1) return null;
  return toBits(value, n);
}

// Two's complement bit string -> signed integer.
export function fromTwos(bitsStr) {
  const s = String(bitsStr).replace(/\s/g, "");
  const n = s.length;
  const u = parseInt(s, 2);
  return s[0] === "1" ? u - pow2(n) : u;
}

// Value -> n-bit sign-magnitude string, or null if |value| > 2^(n-1)-1.
export function toSignMagnitude(value, n) {
  const mag = Math.abs(value);
  if (mag > pow2(n - 1) - 1) return null;
  return (value < 0 ? "1" : "0") + (n > 1 ? mag.toString(2).padStart(n - 1, "0") : "");
}

// Value -> n-bit one's complement string, or null if |value| > 2^(n-1)-1.
export function toOnes(value, n) {
  const mag = Math.abs(value);
  if (mag > pow2(n - 1) - 1) return null;
  const pos = toBits(mag, n);
  if (value >= 0) return pos;
  return pos.split("").map((c) => (c === "1" ? "0" : "1")).join("");
}

// Read one bit pattern four ways. negZero = true when the pattern is "-0"
// in sign-magnitude / one's complement (1000.. or 1111..).
export function interpretBits(bitsStr) {
  const s = String(bitsStr).replace(/\s/g, "");
  const n = s.length;
  const unsigned = parseInt(s, 2);
  const neg = s[0] === "1";
  const mag = n > 1 ? parseInt(s.slice(1), 2) : 0;
  const signMag = neg ? -mag : mag;
  const ones = neg ? -(pow2(n) - 1 - unsigned) : unsigned;
  const norm = (x) => (x === 0 ? 0 : x);
  return {
    unsigned,
    signMag: norm(signMag),
    ones: norm(ones),
    twos: fromTwos(s),
    negZero: neg && (signMag === 0 || ones === 0),
  };
}

// ------------------------------------------------------------- multiplication

// Shift-and-add multiplication of two n-bit numbers (result has 2n bits).
// partials[i] = { qBit, shift: i, value, bits } : the partial product for multiplier bit q_i
//   (bits is the 2n-bit string; value = m * 2^i when q_i = 1, else 0).
// running[i] = { value, bits } : accumulated sum after adding partials[0..i].
export function multiplySteps(m, q, n) {
  const M = toInt(m), Q = toInt(q);
  const partials = [];
  const running = [];
  let acc = 0;
  for (let i = 0; i < n; i++) {
    const qBit = bitAt(Q, i);
    const value = qBit ? M * pow2(i) : 0;
    acc += value;
    partials.push({ qBit, shift: i, value, bits: toBits(value, 2 * n) });
    running.push({ value: acc, bits: toBits(acc, 2 * n) });
  }
  return { partials, running, product: acc, productBits: toBits(acc, 2 * n) };
}

// ------------------------------------------------------------------- division

// Long division, binary style. One step per dividend bit (phase "int"), then fracBits
// extra steps that bring down 0 after the binary point (phase "frac").
// step = { broughtBit, current, ge, qBit, remainder, phase }
//   current   = value of the working part before comparing (previous remainder * 2 + brought bit)
//   ge        = current >= divisor
//   remainder = what is left after the (optional) subtraction
// Returns { steps, quotient, remainder, quotientBits, fracBits, quotientBinary, value, finalRemainder }
//   quotient/remainder are the integer part results (dividend = quotient*divisor + remainder).
export function longDivisionSteps(dividend, divisor, fracBits = 0) {
  const D = toInt(dividend), V = toInt(divisor);
  if (!(V > 0)) throw new RangeError("divisor must be > 0");
  const bits = D.toString(2);
  const steps = [];
  let rem = 0;
  const qInt = [];
  const qFrac = [];
  for (let i = 0; i < bits.length; i++) {
    const bit = Number(bits[i]);
    const current = rem * 2 + bit;
    const ge = current >= V;
    rem = ge ? current - V : current;
    qInt.push(ge ? 1 : 0);
    steps.push({ broughtBit: bit, current, ge, qBit: ge ? 1 : 0, remainder: rem, phase: "int" });
  }
  const intRemainder = rem;
  for (let i = 0; i < fracBits; i++) {
    const current = rem * 2;
    const ge = current >= V;
    rem = ge ? current - V : current;
    qFrac.push(ge ? 1 : 0);
    steps.push({ broughtBit: 0, current, ge, qBit: ge ? 1 : 0, remainder: rem, phase: "frac" });
  }
  const quotientBits = qInt.join("").replace(/^0+(?=.)/, "");
  const frac = qFrac.join("");
  return {
    steps,
    quotient: Math.floor(D / V),
    remainder: intRemainder,
    quotientBits,
    fracBits: frac,
    quotientBinary: frac ? `${quotientBits}.${frac}` : quotientBits,
    value: parseInt(quotientBits, 2) + (frac ? parseInt(frac, 2) / pow2(frac.length) : 0),
    finalRemainder: rem,
  };
}

// ---------------------------------------------------------------- double dabble

// Binary -> BCD by "shift left, then add 3 to every digit >= 5" (textbook order:
// shift first, then check; no check after the last shift).
// Returns rows (initial all-zero register is not included; start from digits = 0, rest = all bits):
//   { action: "shift", digits: [hundreds, tens, units] (integers 0..15), rest, over5: [bool...] }
//   { action: "add3",  digits, rest }   (only after a shift that left some digit >= 5, never after the last shift)
// rest = binary bits still waiting to be shifted in (string, "" after the last shift).
// digitCount defaults to the number of decimal digits of 2^nBits - 1 (8 bits -> 3).
export function doubleDabbleSteps(value, nBits, digitCount) {
  if (value < 0 || value >= pow2(nBits)) throw new RangeError("value does not fit in nBits");
  const bits = toBits(value, nBits);
  const count = digitCount || String(pow2(nBits) - 1).length;
  const digits = new Array(count).fill(0);
  const rows = [];
  for (let k = 1; k <= nBits; k++) {
    let carry = Number(bits[k - 1]);
    for (let j = count - 1; j >= 0; j--) {
      const v = digits[j] * 2 + carry;
      digits[j] = v % 16;
      carry = v >> 4;
    }
    const rest = bits.slice(k);
    const over5 = digits.map((d) => d >= 5);
    rows.push({ action: "shift", digits: digits.slice(), rest, over5 });
    if (k < nBits && over5.some(Boolean)) {
      for (let j = 0; j < count; j++) if (over5[j]) digits[j] += 3;
      rows.push({ action: "add3", digits: digits.slice(), rest });
    }
  }
  return rows;
}

// ------------------------------------------------- column arithmetic (base 10/16)

const DIGIT_CHARS = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const digitVal = (ch) => parseInt(ch, 36);
const digitChar = (v) => DIGIT_CHARS[v];

// Add several numbers (strings of digits in `base`, e.g. "3A7") column by column.
// columns (LSB first) = { digits: [values of this column, in operand order], carryIn, total, digit, carryOut }
//   total = sum of digits + carryIn; digit = total % base; carryOut = floor(total / base) (can be > 1).
// Extra columns with digits = [] are appended while a carry is left over.
// Returns { columns, result, value }.
export function addDigits(operands, base) {
  const ops = operands.map((s) => String(s).replace(/\s/g, "").toUpperCase());
  const width = Math.max(...ops.map((s) => s.length));
  const columns = [];
  let carry = 0;
  for (let i = 0; i < width || carry > 0; i++) {
    const digits = ops
      .map((s) => (i < s.length ? digitVal(s[s.length - 1 - i]) : null))
      .filter((d) => d !== null);
    const carryIn = carry;
    const total = digits.reduce((x, y) => x + y, 0) + carryIn;
    carry = Math.floor(total / base);
    columns.push({ digits, carryIn, total, digit: digitChar(total % base), carryOut: carry });
  }
  const result = columns.map((c) => c.digit).reverse().join("");
  const value = ops.reduce((acc, s) => acc + parseInt(s, base), 0);
  return { columns, result, value };
}

// Subtract b from a column by column (digits in `base`).
// columns (LSB first) = { a, b, borrowIn, raw, digit, borrowOut }
//   raw = a - b - borrowIn; if raw < 0 the column borrows: digit = raw + base, borrowOut = 1.
// bout = 1 means a < b; result digits are then base^len - |a - b| (value gives the true signed difference).
export function subDigits(a, b, base) {
  const A = String(a).replace(/\s/g, "").toUpperCase();
  const B = String(b).replace(/\s/g, "").toUpperCase();
  const width = Math.max(A.length, B.length);
  const columns = [];
  let br = 0;
  for (let i = 0; i < width; i++) {
    const da = i < A.length ? digitVal(A[A.length - 1 - i]) : 0;
    const db = i < B.length ? digitVal(B[B.length - 1 - i]) : 0;
    const borrowIn = br;
    const raw = da - db - borrowIn;
    br = raw < 0 ? 1 : 0;
    const d = raw < 0 ? raw + base : raw;
    columns.push({ a: da, b: db, borrowIn, raw, digit: digitChar(d), borrowOut: br });
  }
  const result = columns.map((c) => c.digit).reverse().join("");
  return {
    columns,
    result,
    bout: br,
    negative: br === 1,
    value: parseInt(A, base) - parseInt(B, base),
  };
}

// ------------------------------------------------------------------------ BCD

// One BCD digit addition (a, b in 0..9, cin 0/1) as in the textbook BCD adder.
// raw = binary sum a + b + cin (0..19) = C_O P3P2P1P0; V = C_O + P3P2 + P3P1.
// corrected = final 4-bit digit (P + 0VV0); carry = V = BCD carry to the next digit.
// terms = which parts of V are on (for lamps).
export function bcdAddDigit(a, b, cin = 0) {
  const raw = a + b + (cin ? 1 : 0);
  const cout = raw >= 16 ? 1 : 0;
  const P = raw % 16;
  const p3 = (P >> 3) & 1, p2 = (P >> 2) & 1, p1 = (P >> 1) & 1;
  const terms = { cout, p3p2: p3 & p2, p3p1: p3 & p1 };
  const V = cout | terms.p3p2 | terms.p3p1;
  const corrected = (P + (V ? 6 : 0)) % 16;
  return { raw, cout, P, V, corrected, carry: V, terms };
}

// BCD subtraction a - b with `digits` decimal digits (a, b integers 0 .. 10^digits - 1).
// Returns steps LSB first: { aDigit, bDigit, borrowIn, raw, borrow, corrected, looksValid, warn }
//   raw = 4-bit binary result (0..15) of aDigit - bDigit - borrowIn;
//   borrow = borrow out of this group; corrected = raw - 0110 when borrow (else raw);
//   looksValid = raw <= 9; warn = looksValid && borrow (raw looks fine but still must be corrected).
// The last step's borrow is the final borrow (1 = a < b, result is the ten's complement).
export function bcdSubSteps(a, b, digits) {
  const sa = String(a).padStart(digits, "0");
  const sb = String(b).padStart(digits, "0");
  const steps = [];
  let br = 0;
  for (let i = 0; i < digits; i++) {
    const aDigit = Number(sa[sa.length - 1 - i]);
    const bDigit = Number(sb[sb.length - 1 - i]);
    const borrowIn = br;
    let r = aDigit - bDigit - borrowIn;
    br = 0;
    if (r < 0) { r += 16; br = 1; }
    const corrected = br ? r - 6 : r;
    steps.push({
      aDigit, bDigit, borrowIn,
      raw: r,
      borrow: br,
      corrected,
      looksValid: r <= 9,
      warn: r <= 9 && br === 1,
    });
  }
  return steps;
}
