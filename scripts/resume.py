"""Build the résumé PDF from the .docx text, through HTML and headless Edge.

Word's own PDF export lost the bullets and cut off the right column, so the .docx stays the
source of the words and this script does the layout.

    python scripts/resume.py public/Deveshwar_S_Resume.docx public/Deveshwar_S_Resume.pdf

Needs: python-docx, playwright (uses the installed Microsoft Edge).
"""
import html
import sys

import docx
from playwright.sync_api import sync_playwright

HEADINGS = {"education", "projects", "skills", "achievements", "leadership & extracurricular"}
LABELS = ("Tech", "Languages", "AI & Agents", "Frameworks & Tools")
LINKS = {
    "Portfolio": "https://deveshwarsportfolio.vercel.app",
    "LinkedIn": "https://www.linkedin.com/in/deveshwar-s-19a67b362/",
    "GitHub": "https://github.com/devesh1905",
}
CSS = """
@page { size: Letter; margin: 0.32in 0.5in; }
* { box-sizing: border-box; }
body { font-family: Calibri, Carlito, 'Segoe UI', sans-serif; font-size: 9.5pt; line-height: 1.13; color: #111; margin: 0; }
header { text-align: center; margin-bottom: 4pt; }
h1 { font-size: 18pt; letter-spacing: 0.06em; margin: 0; }
.contact { margin: 2pt 0 0; } .contact span { color: #888; margin: 0 4pt; }
a { color: inherit; text-decoration: none; } .contact a { color: #1a4fa3; }
h2 { font-size: 11.5pt; text-transform: uppercase; letter-spacing: 0.04em; border-bottom: 1.2px solid #111; margin: 4pt 0 2pt; padding-bottom: 1pt; }
.row { display: flex; justify-content: space-between; gap: 12pt; margin-top: 3pt; }
.row span { white-space: nowrap; flex-shrink: 0; }
ul { margin: 1pt 0; padding-left: 14pt; } li { margin: 0.3pt 0; padding-left: 2pt; } li::marker { content: "•  "; }
p { margin: 1pt 0; } li i { color: #444; }
"""


def contact(c):
    if c in LINKS:
        return f'<a href="{LINKS[c]}">{c}</a>'
    return f'<a href="mailto:{c}">{c}</a>' if "@" in c else html.escape(c)


def to_html(src):
    paras = [p for p in docx.Document(src).paragraphs if p.text.strip()]
    items = [c.strip() for c in paras[1].text.split("|")]
    if "Portfolio" not in items:
        items.insert(2, "Portfolio")
    out = [f"<header><h1>{html.escape(paras[0].text.strip())}</h1>"
           f"<p class=contact>{' <span>|</span> '.join(map(contact, items))}</p></header>"]
    in_list = False
    for p in paras[2:]:
        t, bullet = p.text.strip(), p.style.name == "List Paragraph"
        if bullet != in_list:
            out.append("<ul>" if bullet else "</ul>")
            in_list = bullet
        label, _, rest = t.partition(":")
        if bullet:
            out.append(f"<li>{html.escape(t)}</li>")
        elif t.lower() in HEADINGS:
            out.append(f"<h2>{html.escape(t)}</h2>")
        elif "\t" in t:
            left, right = (s.strip() for s in t.split("\t", 1))
            out.append(f"<div class=row><strong>{html.escape(left)}</strong><span>{html.escape(right)}</span></div>")
        elif label == "Tech" and out[-2].endswith("</li>"):
            # Tech runs on from the last bullet; a line of its own per project won't fit one page.
            out[-2] = out[-2][:-5] + f" <i>{html.escape(rest.strip())}</i></li>"
        elif label in LABELS:
            out.append(f"<p><b>{html.escape(label)}:</b>{html.escape(rest)}</p>")
        else:
            out.append(f"<p>{html.escape(t)}</p>")
    if in_list:
        out.append("</ul>")
    return f"<!doctype html><meta charset=utf-8><title>Deveshwar S Resume</title><style>{CSS}</style>{''.join(out)}"


if __name__ == "__main__":
    src, pdf = sys.argv[1:]
    with sync_playwright() as p:
        browser = p.chromium.launch(channel="msedge")
        page = browser.new_page()
        page.set_content(to_html(src))
        page.pdf(path=pdf, prefer_css_page_size=True, print_background=True)
        browser.close()
