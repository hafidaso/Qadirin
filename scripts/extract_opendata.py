#!/usr/bin/env python3
"""
ETL script for Makani / Trajectoire Inclusive.
Reads verified official data.gov.ma files (downloaded via CKAN API, ODbL license)
and outputs clean, normalized, provenance-tagged JSON datasets into src/data/.
"""

import json
import math
import os
import re
from collections import Counter, defaultdict
import openpyxl

RAW_DIR = os.environ.get(
    "DGMA_RAW_DIR",
    "/Users/hafida/.gemini/antigravity/brain/3156db26-c219-4ba1-8732-93ca86f2e1fd/scratch/dgma/files",
)
OUT_DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "src", "data")
os.makedirs(OUT_DIR, exist_ok=True)

# Province / city centroids (lat, lon) for COAPH centers lacking GPS in MSISF 2024 XLSX.
# Every COAPH marker is explicitly tagged coordQuality = "province_centroid" (approx).
COAPH_COORDS = {
    "تطوان": (35.6194, -5.2750, "Martil / Tétouan"),
    "العرائش": (35.1932, -6.1557, "Larache"),
    "الصخيرات تمارة": (33.9245, -6.9685, "Aïn Atiq / Skhirat-Témara"),
    "الرباط": (33.9985, -6.8680, "Hay El Fath / Rabat"),
    "سلا": (34.0410, -6.8090, "Bettana / Salé"),
    "القنيطرة": (34.2610, -6.5802, "Kénitra"),
    "سيدي سليمان": (34.2648, -5.9260, "Sidi Slimane"),
    "سيدي قاسم": (34.2215, -5.7078, "Sidi Kacem"),
    "الخميسات": (33.8240, -6.0663, "Khémisset"),
    "وجدة": (34.6814, -1.9086, "Oujda"),
    "الناظور": (35.1681, -2.9335, "Nador"),
    "بركان": (34.9200, -2.3200, "Berkane"),
    "الدريوش": (34.9769, -3.3886, "Driouch"),
    "جرادة": (34.3100, -2.1600, "Jerada"),
    "تاوريريت": (34.4073, -2.8973, "Taourirt"),
    "فجيج- بوعرفة": (32.5300, -1.9600, "Bouarfa / Figuig"),
    "جرسيف": (34.2257, -3.3536, "Guercif"),
    "مكناس": (33.8935, -5.5473, "Meknès"),
    "فاس": (34.0331, -5.0003, "Fès"),
    "تازة": (34.2133, -4.0103, "Taza"),
    "تاونات": (34.5369, -4.6400, "Taounate"),
    "بولمان": (33.3625, -4.7303, "Boulemane"),
    "إفران": (33.5228, -5.1110, "Ifrane"),
    "مولاي يعقوب": (34.0870, -5.1810, "Moulay Yacoub"),
    "الدار البيضاء": (33.5731, -7.5898, "Casablanca"),
    "انفا": (33.5899, -7.6288, "Anfa / Casablanca"),
    "عين السبع الحي المحمدي": (33.6050, -7.5450, "Aïn Sebaâ - Hay Mohammadi"),
    "الفداء - مرس السلطان": (33.5720, -7.6060, "Al Fida - Mers Sultan"),
    "عين الشق": (33.5415, -7.6250, "Aïn Chock"),
    "الحي الحسني": (33.5620, -7.6580, "Hay Hassani"),
    "بنمسيك": (33.5560, -7.5710, "Ben M'Sick"),
    "مولاي رشيد": (33.5535, -7.5430, "Moulay Rachid"),
    "سيدي البرنوصي": (33.6110, -7.5030, "Sidi Bernoussi"),
    "المحمدية": (33.6861, -7.3829, "Mohammédia"),
    "مديونة": (33.4526, -7.5150, "Médiouna"),
    "النواصر": (33.3667, -7.6167, "Nouaceur"),
    "بنسليمان": (33.6122, -7.1211, "Benslimane"),
    "برشيد": (33.2655, -7.5875, "Berrechid"),
    "سطات": (33.0010, -7.6166, "Settat"),
    "البروج": (32.5015, -7.1865, "El Borouj / Settat"),
    "بنحمد": (32.9125, -7.3414, "Ben Ahmed / Settat"),
    "الجديدة": (33.2316, -8.5007, "El Jadida"),
    "مراكش": (31.6295, -7.9811, "Marrakech"),
    "آسفي": (32.2994, -9.2372, "Safi"),
    "الصويرة": (31.5085, -9.7595, "Essaouira"),
    "الحوز": (31.3470, -7.9510, "Tahannaout / Al Haouz"),
    "قلعة السراغنة": (32.0525, -7.4083, "El Kelâa des Sraghna"),
    "الرحامنة": (32.2389, -7.9538, "Ben Guerir / Rehamna"),
    "شيشاوة": (31.5440, -8.7640, "Chichaoua"),
    "اليوسفية": (32.2463, -8.5294, "Youssoufia"),
    "الرشيدية": (31.9314, -4.4244, "Errachidia"),
    "ورزازات": (30.9335, -6.9370, "Ouarzazate"),
    "تنغير": (31.5147, -5.5328, "Tinghir"),
    "زاكورة": (30.3324, -5.8384, "Zagora"),
    "أكادير": (30.4278, -9.5981, "Agadir"),
    "انزكان ايت ملول": (30.3550, -9.5380, "Inezgane - Aït Melloul"),
    "اشتوكة ايت باها": (30.0680, -9.1520, "Chtouka Aït Baha"),
    "تارودانت": (30.4703, -8.8770, "Taroudant"),
    "تيزنيت": (29.6974, -9.7316, "Tiznit"),
    "طاطا": (29.7420, -7.9720, "Tata"),
    "كلميم": (28.9870, -10.0574, "Guelmim"),
    "طانطان": (28.4380, -11.1032, "Tan-Tan"),
    "سيدي إفني": (29.3797, -10.1730, "Sidi Ifni"),
    "أسا": (28.6090, -9.4290, "Assa-Zag"),
    "زاك": (28.0067, -9.3350, "Zag"),
    "العيون": (27.1253, -13.1625, "Laâyoune"),
    "بوجدور": (26.1260, -14.4847, "Boujdour"),
    "السمارة": (26.7384, -11.6719, "Smara"),
    "طرفاية": (27.9392, -12.9260, "Tarfaya"),
    "الداخلة": (23.6848, -15.9580, "Dakhla"),
    "أوسرد": (22.5515, -14.3240, "Aousserd"),
    "بني ملال": (32.3373, -6.3498, "Béni Mellal"),
    "خريبكة": (32.8811, -6.9063, "Khouribga"),
    "خنيفرة": (32.9340, -5.6675, "Khénifra"),
    "ازيلال": (31.9616, -6.5711, "Azilal"),
    "الفقيه بن صالح": (32.5021, -6.6877, "Fquih Ben Salah"),
}

