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
import lesson30 from "./lessons/30-binary-addition.js";
import lesson31 from "./lessons/31-half-adder.js";
import lesson32 from "./lessons/32-full-adder.js";
import lesson33 from "./lessons/33-ripple-carry-adder.js";
import lesson34 from "./lessons/34-signed-numbers.js";
import lesson35 from "./lessons/35-twos-complement-overflow.js";
import lesson36 from "./lessons/36-binary-subtraction.js";
import lesson37 from "./lessons/37-adder-subtractor.js";
import lesson38 from "./lessons/38-binary-multiplier.js";
import lesson39 from "./lessons/39-binary-division.js";
import lesson40 from "./lessons/40-binary-bcd-conversion.js";
import lesson41 from "./lessons/41-hex-arithmetic.js";
import lesson42 from "./lessons/42-bcd-adder.js";
import lesson43 from "./lessons/43-bcd-subtraction.js";
import lesson44 from "./lessons/44-sr-latch-nand.js";
import lesson45 from "./lessons/45-gated-sr-latch.js";
import lesson46 from "./lessons/46-clock-edge-trigger.js";
import lesson47 from "./lessons/47-jk-flip-flop.js";
import lesson48 from "./lessons/48-async-preset-clear.js";
import lesson49 from "./lessons/49-characteristic-equation.js";
import lesson50 from "./lessons/50-t-flip-flop.js";
import lesson51 from "./lessons/51-d-flip-flop-latch.js";
import lesson52 from "./lessons/52-ripple-up-counter.js";
import lesson53 from "./lessons/53-ripple-down-counter.js";
import lesson54 from "./lessons/54-async-mod-counter.js";
import lesson55 from "./lessons/55-power-on-reset.js";
import lesson56 from "./lessons/56-sync-up-counter.js";
import lesson57 from "./lessons/57-sync-down-updown-counter.js";
import lesson58 from "./lessons/58-presettable-counter.js";
import lesson59 from "./lessons/59-counter-ics.js";
import lesson60 from "./lessons/60-counter-design-t-up.js";
import lesson61 from "./lessons/61-counter-design-t-down.js";
import lesson62 from "./lessons/62-mod-counter-design.js";
import lesson63 from "./lessons/63-counter-design-d.js";
import lesson64 from "./lessons/64-counter-design-jk.js";
import lesson65 from "./lessons/65-custom-sequence-counter.js";
import lesson66 from "./lessons/66-register-basics.js";
import lesson67 from "./lessons/67-siso-shift-register.js";
import lesson68 from "./lessons/68-sipo-shift-register.js";
import lesson69 from "./lessons/69-parallel-load-registers.js";
import lesson70 from "./lessons/70-bidirectional-shift-register.js";
import lesson71 from "./lessons/71-ring-counter.js";
import lesson72 from "./lessons/72-johnson-counter.js";
import lesson73 from "./lessons/73-shift-register-ics.js";
import lesson74 from "./lessons/74-logic-families-noise-margin.js";
import lesson75 from "./lessons/75-power-delay-fanout.js";
import lesson76 from "./lessons/76-cmos-gates-open-drain-tristate.js";
import lesson77 from "./lessons/77-logic-gate-oscillators.js";
import lesson78 from "./lessons/78-ic555-astable.js";
import lesson79 from "./lessons/79-monostable-one-shot.js";
import lesson80 from "./lessons/80-memory-cells-capacity.js";
import lesson81 from "./lessons/81-memory-read-write.js";
import lesson82 from "./lessons/82-sram-cell.js";
import lesson83 from "./lessons/83-async-sram.js";
import lesson84 from "./lessons/84-memory-timing.js";
import lesson85 from "./lessons/85-sync-sram-cache.js";
import lesson86 from "./lessons/86-dram-cell-refresh.js";
import lesson87 from "./lessons/87-dram-addressing.js";
import lesson88 from "./lessons/88-rom-basics.js";
import lesson89 from "./lessons/89-rom-logic-design.js";
import lesson90 from "./lessons/90-rom-internal-access.js";
import lesson91 from "./lessons/91-prom-eprom-eeprom.js";
import lesson92 from "./lessons/92-flash-memory.js";
import lesson93 from "./lessons/93-memory-word-expansion.js";
import lesson94 from "./lessons/94-memory-depth-expansion.js";
import lesson95 from "./lessons/95-dac-basics.js";
import lesson96 from "./lessons/96-dac-binary-weighted.js";
import lesson97 from "./lessons/97-dac-r2r-ladder.js";
import lesson98 from "./lessons/98-dac-mc1408-sawtooth.js";
import lesson99 from "./lessons/99-dac-bipolar.js";
import lesson100 from "./lessons/100-dac-specs.js";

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
  lesson30,
  lesson31,
  lesson32,
  lesson33,
  lesson34,
  lesson35,
  lesson36,
  lesson37,
  lesson38,
  lesson39,
  lesson40,
  lesson41,
  lesson42,
  lesson43,
  lesson44,
  lesson45,
  lesson46,
  lesson47,
  lesson48,
  lesson49,
  lesson50,
  lesson51,
  lesson52,
  lesson53,
  lesson54,
  lesson55,
  lesson56,
  lesson57,
  lesson58,
  lesson59,
  lesson60,
  lesson61,
  lesson62,
  lesson63,
  lesson64,
  lesson65,
  lesson66,
  lesson67,
  lesson68,
  lesson69,
  lesson70,
  lesson71,
  lesson72,
  lesson73,
  lesson74,
  lesson75,
  lesson76,
  lesson77,
  lesson78,
  lesson79,
  lesson80,
  lesson81,
  lesson82,
  lesson83,
  lesson84,
  lesson85,
  lesson86,
  lesson87,
  lesson88,
  lesson89,
  lesson90,
  lesson91,
  lesson92,
  lesson93,
  lesson94,
  lesson95,
  lesson96,
  lesson97,
  lesson98,
  lesson99,
  lesson100,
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
