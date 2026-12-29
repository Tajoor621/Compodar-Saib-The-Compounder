"""Run from repo root with the two original Kaggle ZIP paths in the order below."""
import csv, hashlib, io, json, sys, zipfile
from pathlib import Path

def rows(path, digest, filename):
    if hashlib.sha256(Path(path).read_bytes()).hexdigest() != digest:
        raise ValueError("Unexpected snapshot. Review source and licence before updating.")
    with zipfile.ZipFile(path) as z, z.open(filename) as f:
        for row in csv.DictReader(io.TextIOWrapper(f, encoding="utf-8-sig")):
            yield {k: " ".join(v.split()) for k, v in row.items()}

# Never join brand names across sources or infer a formulation from a name.
records = {}
for r in rows(sys.argv[1], "0ceda6a3c17cc287c54850e51900f5d695d3ca5467dd1b232206af74c949f5a1", "drap_medicine_prices_raw.csv"):
    item = (r["product_name"], r["manufacturer"], r["reg_number"])
    if all(item):
        records.setdefault(tuple(s.casefold() for s in item), item)
print("Price list records",len(records))
for r in rows(sys.argv[2], "28547b18ffa7bdc04940bc1a69670eae92430e6d9470b48d2e448724b21d6d6b", "Pakistan_medicines.csv"):
    item = (r["name"], r["company"], "")
    if item[0] and item[1]:
        records.setdefault(tuple(s.casefold() for s in item), item)
print("Combined records",len(records))
Path("src/lib/mydoctor/pk-index.json").write_text(json.dumps(list(records.values()),ensure_ascii=False,separators=(",",":"))+"\n",encoding="utf8")