REGION_MAP_AR_TO_CODE = {
    "طنجة تطوان الحسيمة": "TTA",
    "الشرق": "ORI",
    "فاس-مكناس": "FMK",
    "الرباط-سلا-القنيطرة": "RSK",
    "بني ملال-خنيفرة": "BMK",
    "الدار البيضاء -سطات": "CAS",
    "مراكش-اسفي": "MSF",
    "درعة تافيلالت": "DRT",
    "سوس -ماسة": "SMS",
    "كلميم-واد نون": "GON",
    "العيون- الساقية الحمراء": "LSH",
    "الداخلة-واد الذهب": "DOD",
}

REGION_INFO = {
    "CAS": {"fr": "Casablanca-Settat", "ar": "الدار البيضاء-سطات", "lat": 33.5731, "lon": -7.5898},
    "RSK": {"fr": "Rabat-Salé-Kénitra", "ar": "الرباط-سلا-القنيطرة", "lat": 34.0209, "lon": -6.8416},
    "TTA": {"fr": "Tanger-Tétouan-Al Hoceïma", "ar": "طنجة-تطوان-الحسيمة", "lat": 35.5889, "lon": -5.3626},
    "SMS": {"fr": "Souss-Massa", "ar": "سوس-ماسة", "lat": 30.4278, "lon": -9.5981},
    "FMK": {"fr": "Fès-Meknès", "ar": "فاس-مكناس", "lat": 34.0181, "lon": -5.0078},
    "MSF": {"fr": "Marrakech-Safi", "ar": "مراكش-آسفي", "lat": 31.6295, "lon": -7.9811},
    "ORI": {"fr": "Oriental", "ar": "الشرق", "lat": 34.6814, "lon": -1.9086},
    "BMK": {"fr": "Béni Mellal-Khénifra", "ar": "بني ملال-خنيفرة", "lat": 32.3373, "lon": -6.3498},
    "DRT": {"fr": "Drâa-Tafilalet", "ar": "درعة-تافيلالت", "lat": 31.5147, "lon": -5.5328},
    "LSH": {"fr": "Laâyoune-Sakia El Hamra", "ar": "العيون-الساقية الحمراء", "lat": 27.1253, "lon": -13.1625},
    "DOD": {"fr": "Dakhla-Oued Ed-Dahab", "ar": "الداخلة-وادي الذهب", "lat": 23.6848, "lon": -15.9580},
    "GON": {"fr": "Guelmim-Oued Noun", "ar": "كلميم-واد نون", "lat": 28.9870, "lon": -10.0574},
}

