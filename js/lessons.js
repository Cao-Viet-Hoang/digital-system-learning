// Central lesson registry. Add new lessons by importing and pushing here.
import lesson01 from "./lessons/01-analog-vs-digital.js";
import lesson02 from "./lessons/02-mixed-systems.js";
import lesson03 from "./lessons/03-binary-numbers.js";
import lesson04 from "./lessons/04-logic-levels.js";
import lesson05 from "./lessons/05-digital-waveforms.js";
import lesson06 from "./lessons/06-decimal.js";
import lesson07 from "./lessons/07-binary-system.js";
import lesson08 from "./lessons/08-hexadecimal.js";
import lesson09 from "./lessons/09-base-conversion.js";
import lesson10 from "./lessons/10-bcd.js";
import lesson11 from "./lessons/11-gray-code.js";
import lesson12 from "./lessons/12-ascii.js";
import lesson13 from "./lessons/13-basic-gates.js";
import lesson14 from "./lessons/14-derived-gates.js";
import lesson15 from "./lessons/15-logic-circuits.js";
import lesson16 from "./lessons/16-boolean-theorems.js";
import lesson17 from "./lessons/17-universal-gates.js";
import lesson18 from "./lessons/18-combinational-design.js";
import lesson19 from "./lessons/19-karnaugh-build.js";
import lesson20 from "./lessons/20-karnaugh-sop.js";
import lesson21 from "./lessons/21-karnaugh-pos.js";
import lesson22 from "./lessons/22-encoders.js";
import lesson23 from "./lessons/23-decoders.js";
import lesson24 from "./lessons/24-seven-segment-decoder.js";
import lesson25 from "./lessons/25-multiplexer.js";
import lesson26 from "./lessons/26-demultiplexer.js";
import lesson27 from "./lessons/27-mux-demux-systems.js";
import lesson28 from "./lessons/28-comparator.js";
import lesson29 from "./lessons/29-parity.js";

export const lessons = [
  lesson01,
  lesson02,
  lesson03,
  lesson04,
  lesson05,
  lesson06,
  lesson07,
  lesson08,
  lesson09,
  lesson10,
  lesson11,
  lesson12,
  lesson13,
  lesson14,
  lesson15,
  lesson16,
  lesson17,
  lesson18,
  lesson19,
  lesson20,
  lesson21,
  lesson22,
  lesson23,
  lesson24,
  lesson25,
  lesson26,
  lesson27,
  lesson28,
  lesson29,
];

export function getLesson(id) {
  return lessons.find((l) => l.id === id) || null;
}

export function getNextLesson(id) {
  const i = lessons.findIndex((l) => l.id === id);
  return i >= 0 && i < lessons.length - 1 ? lessons[i + 1] : null;
}

export function getPrevLesson(id) {
  const i = lessons.findIndex((l) => l.id === id);
  return i > 0 ? lessons[i - 1] : null;
}

export const lessonIds = lessons.map((l) => l.id);
