"""Print cheatsheet.pdf from the built Cheatsheet tab, so the PDF and the tab never differ.

    python3 dev/build.py           # check the content, write src/content.js
    node dev/build.mjs             # bundle it into js/app.js
    python3 dev/cheatsheet_pdf.py  # print the tab to cheatsheet.pdf on A4
    node dev/build.mjs             # the PDF's hash goes into the bundle, so the site fetches the new one

The page is served from this folder on a free local port and printed by headless Chromium (Playwright) with the print
styles in css/app.css: A4, no site header, each section on a new page. The footer of each page carries the title and
the page number. The script checks the result: every section title is in the text, no page is close to empty, and no
table is wider than its column.
"""
import functools
import http.server
import json
import re
import socketserver
import threading
from pathlib import Path

from playwright.sync_api import sync_playwright
from pypdf import PdfReader

SITE = Path.cwd()  # run from the site's folder: this script serves both case sites
OUT = SITE / "cheatsheet.pdf"
TITLE = json.loads(re.search(r'"pdfTitle":("[^"]+")', (SITE / "src" / "content.js").read_text(encoding="utf-8")).group(1))


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


def serve():
    handler = functools.partial(Quiet, directory=str(SITE))
    httpd = socketserver.ThreadingTCPServer(("127.0.0.1", 0), handler)
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    return httpd


def main():
    httpd = serve()
    url = f"http://127.0.0.1:{httpd.server_address[1]}/#/cheatsheet"
    with sync_playwright() as p:
        b = p.chromium.launch(args=["--no-sandbox"])
        pg = b.new_page(service_workers="block", viewport={"width": 1100, "height": 1400}, color_scheme="light")
        errors = []
        pg.on("pageerror", lambda e: errors.append(str(e)))
        pg.goto(url)
        pg.wait_for_selector(".cs-sec")
        pg.evaluate("document.documentElement.dataset.theme = 'light'")
        pg.evaluate("document.fonts.ready")
        pg.emulate_media(media="print")
        pg.evaluate(f"document.title = {TITLE!r}")
        wide = pg.evaluate("""() => [...document.querySelectorAll('.cs-table')].filter(t => t.scrollWidth > t.clientWidth + 1)
                                 .map(t => t.closest('.cs-card').querySelector('h3').textContent)""")
        assert not wide, f"a table is wider than its column on paper: {wide}"
        foot = ('<div style="width:100%; padding:0 10mm; font: 7pt sans-serif; color:#55584f; display:flex; justify-content:space-between;">'
                f'<span>{TITLE}</span><span>Page <span class="pageNumber"></span> of <span class="totalPages"></span></span></div>')
        pg.pdf(path=str(OUT), format="A4", print_background=True, prefer_css_page_size=True,
               display_header_footer=True, header_template="<span></span>", footer_template=foot,
               margin={"top": "11mm", "bottom": "13mm", "left": "10mm", "right": "10mm"})
        titles = pg.eval_on_selector_all(".cs-sec h2", "els => els.map(e => e.textContent)")
        b.close()
    httpd.shutdown()
    assert not errors, errors
    r = PdfReader(str(OUT))
    text = [page.extract_text() or "" for page in r.pages]
    for t in titles:
        assert any(t in x for x in text), f"{t!r} is not in the PDF"
    for i, x in enumerate(text, 1):
        assert len(x.strip()) > 200, f"page {i} is close to empty"
    assert r.metadata.title == TITLE, r.metadata.title
    print(f"{OUT.name}: {len(r.pages)} pages, {OUT.stat().st_size // 1024} KB, sections {len(titles)}")


if __name__ == "__main__":
    main()