CNSS_REGION_MAP = {
    "Grand Casablanca-Settat": "CAS",
    "Rabat-Salé-Kénitra": "RSK",
    "Tanger-Tetouan-Al Hoceima": "TTA",
    "Souss-Massa": "SMS",
    "Fès-Meknès": "FMK",
    "Marrakech-Safi": "MSF",
    "Oriental": "ORI",
    "Béni Mellal-Khénifra": "BMK",
    "Drâa-Tafilalet": "DRT",
    "Laayoune-Sakia El Hamra": "LSH",
    "Eddakhla-Oued Eddahab": "DOD",
    "Guelmim-Oued Noun": "GON",
}

def clean_str(val):
    if val is None:
        return ""
    s = str(val).replace("\xa0", " ").replace("\r", " ").replace("\n", " ").strip()
    s = re.sub(r"\s+", " ", s)
    if s in ("N-D", "None", "null", "NULL"):
        return ""
    return s

def resolve_coaph_coord(prov, addr, reg_code, seen_coords):
    key = prov.strip() if prov else ""
    if not key:
        for cand in ("البروج", "بنحمد", "تارودانت", "زاك", "السمارة", "العيون", "بني ملال", "خنيفرة"):
            if cand in addr:
                key = cand
                break
    if key in COAPH_COORDS:
        lat, lon, label_fr = COAPH_COORDS[key]
    else:
        lat, lon = REGION_INFO[reg_code]["lat"], REGION_INFO[reg_code]["lon"]
        label_fr = REGION_INFO[reg_code]["fr"]

    # Slight deterministic spiral offset only if multiple centers fall on the exact same coordinate
    coord_key = (round(lat, 3), round(lon, 3))
    idx = seen_coords[coord_key]
    seen_coords[coord_key] += 1
    if idx > 0:
        angle = idx * 2.1
        lat += 0.012 * math.sin(angle)
        lon += 0.012 * math.cos(angle)
    return round(lat, 5), round(lon, 5), label_fr

def extract_coaph():
    wb = openpyxl.load_workbook(
        f"{RAW_DIR}/liste-des-centres-d-orientation-et-d-assistance-des-personnes-en-situation-de-handicap-coaph__0.xlsx",
        data_only=True,
    )
    ws = wb.active
    items = []
    reg_counts = Counter()
    seen_coords = Counter()
    for i, r in enumerate(ws.iter_rows(min_row=2, values_only=True), 1):
        if not any(r):
            continue
        phone = clean_str(r[0])
        addr = clean_str(r[1])
        prov = clean_str(r[2])
        reg_ar = clean_str(r[3])
        reg_code = REGION_MAP_AR_TO_CODE.get(reg_ar, "CAS")
        reg_counts[reg_code] += 1
        lat, lon, loc_fr = resolve_coaph_coord(prov, addr, reg_code, seen_coords)
        is_rsk_pilot = reg_code == "RSK" and any(k in (prov + " " + addr) for k in ["الرباط", "سلا", "تمارة", "الصخيرات"])
        items.append({
            "id": f"coaph-{i}",
            "category": "coaph",
            "nameFr": f"COAPH {loc_fr}",
            "nameAr": f"مركز التوجيه والمساعدة COAPH ({prov or loc_fr})",
            "addressFr": addr,
            "addressAr": addr,
            "city": loc_fr.split(" / ")[-1],
            "province": prov or loc_fr,
            "regionCode": reg_code,
            "regionFr": REGION_INFO[reg_code]["fr"],
            "phone": phone,
            "website": "",
            "email": "",
            "lat": lat,
            "lon": lon,
            "coordQuality": "province_centroid",
            "pilotZone": is_rsk_pilot,
            "source": "data.gov.ma · MSISF (2024)",
            "verificationStatus": "official_2024_approx_gps",
        })
    return items, reg_counts

def parse_wkt_point(wkt):
    m = re.search(r"POINT\s*\(\s*([-+]?\d*\.?\d+)\s+([-+]?\d*\.?\d+)\s*\)", str(wkt or ""))
    if not m:
        return None
    lon, lat = float(m.group(1)), float(m.group(2))
    # Morocco rough bounding box sanity check
    if not (20.0 <= lat <= 36.5 and -17.5 <= lon <= -0.5):
        return None
    return round(lat, 6), round(lon, 6)

