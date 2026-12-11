---
name: write-lessons
description: Plan and write new Digital Systems lessons for this app (js/lessons/NN-*.js) from the textbook PDF, in parallel when possible. Use when asked to add, draft, or extend lessons/chapters.
---

# Writing lessons for this repo

Follow CLAUDE.md for teaching principles and the 8-section lesson structure. This skill covers the **workflow** and **repo conventions**.

## Workflow (outline -> implement -> integrate)

1. **Pick scope** from `docs/curriculum-map.md` (look at "Chưa có bài"). Next free `order` = last entry in `js/lessons.js` + 1.
2. **Outline (strong model, e.g. Opus).** Read the textbook pages for the topic (see "Textbook PDF"). Write `docs/outline-<first>-<last>.md` with, per lesson:
   - `order`, `id`, file name `NN-slug.js`, Vietnamese title/subtitle/objective
   - textbook page references
   - section list in CLAUDE.md order (objectives, intuition, core concept, worked example, interactive demo, quick check, practice, summary)
   - worked examples **with answers already computed and verified** (truth tables, expressions, numbers)
   - one **real-world example** (see "Real-world example" below): the device/situation, which part of it uses the lesson's concept, and any numbers used
   - widgets needed and which helper to reuse or create (e.g. `js/utils/mux.js`)
   - quiz questions with answer, hint, explanation
   - shared terminology/notation for the whole batch, and new dictionary terms
3. **Shared helpers first.** If several lessons need a new widget/util, write it before the lessons.
4. **Implement (cheaper model, e.g. Sonnet), one agent per lesson file, in parallel.** Each agent edits ONLY its own `js/lessons/NN-*.js`. Do not let parallel agents touch `js/lessons.js` or `js/pages/dictionary.js`. Write each lesson section by section (CLAUDE.md "Incremental Writing"). Hand each agent the outline file and a model lesson to imitate (e.g. `js/lessons/25-multiplexer.js`).
5. **Integrate (single pass, one editor).**
   - `js/lessons.js`: add `import lessonNN from "./lessons/NN-slug.js";` and append to the `lessons` array in order.
   - `js/pages/dictionary.js`: append new terms to `TERMS` under a `// Chương ...` comment.
   - Update `docs/curriculum-map.md`.
6. **Review (strong model).** Technical correctness first (truth tables, expressions, arithmetic), then a real-world example present in every lesson (see "Real-world example"), then consistency, Vietnamese encoding (UTF-8, no mojibake), `order` matches array position, quiz answers match explanations.
   - Verify every Boolean expression exhaustively with a quick `node -e` loop over all inputs; don't trust hand derivation.
   - Cross-check the textbook's own equations against its tables. The book can be wrong (e.g. p.122 comparator-expansion equations contradict Bảng 4-10). Teach the correct form and add a short "Lưu ý khi đối chiếu giáo trình" note; tell the user.
   - Match the textbook's direction/notation (signal names, cascade direction) unless it is wrong; when you simplify notation, say so in the lesson.
7. **UI check in a real browser (mandatory before reporting done).** Syntax checks and DOM shims miss layout bugs.
   ```bash
   bash .claude/skills/write-lessons/ui_check.sh <lesson-id> [<lesson-id>...]
   ```
   It starts a static server, reports `ok`/`OVERFLOW` and JS errors per lesson at 390px and 1280px, saves sliced screenshots to `$TEMP/ui-check/`, and cleans up (server + probe files). Then **Read the screenshots** and look for:
   - page-wide horizontal overflow on mobile (text cut off on the right);
   - SVG labels overlapping ports, gate bodies or each other (ports closer than ~30px vertically collide with labels drawn above them; put labels to the left instead);
   - buttons without a variant class (`btn` alone renders like plain text; use `btn btn-outline btn-sm`);
   - diagrams that become unreadably small at 390px.
   Fix, re-run, and only then report. Do not use `--window-size=390`; headless Chrome clamps to ~500px wide. The script uses fixed-width iframes for this reason.

## Lesson file conventions

```js
import { el, clear } from "../utils/dom.js";
import { section, summary, quizSection, p, splitView, resetSectionCounter } from "../utils/lesson-ui.js";
import { COLORS } from "../utils/colors.js";

export default { id, order, title, subtitle, objective, render };

function render(container) {
  resetSectionCounter();
  clear(container);
  container.appendChild(section("Title", p("<html>"), el(...)));   // numbered sections
  container.appendChild(quizSection(id, questions));               // quiz; reports completion
  container.appendChild(section("Tóm tắt", summary(null, [ ... ])));
}
```

- Vanilla ES modules, no framework or build step. Build DOM with `el(tag, props, children)`; `html:` prop for rich text.
- `lesson-ui.js` exports: `section`, `summary`, `quizSection`, `p`, `splitView`, `toolCTA`, `resetSectionCounter`.
- Quiz question shape: `{ prompt, options:[{label,value}], answer, hint, explanation }`.
- Use `COLORS` from `utils/colors.js`, not hard-coded colors. Must work on mobile (use `overflowX:auto` on wide tables). This relies on `.main { min-width: 0 }` in `styles/layout.css`; without it a wide table stretches the whole page instead of scrolling inside its card.
- Practice exercises with progressive hints: use `<details>`/`<summary>` per hint plus one for the answer (see `exercise()` in `js/lessons/28-comparator.js`).
- All learner-facing text is Vietnamese. Define each term the first time it appears.

