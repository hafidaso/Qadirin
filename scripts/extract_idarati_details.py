"""Refresh src/data/demarche_details.json from idarati.ma, the official portal (law 55-19).

Run: python3 scripts/extract_idarati_details.py
Arabic text is copied from the portal. The French and English wording in "docs" is ours and is kept;
a new document without a translation is listed at the end and shown in Arabic.
"""
import datetime, json, os, re, urllib.request
from concurrent.futures import ThreadPoolExecutor

API = "https://procedures.idarati.ma/esapi/informational/v2/procedures/"
OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "src", "data", "demarche_details.json")


def get(path):
    req = urllib.request.Request(API + path, headers={"User-Agent": "Mozilla/5.0"})
    with urllib.request.urlopen(req, timeout=30) as res:
        return json.load(res)


def clean(text):
    text = re.sub(r'[\u200e\u200f"]', "", text or "")
    text = re.sub(r"(رقم)(?=[A-Z])", r"\1 ", text)
    return re.sub(r"\s+", " ", text).strip(' -')


with open(OUT, encoding="utf-8") as f:
    data = json.load(f)

def refresh(item):
    page = item["page"]
    durations = get(f"{page}/durations")
    item["days"] = max((d["durationInDays"] or 0 for d in durations), default=0) or None
    item["docs"] = [clean(d["title"]) for d in get(f"{page}/documents")]
    item["laws"] = [line for law in get(f"{page}/legal-provisions") for line in map(clean, law["content"].split("\n")) if line]
    if not item["docs"]:
        raise SystemExit(f"No documents returned for {page}: file left unchanged")


with ThreadPoolExecutor(4) as pool:
    list(pool.map(refresh, data["items"].values()))

used = {d for item in data["items"].values() for d in item["docs"]}
data["docs"] = {ar: tr for ar, tr in data["docs"].items() if ar in used}
data["checkedOn"] = datetime.date.today().isoformat()
with open(OUT, "w", encoding="utf-8") as f:
    json.dump(data, f, ensure_ascii=False, indent=1)

form = re.compile(r"^استمارة رقم [A-Z]")
for ar in sorted(used - data["docs"].keys()):
    if not form.match(ar):
        print("Needs a translation:", ar)