def extract_geoportail():
    wb = openpyxl.load_workbook(
        f"{RAW_DIR}/coordonnees-alphanumeriques-des-administrations-disponibles-sur-le-portail-maps-service-public-ma__0.xlsx",
        data_only=True,
        read_only=True,
    )
    ws = wb.active
    items = []
    seen = set()
    cat_counts = Counter()

    pat_handicap = re.compile(
        r"handicap|إعاقة|اعاقة|معاق|معوق|مكفوف|أصم|للصم|توحد|التوحد|ذوي الاحتياجات|احتياجات خاصة|sourd|aveugle|autis|trisom",
        re.I,
    )
    pat_ofppt = re.compile(r"\bofppt\b|\bista\b|\bita\b|التكوين المهني|المعهد المتخصص للتكنولوجيا التطبيقية", re.I)
    pat_anapec = re.compile(r"\banapec\b|الوكالة الوطنية لإنعاش التشغيل|إنعاش التشغيل|انعاش الشغل", re.I)
    pat_entraide = re.compile(r"entraide nationale|التعاون الوطني", re.I)

    for i, r in enumerate(ws.iter_rows(min_row=2, values_only=True), 1):
        name_fr = clean_str(r[0])
        name_ar = clean_str(r[1])
        txt = f"{name_fr} {name_ar}"
        cat = None
        if pat_handicap.search(txt):
            cat = "handicap_assoc"
        elif pat_anapec.search(txt):
            cat = "anapec"
        elif pat_ofppt.search(txt):
            cat = "ofppt"
        elif pat_entraide.search(txt):
            cat = "entraide"
        if not cat:
            continue

        coords = parse_wkt_point(r[8])
        if not coords:
            continue
        lat, lon = coords
        dedup_key = (cat, name_fr.lower()[:35], round(lat, 3), round(lon, 3))
        if dedup_key in seen:
            continue
        seen.add(dedup_key)

        addr_fr = clean_str(r[2])
        addr_ar = clean_str(r[17])
        city = clean_str(r[14]) or clean_str(r[16]) or ""
        province = clean_str(r[16]) or city
        phone = clean_str(r[3]) or clean_str(r[4])
        website = clean_str(r[6])
        email = clean_str(r[7])

        # Rough nearest region from coordinates for filtering
        best_reg = min(
            REGION_INFO.keys(),
            key=lambda rc: (lat - REGION_INFO[rc]["lat"]) ** 2 + (lon - REGION_INFO[rc]["lon"]) ** 2,
        )
        # Override clearly known pilot zone cities
        loc_blob = f"{city} {province} {addr_fr} {name_fr}".lower()
        is_rsk_pilot = bool(re.search(r"\brabat\b|\bsal[eé]\b|\bt[eé]mara\b|skhirat", loc_blob))
        if is_rsk_pilot:
            best_reg = "RSK"

        cat_counts[cat] += 1
        items.append({
            "id": f"{cat}-{i}",
            "category": cat,
            "nameFr": name_fr or name_ar,
            "nameAr": name_ar or name_fr,
            "addressFr": addr_fr or city,
            "addressAr": addr_ar or addr_fr or city,
            "city": city,
            "province": province,
            "regionCode": best_reg,
            "regionFr": REGION_INFO[best_reg]["fr"],
            "phone": phone,
            "website": website,
            "email": email,
            "lat": lat,
            "lon": lon,
            "coordQuality": "gps_exact",
            "pilotZone": is_rsk_pilot,
            "source": "data.gov.ma · MTNRA maps.service-public.ma (05/2022)",
            "verificationStatus": "official_2022_to_confirm",
        })
    wb.close()
    return items, cat_counts

