// Small helpers shared by lesson pages to reduce repetition.
import { el } from "./dom.js";
import { renderQuiz } from "./quiz.js";
import { markCompleted } from "../progress.js";
import { COLORS } from "./colors.js";

// Overline (negation bar) for Boolean variables: ov("X") -> X with a bar on top.
export function ov(t) {
  return `<span style="text-decoration:overline">${t}</span>`;
}

// Exercise card with progressive hints and a collapsible answer.
// question / hints / answer are HTML strings.
export function exercise(title, question, hints, answer) {
  return el("div", { class: "card", style: { padding: "14px", marginBottom: "10px" } }, [
    el("div", { style: { fontWeight: "700", marginBottom: "4px" }, text: title }),
    el("div", { html: question }),
    ...hints.map((h, i) =>
      el("details", { style: { marginTop: "8px" } }, [
        el("summary", { class: "small", style: { cursor: "pointer", color: COLORS.text2 }, text: `Gợi ý ${i + 1}` }),
        el("div", { class: "small", style: { padding: "6px 0 0 12px" }, html: h }),
      ])),
    el("details", { style: { marginTop: "8px" } }, [
      el("summary", { class: "small", style: { cursor: "pointer", color: COLORS.text2, fontWeight: "600" }, text: "Đáp án" }),
      el("div", { class: "small", style: { padding: "6px 0 0 12px" }, html: answer }),
    ]),
  ]);
}

let sectionCounter = 0;

export function resetSectionCounter() {
  sectionCounter = 0;
}

export function section(title, ...children) {
  sectionCounter += 1;
  const wrap = el("section", { class: "lesson-section" });
  wrap.appendChild(
    el("div", { class: "lesson-section-title" }, [
      el("div", { class: "lesson-section-num", text: String(sectionCounter) }),
      el("h2", { text: title, style: { margin: "0" } }),
    ]),
  );
  for (const c of children) {
    if (c == null || c === false) continue;
    wrap.appendChild(c instanceof Node ? c : document.createTextNode(String(c)));
  }
  return wrap;
}

export function summary(title, points) {
  return el("div", { class: "summary" }, [
    el("h3", { text: title || "Điểm chính cần nhớ" }),
    el(
      "ul",
      {},
      points.map((p) => el("li", { html: p })),
    ),
  ]);
}

export function quizSection(lessonId, questions, title) {
  const wrap = el("section", { class: "lesson-section" });
  sectionCounter += 1;
  wrap.appendChild(
    el("div", { class: "lesson-section-title" }, [
      el("div", { class: "lesson-section-num", text: String(sectionCounter) }),
      el("h2", { text: title || "Kiểm tra nhanh", style: { margin: "0" } }),
    ]),
  );
  const host = el("div");
  wrap.appendChild(host);
  renderQuiz(host, {
    questions,
    onComplete: ({ pct }) => markCompleted(lessonId, pct),
  });
  return wrap;
}

// Prose paragraph helper - keeps lessons concise.
export function p(html) {
  return el("p", { html });
}

// Inline two-column layout for sim + text.
export function splitView(left, right) {
  return el("div", { class: "grid grid-2", style: { alignItems: "start" } }, [left, right]);
}

// CTA card pointing learners to an external tool page in this app.
// Used by K-map lessons to invite practice with the K-map solver.
export function toolCTA({ title, description, buttonText, href, hint }) {
  return el("div", { class: "card card-soft-mint", style: { padding: "16px" } }, [
    el("h3", { text: title, style: { marginTop: 0, marginBottom: "6px" } }),
    el("p", { class: "text-2", style: { margin: "0 0 12px" }, html: description }),
    el("div", { style: { display: "flex", flexWrap: "wrap", gap: "10px", alignItems: "center" } }, [
      el("a", {
        class: "btn btn-primary btn-sm",
        href,
        style: { textDecoration: "none" },
        text: buttonText,
      }),
      hint
        ? el("span", { class: "small text-3", html: hint })
        : null,
    ]),
  ]);
}
