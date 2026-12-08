"""Render pages of the textbook PDF to PNG so they can be viewed with the Read tool.

The PDF is a scan (no text layer) and poppler is not installed, so Read's own
"pages" option does not work. PyMuPDF does.

Usage:
    python -I -X utf8 -W ignore render_pdf_pages.py <pdf> <first> <last> <out_dir> [dpi]

Pages are 1-based PDF page indices (same numbers as the PDF's bookmarks, i.e.
the numbers in docs/curriculum-map.md). Printed page = PDF page - 1 (chapters 1-11)
or PDF page - 2 (chapters 12-14).
"""
import sys
import pymupdf

pdf, first, last, out_dir = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4]
dpi = int(sys.argv[5]) if len(sys.argv) > 5 else 80
doc = pymupdf.open(pdf)
for n in range(first, min(last, doc.page_count) + 1):
    doc[n - 1].get_pixmap(dpi=dpi).save(f"{out_dir}/p{n}.png")
    print(f"{out_dir}/p{n}.png")