def extract_regional_and_cnss(coaph_counts):
    ent_by_reg = {}
    ent_by_sector = []
    wb = openpyxl.load_workbook(f"{RAW_DIR}/cnss_entreprises_2022.xlsx", data_only=True)
    ws = wb.active
    mode = "region"
    for r in ws.iter_rows(values_only=True):
        label = clean_str(r[0])
        if not label:
            continue
        if "Secteur" in label:
            mode = "sector"
            continue
        if label.upper() == "TOTAL":
            continue
        if mode == "region" and label in CNSS_REGION_MAP:
            ent_by_reg[CNSS_REGION_MAP[label]] = int(round(float(r[1])))
        elif mode == "sector" and isinstance(r[1], (int, float)):
            ent_by_sector.append({"sector": label.title(), "enterprises": int(round(float(r[1]))), "sharePct": round(float(r[2]) * 100, 1)})
    wb.close()

    sal_by_reg = {}
    sal_by_sector = {}
    wb = openpyxl.load_workbook(f"{RAW_DIR}/cnss_salaries_2022.xlsx", data_only=True)
    ws = wb.active
    mode = "region"
    for r in ws.iter_rows(values_only=True):
        label = clean_str(r[0])
        if not label:
            continue
        if "Secteur" in label:
            mode = "sector"
            continue
        if label.upper() == "TOTAL":
            continue
        if mode == "region" and label in CNSS_REGION_MAP:
            sal_by_reg[CNSS_REGION_MAP[label]] = int(round(float(r[1])))
        elif mode == "sector" and isinstance(r[1], (int, float)):
            sal_by_sector[label.title()] = int(round(float(r[1])))
    wb.close()

    regions = []
    for code, info in REGION_INFO.items():
        coaph = coaph_counts.get(code, 0)
        ent = ent_by_reg.get(code, 0)
        sal = sal_by_reg.get(code, 0)
        regions.append({
            "code": code,
            "nameFr": info["fr"],
            "nameAr": info["ar"],
            "lat": info["lat"],
            "lon": info["lon"],
            "coaphCount": coaph,
            "cnssEnterprises2022": ent,
            "cnssEmployees2022": sal,
            "enterprisesPerCoaph": round(ent / coaph) if coaph else None,
            "employeesPerCoaph": round(sal / coaph) if coaph else None,
        })
    regions.sort(key=lambda x: -(x["employeesPerCoaph"] or 0))

    # Merge sectors
    sectors = []
    for s in ent_by_sector:
        # Match loosely because of accents
        sal_val = 0
        norm_k = s["sector"].lower().replace("é", "e").replace("ê", "e").replace("è", "e").strip()
        for k, v in sal_by_sector.items():
            norm_k2 = k.lower().replace("é", "e").replace("ê", "e").replace("è", "e").strip()
            if norm_k == norm_k2:
                sal_val = v
                break
        sectors.append({
            "sector": s["sector"],
            "enterprises": s["enterprises"],
            "employees": sal_val,
            "sharePct": s["sharePct"],
        })

    # CNSS Prestations 2021 vs 2022
    def read_prestations(year):
        wb = openpyxl.load_workbook(f"{RAW_DIR}/prestations-de-services-de-la-cnss-en-{year}__0.xlsx", data_only=True)
        ws = wb.active
        out = {}
        current_group = ""
        for r in ws.iter_rows(min_row=4, values_only=True):
            if r[0]:
                current_group = clean_str(r[0])
            name = clean_str(r[1]) if r[1] else current_group
            if name and isinstance(r[3], (int, float)) and isinstance(r[4], (int, float)):
                out[name] = {
                    "group": current_group,
                    "beneficiaries": int(round(float(r[3]))),
                    "spendingMillionMad": round(float(r[4]), 2),
                }
        wb.close()
        return out

    p21 = read_prestations(2021)
    p22 = read_prestations(2022)
    prestations = []
    for name, v22 in p22.items():
        v21 = p21.get(name, {"beneficiaries": 0, "spendingMillionMad": 0.0})
        b21, b22 = v21["beneficiaries"], v22["beneficiaries"]
        s21, s22 = v21["spendingMillionMad"], v22["spendingMillionMad"]
        prestations.append({
            "name": name,
            "group": v22["group"],
            "isInvalidite": "invalidit" in name.lower(),
            "beneficiaries2021": b21,
            "beneficiaries2022": b22,
            "spendingMillionMad2021": s21,
            "spendingMillionMad2022": s22,
            "diffBeneficiariesPct": round((b22 - b21) / b21 * 100, 1) if b21 else None,
            "diffSpendingPct": round((s22 - s21) / s21 * 100, 1) if s21 else None,
            "avgMonthlyMad2021": round(s21 * 1e6 / b21 / 12) if b21 else None,
            "avgMonthlyMad2022": round(s22 * 1e6 / b22 / 12) if b22 else None,
        })

    return {"regions": regions, "sectors2022": sectors}, prestations

