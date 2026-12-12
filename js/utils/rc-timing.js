// rc-timing.js - Tính thời gian nạp/xả RC, mạch 555 và dao động cổng logic.
// Không đụng DOM. Đơn vị SI: ohm, farad, volt, giây, hertz.
// Định dạng số hiển thị: dùng formatSI/formatTime/formatFreq trong ./units.js.

/** ln 2 ~ 0,693 (giáo trình làm tròn 0,7). */
export const LN2 = Math.LN2;
/** ln 3 ~ 1,099 (giáo trình làm tròn 1,1). */
export const LN3 = Math.log(3);

/**
 * Thời gian để điện áp tụ đi từ vStart tới vEnd khi đang tiến về vTarget.
 * t = RC * ln((vTarget - vStart) / (vTarget - vEnd)).
 * Trả NaN nếu vEnd không nằm giữa vStart và vTarget (không bao giờ đạt tới).
 */
export function rcTime(R, C, vStart, vEnd, vTarget) {
  const ratio = (vTarget - vStart) / (vTarget - vEnd);
  if (!(ratio > 0) || !isFinite(ratio)) return NaN;
  return R * C * Math.log(ratio);
}

/** Điện áp tụ sau thời gian t: v = vTarget + (vStart - vTarget) * e^(-t/RC). */
export function rcVoltage(t, R, C, vStart, vTarget) {
  return vTarget + (vStart - vTarget) * Math.exp(-t / (R * C));
}

/** Gói tH, tL thành {tH, tL, T, f, D}. D là tỉ lệ 0..1 (nhân 100 để ra %). */
function wave(tH, tL) {
  const T = tH + tL;
  return { tH, tL, T, f: 1 / T, D: tH / T };
}

/**
 * 555 astable.
 * Không diode: tH = ln2*(R1+R2)*C, tL = ln2*R2*C.
 * Có diode song song R2: tH = ln2*R1*C, tL = ln2*R2*C.
 */
export function astable555(R1, R2, C, { diode = false } = {}) {
  const tH = LN2 * (diode ? R1 : R1 + R2) * C;
  const tL = LN2 * R2 * C;
  return wave(tH, tL);
}

/** Chu kỳ đầu của astable555 dài hơn: tụ nạp từ 0 V -> tH,đầu = ln3*(R1+R2)*C (hoặc ln3*... khi 0->2/3 Vcc). */
export function astable555FirstHigh(R1, R2, C, { diode = false } = {}) {
  return LN3 * (diode ? R1 : R1 + R2) * C;
}

/**
 * Thiết kế 555 astable từ f (Hz), D (0..1) và C (F).
 * Không diode: cần D > 0.5 -> R2 = tL/(ln2*C), R1 = tH/(ln2*C) - R2.
 * Có diode: R1 = tH/(ln2*C), R2 = tL/(ln2*C) (mọi 0 < D < 1).
 * Trả {R1, R2} hoặc {error}.
 */
export function design555(f, D, C, { diode = false } = {}) {
  if (!(f > 0) || !(C > 0)) return { error: "f và C phải > 0" };
  if (!(D > 0 && D < 1)) return { error: "D phải nằm trong khoảng (0, 1)" };
  if (!diode && D <= 0.5) {
    return { error: "Mạch cơ bản không đạt được D ≤ 50% - bật diode" };
  }
  const T = 1 / f;
  const tH = D * T;
  const tL = T - tH;
  const R2 = tL / (LN2 * C);
  const R1 = diode ? tH / (LN2 * C) : tH / (LN2 * C) - R2;
  return { R1, R2 };
}

/** 555 monostable: độ rộng xung tW = ln3 * R * C (~1,1RC). */
export function mono555(R, C) {
  return { tW: LN3 * R * C };
}

/**
 * Dao động cổng NOT Schmitt (R từ ngõ ra về ngõ vào, C từ ngõ vào xuống GND).
 * VIH = ngưỡng trên (VT+), VIL = ngưỡng dưới (VT-); VOL mặc định 0 V.
 * tH: tụ nạp VIL -> VIH, đích VOH.  tL: tụ xả VIH -> VIL, đích VOL.
 */
export function gateOscillator({ R, C, VOH, VOL = 0, VIL, VIH }) {
  const tH = rcTime(R, C, VIL, VIH, VOH);
  const tL = rcTime(R, C, VIH, VIL, VOL);
  return wave(tH, tL);
}

/** Công thức thực hành của giáo trình: f ~ 1/(1,2*R*C) (chỉ là ước lượng). */
export function gateOscillatorRule(R, C) {
  return 1 / (1.2 * R * C);
}

/** Dao động vòng n cổng NOT (n lẻ), trễ tp mỗi cổng: T = 2*n*tp, D = 50%. */
export function ringOscillator(n, tp) {
  if (!Number.isInteger(n) || n < 1 || n % 2 === 0) {
    return { error: "n phải là số lẻ - n chẵn thì mạch đứng yên" };
  }
  return wave(n * tp, n * tp);
}
