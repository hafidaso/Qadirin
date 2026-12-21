#!/usr/bin/env python3
"""
Extends Makani/Qadirin src/data/ with the NEW official data.gov.ma datasets
cited in the Qadirin · قادرين 33-page dossier:
  - MJCC Maisons de jeunes (2024): 687 valid rows (48 Drâa-Tafilalet)
  - Ministère de la Santé Hôpitaux (2025, updated Oct 2026): 184 rows (12 DT)
  - MENPS BTS (July 2026, updated Sep 2026): 50 rows (3 DT)
All missing GPS coordinates are honestly tagged coordQuality = "province_centroid".
"""

import json
import math
import os
import re
from collections import Counter
import openpyxl

QDIR = "/Users/hafida/.gemini/antigravity/brain/3156db26-c219-4ba1-8732-93ca86f2e1fd/scratch/dgma/qadirin"
OUT_DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "src", "data")

REGION_CODES = {
    "طنجة تطوان الحسيمة": "TTA",
    "الشرقية": "ORI",
    "فاس مكناس": "FMK",
    "الرباط سلا القنيطرة": "RSK",
    "بني ملال خنيفرة": "BMK",
    "الدار البيضاء الكبرى سطات": "CAS",
    "مراكش أسفي": "MSF",
    "درعة تافيلالت": "DRT",
    "سوس ماسة": "SMS",
    "كلميم واد نون": "GON",
    "العيون الساقية الحمراء": "LSH",
    "الداخلة واد الذهب": "DOD",
}

REGION_FR_CODES = {
    "tanger": "TTA", "oriental": "ORI", "fès": "FMK", "fes": "FMK",
    "rabat": "RSK", "béni": "BMK", "beni": "BMK", "casa": "CAS",
    "marrakech": "MSF", "drâa": "DRT", "draa": "DRT", "souss": "SMS",
    "guelmim": "GON", "laayoune": "LSH", "laâyoune": "LSH", "dakhla": "DOD",
}

# Province centroids (lat, lon) covering Drâa-Tafilalet cleanly + major cities
PROV_COORDS = {
    "ورزازات": (30.9335, -6.9370, "Ouarzazate"),
    "ouarzazate": (30.9335, -6.9370, "Ouarzazate"),
    "الرشيدية": (31.9314, -4.4244, "Errachidia"),
    "errachidia": (31.9314, -4.4244, "Errachidia"),
    "زاكورة": (30.3324, -5.8384, "Zagora"),
    "zagora": (30.3324, -5.8384, "Zagora"),
    "تنغير": (31.5147, -5.5328, "Tinghir"),
    "tinghir": (31.5147, -5.5328, "Tinghir"),
    "ميدلت": (32.6852, -4.7451, "Midelt"),
    "midelt": (32.6852, -4.7451, "Midelt"),
    "الرباط": (34.0209, -6.8416, "Rabat"),
    "rabat": (34.0209, -6.8416, "Rabat"),
    "سلا": (34.0531, -6.7985, "Salé"),
    "sale": (34.0531, -6.7985, "Salé"),
    "تمارة": (33.9267, -6.9063, "Témara"),
    "طنجة": (35.7595, -5.8340, "Tanger"),
    "تطوان": (35.5889, -5.3626, "Tétouan"),
    "الحسيمة": (35.2517, -3.9372, "Al Hoceïma"),
    "فاس": (34.0181, -5.0078, "Fès"),
    "مكناس": (33.8935, -5.5473, "Meknès"),
    "الدار البيضاء": (33.5731, -7.5898, "Casablanca"),
    "casablanca": (33.5731, -7.5898, "Casablanca"),
    "مراكش": (31.6295, -7.9811, "Marrakech"),
    "marrakech": (31.6295, -7.9811, "Marrakech"),
    "أكادير": (30.4278, -9.5981, "Agadir"),
    "agadir": (30.4278, -9.5981, "Agadir"),
    "وجدة": (34.6814, -1.9086, "Oujda"),
    "oujda": (34.6814, -1.9086, "Oujda"),
    "بني ملال": (32.3373, -6.3498, "Béni Mellal"),
    "كلميم": (28.9870, -10.0574, "Guelmim"),
    "العيون": (27.1253, -13.1625, "Laâyoune"),
    "الداخلة": (23.6848, -15.9580, "Dakhla"),
}

