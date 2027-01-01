"""Print baseline and optimized paired medians from saved runs."""
from pathlib import Path
import json
from statistics import median

evidence = Path(__file__).resolve().parents[1] / "audit-evidence"
def read(name):
    return json.loads((evidence / ("perf-" + name + ".json")).read_text())["runs"]

def result(data, site, width, key, warm=False):
    rows = [r for r in data if (r["site"], r["width"], r["key"], r["warm"]) ==
            (site, width, key, warm)]
    assert sorted(r["round"] for r in rows) == [0, 1, 2]
    return f'{median(r["lcp"] for r in rows):.0f} / {median(r["bytes"] for r in rows)/1024:.1f}'

original, tuned, inline = map(read, ("runs", "optimized", "inline"))
assert len(inline) == 18
assert len(original) == len(tuned) == 108
for r in tuned + inline:
    if r["site"] == "gatsby":
        continue
    assert not r["errors"] and r["lcp"] and r["fcp"]
    assert all(t["status"] < 400 and "bytes" in t for t in r["requests"])
    assert all(t["ok"] and t["natural"] for t in r.get("decode", []))
    assert not any(t["url"] == "/titles.json" for t in r["requests"])

print("| Narrow page | Excellent original | Excellent tuned | Cactus original | Cactus tuned | Cactus inline CSS |")
print("| --- | --- | --- | --- | --- | --- |")
for key, label in zip(["home","about","test2017","test2018","test2021","home"],
                      ["Home","About","Typography","LEMP","SSH","Repeat home"]):
    cells = [result(data,site,390,key,label == "Repeat home")
             for site in ("excellent","cactus")
             for data in ([original,tuned] if site=="excellent" else [original,tuned,inline])]
    print("|",label,"|"," | ".join(cells),"|")
