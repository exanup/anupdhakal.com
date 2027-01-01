"""Build tuned/ from optimized/excellent. Run in a disposable directory with
an excellent symlink. Applies three changes to the benchmark routes only."""
from pathlib import Path
import re
import shutil

src, out = Path("excellent/dist").resolve(), Path("tuned/dist")
shutil.copytree(src, out)
FONT = "Redhat,Segoe UI,Roboto,Helvetica Neue,Arial,sans-serif"
CSS = (".mode{font:inherit;cursor:pointer;min-height:44px;padding:.4rem .9rem;color:inherit;"
       "background:transparent;border:1px solid currentColor;border-radius:.35rem}"
       ".mode[aria-pressed=true]{background:var(--color-text);color:var(--color-bg)}"
       ".mode:hover{text-decoration:underline}"
       ".mode:focus-visible{outline:3px solid var(--color-primary);outline-offset:3px}")
pages = ["index.html", "contact/index.html"] + [
    f"blog/{p}/index.html" for p in ("testabout", "test2017", "test2018", "test2021")]
for name in pages:
    f = out / name
    h = f.read_text()

    def swap(pattern, new, n):
        global h
        h, count = re.subn(pattern, new, h)
        assert count == n, (name, pattern, count)

    if name.startswith("contact") and FONT not in h:
        continue
    # 1. Brand labels use the system font directly.
    swap(re.escape(FONT), "system-ui,sans-serif", 2)
    # 2. Plain theme buttons instead of the starter's layered button component.
    swap(r'<button id="(light|dark)-theme-toggle"[^>]*>',
         r'<button id="\1-theme-toggle" class="mode">', 2)
    swap("</head>", "<style>" + CSS + "</style></head>", 1)
    # 3. No is-land wrapper around the theme control. Only island on these pages.
    swap(r'<script type="module" src="/assets/components/is-land\.min\.js"></script>', "", 1)
    swap(r'<is-land on:idle="">', "", 1)
    swap("</is-land>", "", 1)
    f.write_text(h)
    print("tuned", name)
