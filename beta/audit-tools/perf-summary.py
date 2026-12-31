"""Validate all runs and generate Markdown tables. Supply the JSON path."""
import json
import sys
from statistics import median
from collections import Counter
from pathlib import Path

data = json.loads(Path(sys.argv[1]).read_text())
runs = data["runs"]
sites = ("gatsby", "excellent", "cactus")
names = {"home": "Home", "about": "About", "test2017": "Typography",
         "test2018": "LEMP", "test2021": "SSH"}
assert len(runs) == 108
assert len({(r["site"], r["width"], r["key"], r["warm"], r["round"]) for r in runs}) == 108
for r in runs:
    assert r["lcp"] > 0 and r["fcp"] > 0
    assert r["bytes"] == sum(t.get("bytes", 0) for t in r["requests"])
    assert r["pre"] == {"test2018": 36, "test2021": 14}.get(r["key"], 0)
    for typ in ("Script", "Image", "Font", "Prefetch", "Document", "Stylesheet"):
        r[typ] = sum(t.get("bytes", 0) for t in r["requests"] if t["type"] == typ)


def samples(site, width, page, warm=False):
    a = [r for r in runs if (r["site"], r["width"], r["key"], r["warm"]) ==
         (site, width, page, warm)]
    assert len(a) == 3
    return a


def med(rows, field):
    return median(r[field] for r in rows)


for width in (390, 1440):
    print(f"### {width}px viewport\n")
    print("| Page | Gatsby | Excellent | Cactus |")
    print("| --- | --- | --- | --- |")
    for page, label in [*names.items(), ("home", "Repeat home")]:
        values = []
        for site in sites:
            a = samples(site, width, page, label == "Repeat home")
            values.append(f"{med(a,'lcp'):.0f} / {med(a,'bytes')/1024:.1f}")
        print("|", label, "|", " | ".join(values), "|")
    print("\n| Cold home | FCP ms | LCP range ms | Shift sum | Script KiB | Image KiB | Font KiB | Prefetch KiB |")
    print("| --- | --- | --- | --- | --- | --- | --- | --- |")
    for site in sites:
        a = samples(site, width, "home")
        l = [r["lcp"] for r in a]
        sizes = " | ".join(f"{med(a,k)/1024:.1f}" for k in ("Script", "Image", "Font", "Prefetch"))
        print(f"| {site.title()} | {med(a,'fcp'):.0f} | {min(l):.0f}–{max(l):.0f} | {med(a,'shift'):.5f} | {sizes} |")
    print()