### Real-world example (required in every lesson)

Every lesson must contain **at least one real-world example**: a concrete device or everyday system where the lesson's concept actually does work, so learners see why it matters. Rules:

- It is **not** the opening analogy (a "ví von" such as a counter or a notebook only explains the idea). A real-world example names a real thing: a pocket calculator, ATM or cash register, digital clock, keypad, traffic light, thermometer display, microcontroller register, memory chip, a real IC (74LS83, 74LS373...), and so on.
- Say **where** the concept appears in it and **what would go wrong without it**. Use small, checkable numbers when it helps (e.g. "price 47 + 38 shown on a 2-digit display"). Do not invent specs of real products; keep claims general enough to be true (name an IC only if it is correct, otherwise describe the type of device).
- Place it after the core concept or after the worked example (before or inside the interactive demo section), in a visually distinct card, titled "Ví dụ thực tế: ..." and kept to roughly 3–8 short lines. Do not add a new numbered section just for it unless the lesson already has one; do not break the CLAUDE.md section order.
- Prefer a tie-in the learner can try: reuse the lesson's own widget with the example's numbers, or end with a one-line "Hãy thử" question. Keep it truthful: if the textbook has its own application (e.g. debounce switch, 4-digit BCD adder), explain it in your own words.
- Mention it in the lesson's `summary` ("Điểm chính cần nhớ") when natural, and in the outline file (step 2). In review (step 6) check that it exists, is technically correct, and is not just a restated analogy.
- The lesson page badge counts `lessons.length` automatically; do not hard-code totals.

### Worked example per theory block (required in every lesson)

Theory alone is not enough for first-time learners. **Every theory block that introduces a rule, formula, table, circuit or procedure must be followed immediately by at least one worked example** (a "Ví dụ minh hoạ" card) that applies *that* block to concrete numbers or signals. Lessons may become longer; that is intended.

- **Placement:** directly after the theory it illustrates, not collected at the end. A lesson with 4 theory blocks normally has 4+ worked examples. Do not rely on the single "Step-by-Step Example" section or the interactive widget alone.
- **Shape of each example:** (1) *Đề*: concrete inputs; (2) *Giải từng bước*: every intermediate step, each with a one-line *vì sao bước này hợp lệ*, naming the rule/formula it uses; (3) *Kết quả*; (4) *Kiểm tra*: an independent check (substitute back, re-derive from the truth table, convert back, or compare with the decimal value); (5) when a common mistake applies, one line "Lỗi thường gặp" showing the wrong result and why it is wrong.
- **Progression:** first example is the smallest case that shows the idea (2-3 bits/inputs); add a second, slightly harder or different case (edge case, e.g. carry out, overflow, don't-care, all-zero input, priority conflict) when the theory has a trap or a branch. Do not use large numbers early.
- **Correctness is mandatory.** Compute every example value with a `node -e` script (or equivalent) *before* writing it into the lesson, and again in review. Never hand-derive truth tables, binary arithmetic, K-map groupings or timing waveforms. If an example is generated by code in the lesson, make sure the on-screen numbers come from the same function.
- **Consistency:** examples use only notation and terms already taught; names and signs match the lesson's theory text and the project conventions (Qₙ₊₁, CK, ov() overline, bit 0 on the right, "10.11₂" and "2,75").
- **Do not duplicate:** an example must add understanding (show the rule *in action*), not restate the theory in other words. Do not copy the textbook's numbers; the real-world example (above) is a different thing and stays.
- **Presentation:** a visually distinct card (e.g. `card card-soft-sky`) titled "Ví dụ minh hoạ N: ...". Use a table or step list for multi-step work; wide tables get `overflowX: "auto"`. For long derivations, hide the final answer behind `<details>` so learners predict first, as in `exercise()`.
- **Review check (step 6):** for each theory block, confirm an example follows it, all steps are present with reasons, every number re-verified by script, and the lesson still reads in order (theory -> example -> next theory).

## Textbook PDF

`Giáo trình KTS - new.pdf` (repo root, 435 pages, 76 MB) is a **scan: no text layer**, and `pdftoppm` is not installed, so the Read tool's `pages` option fails. Render pages with PyMuPDF instead, then Read the PNGs:

```bash
mkdir -p "$TEMP/kts"
python -I -X utf8 -W ignore .claude/skills/write-lessons/render_pdf_pages.py "Giáo trình KTS - new.pdf" 106 111 "$TEMP/kts" 80
```

- Use `-X utf8` (not `PYTHONIOENCODING`; `-I` ignores env vars) or Vietnamese output crashes on Windows.
- Page numbers in `docs/curriculum-map.md` are PDF page indices (±1). Chapters 1–11: printed page = PDF page - 1. Chapters 12–14: printed page = PDF page - 2.
- `docs/curriculum-map.md` lists every sub-section of the book with its page and the lesson that covers it. Use it to scope a batch and to cite pages in the outline.
- ~80 dpi is readable for body text; raise to 110-130 for dense circuits/tables. Render a handful of pages at a time.
- Keep rendered PNGs outside the repo (temp dir).
- The book is the source for topic order, examples and terminology, but **rewrite in your own words** with your own examples; do not copy text or figures verbatim.