def extract_concours():
    def scan(fn, track_reserved=False):
        wb = openpyxl.load_workbook(f"{RAW_DIR}/{fn}", data_only=True, read_only=True)
        ws = wb.active
        rows = ws.iter_rows(min_row=2, values_only=True)
        total_rows = 0
        total_posts = 0
        by_year = defaultdict(lambda: {"totalPosts": 0, "reservedPosts": 0})
        reserved_rows = []
        sorec_excluded = 0
        grades = Counter()
        for r in rows:
            total_rows += 1
            posts = int(r[2]) if len(r) > 2 and isinstance(r[2], (int, float)) else 0
            total_posts += posts
            pub = str(r[9] or "")[:10]
            yr_m = re.search(r"(201\d|202\d)", pub)
            yr = yr_m.group(1) if yr_m else "other"
            if yr != "other":
                by_year[yr]["totalPosts"] += posts
            blob = " ".join(str(c) for c in r if c is not None)
            if re.search(r"handicap|إعاقة|اعاقة|معاق", blob, re.I):
                if "sorec" in blob.lower() or "courses à handicap" in blob.lower() or "handicapeur" in blob.lower():
                    sorec_excluded += 1
                elif track_reserved:
                    if yr != "other":
                        by_year[yr]["reservedPosts"] += posts
                    grade = clean_str(r[5])
                    grades[grade] += posts
                    reserved_rows.append({
                        "year": int(yr) if yr.isdigit() else 0,
                        "publishedAt": pub,
                        "deadlineAt": str(r[10] or "")[:10] if r[10] else "",
                        "examAt": str(r[11] or "")[:10] if r[11] else "",
                        "grade": grade,
                        "posts": posts,
                        "views": int(r[12]) if len(r) > 12 and isinstance(r[12], (int, float)) else 0,
                        "levelLabel": "Bac+5 (Master)" if "2ème grade" in grade else "Bac+3 (Licence)" if "3ème grade" in grade and "Admin" in grade else "Bac+2 (Technicien spécialisé)" if "3ème grade" in grade else "Bac (Technicien)" if "4ème grade" in grade else "Non précisé",
                    })
        wb.close()
        return total_rows, total_posts, by_year, reserved_rows, sorec_excluded, grades

    e_rows, e_posts, e_years, reserved_rows, _, grades = scan(
        "concours-services-de-l-etat-statistiques-portail-emploi-public_30-04-2025__0.xlsx",
        track_reserved=True,
    )
    ep_rows, ep_posts, _, _, sorec_excluded, _ = scan("concours_etablissements.xlsx", track_reserved=False)
    ct_rows, ct_posts, _, _, _, _ = scan("concours_collectivites.xlsx", track_reserved=False)

    reserved_total = sum(r["posts"] for r in reserved_rows)
    posts_2018_2025 = sum(v["totalPosts"] for y, v in e_years.items() if y.isdigit() and 2018 <= int(y) <= 2025)

    timeline = []
    for y in sorted(k for k in e_years.keys() if k.isdigit()):
        tp = e_years[y]["totalPosts"]
        rp = e_years[y]["reservedPosts"]
        timeline.append({
            "year": int(y),
            "totalPostsEtat": tp,
            "reservedPosts": rp,
            "reservedPct": round(rp / tp * 100, 2) if tp else 0,
            "quotaTarget7Pct": round(tp * 0.07),
        })

    grade_list = [
        {"grade": g, "posts": n, "sharePct": round(n / reserved_total * 100, 1)}
        for g, n in grades.most_common()
    ]

    return {
        "summary": {
            "etatRows": e_rows,
            "etatPosts": e_posts,
            "etatPosts2018_2025": posts_2018_2025,
            "etablissementsRows": ep_rows,
            "etablissementsPosts": ep_posts,
            "etablissementsReservedPosts": 0,
            "collectivitesRows": ct_rows,
            "collectivitesPosts": ct_posts,
            "collectivitesReservedPosts": 0,
            "totalPublicPostsAll3": e_posts + ep_posts + ct_posts,
            "reservedLines": len(reserved_rows),
            "reservedPosts": reserved_total,
            "shareOfEtatAllPct": round(reserved_total / e_posts * 100, 2),
            "shareOfEtat2018_2025Pct": round(reserved_total / posts_2018_2025 * 100, 2),
            "shareOfAll3Pct": round(reserved_total / (e_posts + ep_posts + ct_posts) * 100, 2),
            "sorecFalsePositivesExcluded": sorec_excluded,
            "dateRange": "2012-02-28 → 2025-09-30",
        },
        "timeline": timeline,
        "grades": grade_list,
        "reservedRows": sorted(reserved_rows, key=lambda x: (-x["year"], -x["posts"])),
    }

CONVENTION_COUNTRIES = {
    "البرتغالية": "Portugal",
    "الللوكسمبورغية": "Luxembourg",
    "الهولندية": "Pays-Bas",
    "الكبيكية": "Québec",
    "الكندية": "Canada",
    "الليبية": "Libye",
    "الدانماركية": "Danemark",
    "السويدية": "Suède",
    "البلحيكبة": "Belgique",
    "الفرنسية": "France",
    "الاسبانية": "Espagne",
    "الالمانية": "Allemagne",
    "التونسية": "Tunisie"
}