REGION_CENTER = {
    "CAS": (33.5731, -7.5898), "RSK": (34.0209, -6.8416), "TTA": (35.5889, -5.3626),
    "SMS": (30.4278, -9.5981), "FMK": (34.0181, -5.0078), "MSF": (31.6295, -7.9811),
    "ORI": (34.6814, -1.9086), "BMK": (32.3373, -6.3498), "DRT": (31.5147, -5.5328),
    "LSH": (27.1253, -13.1625), "DOD": (23.6848, -15.9580), "GON": (28.9870, -10.0574),
}

def clean(v):
    if v is None:
        return ""
    s = str(v).replace("\xa0", " ").replace("ـ", "").strip()
    return re.sub(r"\s+", " ", s)

def spread_coord(base_lat, base_lon, key, seen, step=0.018):
    idx = seen[key]
    seen[key] += 1
    if idx == 0:
        return round(base_lat, 5), round(base_lon, 5)
    r = step * (0.7 + 0.35 * math.sqrt(idx))
    ang = idx * 2.39996  # golden angle spiral
    return round(base_lat + r * math.sin(ang), 5), round(base_lon + r * math.cos(ang), 5)

def reg_from_fr(s):
    low = clean(s).lower()
    for k, code in REGION_FR_CODES.items():
        if k in low:
            return code
    return "CAS"

def prov_coord(prov_str, reg_code, seen):
    low = clean(prov_str).lower().replace("é", "e").replace("â", "a")
    for k, (lat, lon, label) in PROV_COORDS.items():
        if k in prov_str or k in low:
            la, lo = spread_coord(lat, lon, (reg_code, label), seen)
            return la, lo, label
    lat, lon = REGION_CENTER.get(reg_code, (31.5, -6.5))
    la, lo = spread_coord(lat, lon, (reg_code, "reg"), seen, step=0.03)
    return la, lo, clean(prov_str) or reg_code

def extract_mjcc():
    wb = openpyxl.load_workbook(f"{QDIR}/reseau-des-maisons-de-jeunes-rurales-et-urbaines-par-region-et-par-province.xlsx", data_only=True)
    ws = wb.active
    items = []
    seen = Counter()
    dt_by_prov = Counter()
    dt_active_by_prov = Counter()
    issues_total = 0

    for i, r in enumerate(ws.iter_rows(min_row=2, values_only=True), 1):
        reg_ar = clean(r[0])
        if not reg_ar:
            continue
        reg_code = REGION_CODES.get(reg_ar, "CAS")
        prov_ar = clean(r[1])
        name_ar = clean(r[2])
        addr_ar = clean(r[3])
        milieu = clean(r[4])
        status_note = clean(r[7])
        year_open = clean(r[6])
        is_issue = bool(status_note)
        if is_issue:
            issues_total += 1

        lat, lon, city_fr = prov_coord(prov_ar, reg_code, seen)
        if reg_code == "DRT":
            dt_by_prov[city_fr] += 1
            if not is_issue:
                dt_active_by_prov[city_fr] += 1

        items.append({
            "id": f"mjcc-{i}",
            "category": "mjcc",
            "nameFr": f"Maison des jeunes {name_ar} ({city_fr})",
            "nameAr": f"دار الشباب {name_ar}",
            "addressFr": addr_ar or city_fr,
            "addressAr": addr_ar or prov_ar,
            "city": city_fr,
            "province": prov_ar or city_fr,
            "regionCode": reg_code,
            "phone": "",
            "lat": lat,
            "lon": lon,
            "coordQuality": "province_centroid",
            "milieu": "Rural" if milieu.startswith("ق") else "Urbain",
            "yearOpened": year_open,
            "operational": not is_issue,
            "statusNote": status_note,
            "source": "data.gov.ma · MJCC (2024)",
            "accessibilityBadge": "declared_none",
        })
    wb.close()
    return items, dt_by_prov, dt_active_by_prov, issues_total