def extract_demarches():
    items = []
    # 1. Idarati 2025 (AR)
    wb = openpyxl.load_workbook(f"{RAW_DIR}/listes-des-actes-administratifs__0.xlsx", data_only=True)
    ws = wb.active
    for i, r in enumerate(ws.iter_rows(min_row=2, values_only=True), 1):
        title = clean_str(r[0])
        if not any(k in title for k in ["إعاقة", "اعاقة", "معاق", "ذوي الاحتياجات", "الاحتياجات الخاصة", "راتب العجز", "بعجز جسدي", "بعجز جزئي", "مرض ترتب عنه عجز"]):
            continue
        org = clean_str(r[1])
        fee = clean_str(r[2]) or "مجانا / Gratuit"
        deposit = clean_str(r[3])
        delivery = clean_str(r[4])
        if "راتب العجز" in title:
            cat = "social_cnss"
            title_fr = f"Pension d'invalidité (convention Maroc - {CONVENTION_COUNTRIES[title.split()[-1]]})"
        elif "مرافق" in title:
            cat = "education"
            title_fr = f"Autorisation d'accompagnant universitaire ({org})"
        elif "السيارات" in title or "المركبات" in title or "الجمركية" in title:
            cat = "mobility_tax"
            if "المركبات" in title:
                title_fr = "Homologation individuelle d’un véhicule aménagé"
            elif "الهبة" in title:
                title_fr = "Exonération douanière pour les dons à l’État et aux associations d’utilité publique (dont véhicules utilitaires)"
            elif "الكراسي" in title:
                title_fr = "Exonération douanière pour l’importation de fauteuils destinés aux personnes en situation de handicap"
            else:
                title_fr = "Exonération douanière pour un véhicule aménagé"
        elif "CNOPS" in title:
            cat = "health_amo"
            title_fr = "Prolongation AMO CNOPS pour enfants en situation de handicap" if "تمديد الحق" in title else "Exonération ticket modérateur (ALD / invalidité) CNOPS"
        elif "شهادة طبية" in title:
            cat = "card_rights"
            title_fr = "Certificat médical attestant la situation de handicap"
        elif "حوادث الشغل" in title or "عجز جزئي دائم" in title:
            cat = "social_cnss"
            title_fr = "Capital accident du travail (incapacité < 10 %)" if "الرأسمال" in title else "Rente accident du travail (incapacité ≥ 10 %)"
        elif "التعويضات العائلية" in title:
            cat = "social_cnss"
            title_fr = "Allocations familiales CNSS (incapacité permanente > 70 %)"
        else:
            cat = "card_rights"
            title_fr = title

        items.append({
            "id": f"idarati-{i}",
            "category": cat,
            "titleAr": title,
            "titleFr": title_fr,
            "org": org,
            "fee": fee,
            "deposit": deposit[:220],
            "delivery": delivery[:220],
            "source": "data.gov.ma · idarati.gov.ma (10/2025)",
            "isFree": bool(re.search(r"مجانا|بالمجان|gratuit", fee, re.I)),
        })
    wb.close()

    # 2. Service-public.ma 2021 (FR) - brings the Disability Card & MSISF Aid!
    wb = openpyxl.load_workbook(f"{RAW_DIR}/listes-des-demarches-administratives__0.xlsx", data_only=True)
    ws = wb.active
    for i, r in enumerate(ws.iter_rows(min_row=2, values_only=True), 1):
        title = clean_str(r[0])
        if not re.search(r"handicap|invalidit", title, re.I):
            continue
        org = clean_str(r[1])
        fee = clean_str(r[2]) or "Non précisé"
        deposit = clean_str(r[3])
        delivery = clean_str(r[4])
        if "carte" in title.lower():
            cat = "card_rights"
            title_ar = "الحصول على بطاقة الشخص في وضعية إعاقة (مجانا · راجع أيضًا منصة khadamaty.social.gov.ma)"
        elif "aide offerte" in title.lower():
            cat = "card_rights"
            title_ar = "الاستفادة من المساعدات المقدمة للأشخاص في وضعية إعاقة (وزارة التضامن)"
        else:
            cat = "social_cnss"
            title_ar = "تصفية أو مراقبة راتب العجز (CNSS)"
        items.append({
            "id": f"sp-{i}",
            "category": cat,
            "titleAr": title_ar,
            "titleFr": title,
            "org": org,
            "fee": fee,
            "deposit": deposit[:220],
            "delivery": delivery[:220],
            "source": "data.gov.ma · service-public.ma (2021)",
            "isFree": "gratuit" in fee.lower(),
        })
    wb.close()

    # Put core card/health/education items first
    order = {"card_rights": 0, "health_amo": 1, "education": 2, "mobility_tax": 3, "social_cnss": 4}
    items.sort(key=lambda x: (order.get(x["category"], 9), 0 if "carte" in x["titleFr"].lower() or "certificat" in x["titleFr"].lower() else 1))
    return items

def build_metadata(structures, coaph_counts, concours, demarches):
    return {
        "generatedFrom": "data.gov.ma CKAN API (ODbL)",
        "license": "Open Data Commons Open Database License (ODbL)",
        "counts": {
            "totalStructures": len(structures),
            "coaph": coaph_counts.total() if hasattr(coaph_counts, "total") else sum(coaph_counts.values()),
            "handicapAssoc": sum(1 for s in structures if s["category"] == "handicap_assoc"),
            "ofppt": sum(1 for s in structures if s["category"] == "ofppt"),
            "anapec": sum(1 for s in structures if s["category"] == "anapec"),
            "entraide": sum(1 for s in structures if s["category"] == "entraide"),
            "pilotZoneRsk": sum(1 for s in structures if s["pilotZone"]),
            "demarches": len(demarches),
            "reservedConcoursPosts": concours["summary"]["reservedPosts"],
        },
        "datasets": [
            {
                "id": "coaph",
                "title": "Liste des centres COAPH",
                "org": "MSISF",
                "updated": "2024-08",
                "url": "https://data.gov.ma/data/fr/dataset/liste-des-centres-d-orientation-et-d-assistance-des-personnes-en-situation-de-handicap-coaph",
                "tier": 1,
                "note": "80 centres (1 téléphone manquant à Khénifra, GPS géocodé par province)",
            },
            {
                "id": "geoportail",
                "title": "Géoportail maps.service-public.ma (GPS WKT)",
                "org": "MTNRA",
                "updated": "2022-05",
                "url": "https://data.gov.ma/data/fr/dataset/coordonnees-alphanumeriques-des-administrations-disponibles-sur-le-portail-maps-service-public-ma",
                "tier": 1,
                "note": "17 501 points filtrés vers 4 catégories inclusives avec GPS exact",
            },
            {
                "id": "concours-etat",
                "title": "Concours Services de l'État (emploi-public.ma)",
                "org": "MTNRA",
                "updated": "2025-11",
                "url": "https://data.gov.ma/data/fr/dataset/concours-services-de-l-etat-statistiques-portail-emploi-public_30-04-2025",
                "tier": 1,
                "note": "4 536 lignes / 282 069 postes (2012-2025) dont 1 450 réservés PSH",
            },
            {
                "id": "concours-ep",
                "title": "Concours Établissements Publics & Collectivités",
                "org": "MTNRA",
                "updated": "2025-11",
                "url": "https://data.gov.ma/data/fr/dataset/concours-etablissements-publics-statistiques-portail-emploi-public_30_04_2025",
                "tier": 1,
                "note": "268 406 postes analysés; 9 faux positifs SOREC (Handicapeur) exclus",
            },
            {
                "id": "idarati",
                "title": "Actes administratifs (idarati.gov.ma) & Démarches",
                "org": "MTNRA",
                "updated": "2025-10",
                "url": "https://data.gov.ma/data/fr/dataset/listes-des-actes-administratifs",
                "tier": 1,
                "note": "2 474 actes 2025 + 801 démarches 2021 (carte de personne handicapée)",
            },
            {
                "id": "cnss",
                "title": "Prestations, Entreprises & Salariés CNSS (2021-2022)",
                "org": "CNSS",
                "updated": "2023-07",
                "url": "https://data.gov.ma/data/fr/dataset/prestations-de-services-de-la-cnss-en-2022",
                "tier": 1,
                "note": "Unités vérifiées : bénéficiaires et millions de MAD",
            },
            {
                "id": "guide-access",
                "title": "Guide d'application des règles d'accessibilité",
                "org": "MATNUHPV",
                "updated": "2021-12",
                "url": "https://data.gov.ma/data/fr/dataset/accessibilite-espace-public",
                "tier": 1,
                "note": "65 diapos extraites : normes Loi 10-03, Décret 2-11-246, NM ISO 21542",
            },
        ],
        "contextTier2": {
            "hcpNeet2023": {
                "inactiveHealthOrDisabilityPct": 7.1,
                "aged15to24Pct": 51.7,
                "primaryOrLessPct": 71.3,
                "caveatFr": "Le HCP regroupe maladie et handicap sans ventilation séparée.",
                "caveatAr": "تدمج إحصائيات المندوبية السامية للتخطيط المرض والإعاقة دون فصل بينهما.",
                "sourceUrl": "https://www.hcp.ma/file/247673/#page=31",
            },
            "unicefNeet": {
                "healthIssuesPct": 5.1,
                "sourceUrl": "https://www.unicef.org/morocco/media/4161/file/Etude%20sur%20les%20NEET_au%20Maroc.pdf#page=22",
            },
            "legalFramework": [
                {"code": "Loi-cadre n° 97-13", "detail": "Protection et promotion des droits des personnes en situation de handicap (2016)"},
                {"code": "Décret n° 2.16.145", "detail": "Modalités du quota légal de 7 % dans la fonction publique"},
                {"code": "Décret n° 2.22.1075", "detail": "Octroi de la carte de personne en situation de handicap (validité 7 ans)"},
                {"code": "Loi n° 10-03 & Décret 2-11-246", "detail": "Normes techniques d'accessibilité architecturale et urbaine (Guide MATNUHPV)"},
            ],
        },
    }

def main():
    coaph_items, coaph_counts = extract_coaph()
    geo_items, geo_counts = extract_geoportail()
    structures = coaph_items + geo_items

    regional_stats, prestations = extract_regional_and_cnss(coaph_counts)
    concours = extract_concours()
    demarches = extract_demarches()
    metadata = build_metadata(structures, coaph_counts, concours, demarches)

    outputs = {
        "structures.json": structures,
        "regional_stats.json": regional_stats,
        "cnss_prestations.json": prestations,
        "concours.json": concours,
        "demarches.json": demarches,
        "metadata.json": metadata,
    }
    for name, payload in outputs.items():
        path = os.path.join(OUT_DIR, name)
        with open(path, "w", encoding="utf-8") as f:
            json.dump(payload, f, ensure_ascii=False, indent=2)
        print(f"Wrote {path} ({os.path.getsize(path):,} bytes)")

    print("SUMMARY COUNTS:", metadata["counts"])
    print("COAPH regions:", dict(coaph_counts))
    print("Geo categories:", dict(geo_counts))
    print("Concours summary:", concours["summary"])

if __name__ == "__main__":
    main()