def extract_hopitaux():
    wb = openpyxl.load_workbook(f"{QDIR}/la-liste-des-hopitaux.xlsx", data_only=True)
    ws = wb.active
    items = []
    seen = Counter()
    dt_by_prov = Counter()
    for i, r in enumerate(ws.iter_rows(min_row=2, values_only=True), 1):
        if not any(r):
            continue
        reg_fr = clean(r[0])
        prov_fr = clean(r[1])
        commune = clean(r[2])
        name = clean(r[3])
        cat = clean(r[4])
        reg_code = reg_from_fr(reg_fr)
        lat, lon, city_fr = prov_coord(prov_fr, reg_code, seen)
        if reg_code == "DRT":
            dt_by_prov[city_fr] += 1
        items.append({
            "id": f"hosp-{i}",
            "category": "hospital",
            "nameFr": f"Hôpital {name} ({cat})",
            "nameAr": f"مستشفى {name} ({cat})",
            "addressFr": f"{commune}, {prov_fr}",
            "addressAr": f"{commune}، {prov_fr}",
            "city": city_fr,
            "province": prov_fr,
            "regionCode": reg_code,
            "phone": "",
            "lat": lat,
            "lon": lon,
            "coordQuality": "province_centroid",
            "operational": True,
            "statusNote": "",
            "source": "data.gov.ma · Ministère de la Santé (2025 / MAJ 10-2026)",
            "accessibilityBadge": "declared_none",
        })
    wb.close()
    return items, dt_by_prov

def extract_bts():
    wb = openpyxl.load_workbook(f"{QDIR}/liste-des-etablissements-publics-bts-2013-2014.xlsx", data_only=True)
    ws = wb.active
    items = []
    seen = Counter()
    dt_by_prov = Counter()
    for i, r in enumerate(ws.iter_rows(min_row=2, values_only=True), 1):
        if not any(r):
            continue
        name_fr = clean(r[0])
        name_ar = clean(r[1])
        addr_fr = clean(r[2])
        addr_ar = clean(r[3])
        prov_fr = clean(r[5]).replace("Province:", "").replace("Préfecture:", "").strip()
        reg_fr = clean(r[6])
        reg_code = reg_from_fr(reg_fr)
        lat, lon, city_fr = prov_coord(prov_fr, reg_code, seen)
        if reg_code == "DRT":
            dt_by_prov[city_fr] += 1
        items.append({
            "id": f"bts-{i}",
            "category": "bts",
            "nameFr": f"{name_fr} (BTS)",
            "nameAr": f"{name_ar} (BTS)",
            "addressFr": addr_fr or prov_fr,
            "addressAr": addr_ar or prov_fr,
            "city": city_fr,
            "province": prov_fr,
            "regionCode": reg_code,
            "phone": "",
            "lat": lat,
            "lon": lon,
            "coordQuality": "province_centroid",
            "operational": True,
            "statusNote": "",
            "source": "data.gov.ma · MENPS (juillet 2026)",
            "accessibilityBadge": "declared_none",
        })
    wb.close()
    return items, dt_by_prov

def main():
    mjcc, dt_mjcc, dt_mjcc_act, mjcc_issues = extract_mjcc()
    hospitals, dt_hosp = extract_hopitaux()
    bts, dt_bts = extract_bts()

    # Exact Drâa-Tafilalet 5-province matrix
    dt_provinces = [
        {"province": "Midelt", "provinceAr": "ميدلت", "coaph": 0, "mjcc": dt_mjcc["Midelt"], "mjccActive": dt_mjcc_act["Midelt"], "hospitals": dt_hosp["Midelt"], "bts": dt_bts["Midelt"], "isWhiteZone": True},
        {"province": "Ouarzazate", "provinceAr": "ورزازات", "coaph": 1, "mjcc": dt_mjcc["Ouarzazate"], "mjccActive": dt_mjcc_act["Ouarzazate"], "hospitals": dt_hosp["Ouarzazate"], "bts": dt_bts["Ouarzazate"], "isWhiteZone": False},
        {"province": "Errachidia", "provinceAr": "الرشيدية", "coaph": 1, "mjcc": dt_mjcc["Errachidia"], "mjccActive": dt_mjcc_act["Errachidia"], "hospitals": dt_hosp["Errachidia"], "bts": dt_bts["Errachidia"], "isWhiteZone": False},
        {"province": "Zagora", "provinceAr": "زاكورة", "coaph": 1, "mjcc": dt_mjcc["Zagora"], "mjccActive": dt_mjcc_act["Zagora"], "hospitals": dt_hosp["Zagora"], "bts": dt_bts["Zagora"], "isWhiteZone": False},
        {"province": "Tinghir", "provinceAr": "تنغير", "coaph": 1, "mjcc": dt_mjcc["Tinghir"], "mjccActive": dt_mjcc_act["Tinghir"], "hospitals": dt_hosp["Tinghir"], "bts": dt_bts["Tinghir"], "isWhiteZone": False},
    ]

    summary = {
        "mjccTotal": len(mjcc),
        "mjccIssuesFlagged": mjcc_issues,
        "mjccDraaTotal": sum(dt_mjcc.values()),
        "mjccDraaActive": sum(dt_mjcc_act.values()),
        "hospitalsTotal": len(hospitals),
        "hospitalsDraa": sum(dt_hosp.values()),
        "btsTotal": len(bts),
        "btsDraa": sum(dt_bts.values()),
        "draaProvinces": dt_provinces,
        "rgph2024": {
            "totalPsh": "1,73 M",
            "prevalencePct": 4.8,
            "employedPct": 8.9,
            "noSchoolPct": 67.7,
            "healthCoveragePct": 63.3,
            "draaPopulation": 1655623,
            "draaRuralPct": 63,
            "recruitedSince2018": 1246,
            "openedInDataGovSince2018": 1450,
            "fillRatePct": 85.9,
            "concours2025Posts": 200,
            "concours2025Candidates": 2000,
            "concours2027Planned": 200,
            "annualGraduatesRange": "250 à 300",
        },
        "newDatasets": [
            {
                "id": "mjcc-2024",
                "title": "Réseau des maisons de jeunes (MJCC)",
                "org": "MJCC",
                "updated": "2024-10",
                "rows": len(mjcc),
                "note": f"687 valides (3 lignes vides exclues, {mjcc_issues} avec statut travaux/arrêté/non ouvert). 48 en Drâa-Tafilalet.",
                "gps": "Centroïde province",
                "url": "https://data.gov.ma/data/fr/dataset/reseau-des-maisons-de-jeunes-rurales-et-urbaines-par-region-et-par-province",
            },
            {
                "id": "hopitaux-2025",
                "title": "Liste des hôpitaux publics 2025",
                "org": "Ministère de la Santé",
                "updated": "2026-10",
                "rows": len(hospitals),
                "note": "184 hôpitaux (12 en Drâa-Tafilalet). Utile pour l’accès aux certificats médicaux et soins.",
                "gps": "Centroïde province",
                "url": "https://data.gov.ma/data/fr/dataset/la-liste-des-hopitaux",
            },
            {
                "id": "bts-2026",
                "title": "Établissements publics BTS (Juillet 2026)",
                "org": "MENPS",
                "updated": "2026-09",
                "rows": len(bts),
                "note": "50 BTS (3 en Drâa-Tafilalet : 2 Errachidia, 1 Ouarzazate ; 0 à Midelt/Tinghir/Zagora).",
                "gps": "Centroïde province",
                "url": "https://data.gov.ma/data/fr/dataset/liste-des-etablissements-publics-bts-2013-2014",
            },
        ],
    }

    for fn, payload in [
        ("qadirin_mjcc.json", mjcc),
        ("qadirin_hopitaux.json", hospitals),
        ("qadirin_bts.json", bts),
        ("qadirin_summary.json", summary),
    ]:
        p = os.path.join(OUT_DIR, fn)
        with open(p, "w", encoding="utf-8") as f:
            json.dump(payload, f, ensure_ascii=False, indent=2)
        print(f"Wrote {p} ({os.path.getsize(p):,} bytes)")

    print("DT PROVINCES:", dt_provinces)
    print(f"MJCC issues flagged: {mjcc_issues}")

if __name__ == "__main__":
    main()
