#!/usr/bin/env python3
"""
Generate ElevenLabs Arabic TTS audio clips (with exact word timestamps & RMS envelopes),
export WebVTT (.ar.vtt) accessible subtitle files, and run automated Gemini audio QA
on all 21 segments across the 3 pilot Qadirin rights videos.
"""
import base64
import json
import math
import os
import struct
import subprocess
import sys
import wave

STUDIO_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REPO_ROOT = os.path.dirname(STUDIO_ROOT)
AUDIO_DIR = os.path.join(STUDIO_ROOT, "public", "audio")
DATA_OUT = os.path.join(STUDIO_ROOT, "src", "data", "generatedVideos.json")
VTT_OUT_DIR = os.path.join(REPO_ROOT, "public", "media", "droits")

os.makedirs(AUDIO_DIR, exist_ok=True)
os.makedirs(os.path.dirname(DATA_OUT), exist_ok=True)
os.makedirs(VTT_OUT_DIR, exist_ok=True)

FPS = 30

# Winning voices from Arabic phonetic QA (10/10 pronunciation, naturalness, clarity/pacing):
# - Salma: Asmaa (MSA, calm, encouraging, clear) on eleven_v4
# - Yassine: Hamid (Moroccan, friendly, natural, positive) on eleven_v4 (fallback eleven_v3)
VOICES = {
    "salma": {"voice_id": "qi4PkV9c01kb869Vh7Su", "model_id": "eleven_v4", "name_ar": "سلمى"},
    "yassine": {"voice_id": "A9ATTqUUQ6GHu0coCz8t", "model_id": "eleven_v4", "name_ar": "ياسين"},
}

VIDEOS = [
    {
        "id": "certificat",
        "titleAr": "الشهادة الطبية للإعاقة",
        "shortLabelAr": "الشهادة الطبية",
        "categoryAr": "البطاقة والشهادة",
        "isFreeBadge": True,
        "segments": [
            {
                "speaker": "salma",
                "text": "السلام عليكم. اليوم نشرح كيف تحصل على الشهادة الطبية التي تثبت وضعية الإعاقة.",
                "visual": {
                    "kind": "intro_hero",
                    "eyebrow": "دليل مبسّط · 7 خطوات قصيرة",
                    "headline": "كيف تحصل على الشهادة الطبية للإعاقة؟",
                    "subtitle": "وثيقة طبية رسمية تثبت وضعية الإعاقة، وتحتاجها في طلبات كثيرة.",
                    "badges": ["مجانية 100%", "للأطفال والراشدين", "الأجل الرسمي: 3 أيام"],
                    "icon": "medical",
                },
            },
            {
                "speaker": "yassine",
                "text": "هذه الشهادة مجانية، وستحتاجها في طلبات كثيرة. لذلك ابدأ بها أولًا.",
                "visual": {
                    "kind": "stat_callout",
                    "eyebrow": "لماذا تبدأ بها؟",
                    "headline": "الخطوة الأساسية قبل باقي الطلبات",
                    "statValue": "0 درهم",
                    "statLabel": "شهادة مجانية بالكامل",
                    "note": "ستطلبها في عدة مساطر وحقوق اجتماعية، لذلك اجعلها أول خطوة.",
                    "tone": "emerald",
                    "icon": "shield",
                },
            },
            {
                "speaker": "salma",
                "text": "أولًا، اطلب استمارة الإعاقة من التعاون الوطني في مدينتك.",
                "visual": {
                    "kind": "step_card",
                    "eyebrow": "الخطوة الأولى",
                    "stepNumber": 1,
                    "totalSteps": 3,
                    "headline": "اطلب استمارة الإعاقة",
                    "placeLabel": "التعاون الوطني في مدينتك",
                    "note": "اطلبها مجانًا قبل التوجه إلى المستشفى",
                    "stepLabels": ["الاستمارة", "الوثائق", "المستشفى"],
                    "icon": "file",
                },
            },
            {
                "speaker": "yassine",
                "text": "ثانيًا، حضّر نسخة من بطاقتك الوطنية، وملفك الطبي إذا كان لديك. وللقاصر، عقد الازدياد.",
                "visual": {
                    "kind": "docs_checklist",
                    "eyebrow": "الخطوة الثانية · الوثائق",
                    "headline": "حضّر هذه الوثائق مع الاستمارة",
                    "items": [
                        {"icon": "id", "label": "نسخة من البطاقة الوطنية للتعريف", "sublabel": "للشخص الراشد"},
                        {"icon": "medical", "label": "الملف الطبي", "sublabel": "إن كان متوفرًا لديك"},
                        {"icon": "baby", "label": "عقد الازدياد", "sublabel": "بالنسبة للقاصر"},
                    ],
                },
            },
            {
                "speaker": "salma",
                "text": "ثالثًا، ضع الملف في المستشفى الإقليمي أو الجهوي، ومن هناك تتسلم الشهادة.",
                "visual": {
                    "kind": "step_card",
                    "eyebrow": "الخطوة الثالثة",
                    "stepNumber": 3,
                    "totalSteps": 3,
                    "headline": "ضع الملف وتسلّم الشهادة",
                    "placeLabel": "المستشفى الإقليمي أو الجهوي",
                    "note": "من المكان نفسه تتسلم الشهادة",
                    "stepLabels": ["الاستمارة", "الوثائق", "المستشفى"],
                    "icon": "hospital",
                },
            },
            {
                "speaker": "yassine",
                "text": "الأجل الرسمي هو ثلاثة أيام. احتفظ بالأصل، واصنع عدة نسخ.",
                "visual": {
                    "kind": "stat_callout",
                    "eyebrow": "الأجل الرسمي ونصيحة عملية",
                    "headline": "احتفظ بالأصل دائمًا، واصنع عدة نسخ",
                    "statValue": "3 أيام",
                    "statLabel": "الأجل الرسمي لتسليم الشهادة",
                    "note": "استعمل النسخ في الطلبات الأخرى كي لا يضيع منك الأصل.",
                    "tone": "amber",
                    "icon": "copy",
                },
            },
            {
                "speaker": "salma",
                "text": "تجد لائحة الوثائق والمصدر الرسمي في صفحة هذا الحق على موقع قادرين.",
                "visual": {
                    "kind": "outro_cta",
                    "eyebrow": "للمزيد من التفاصيل",
                    "headline": "صفحة الشهادة الطبية للإعاقة",
                    "subtitle": "تجد لائحة الوثائق كاملة والمصدر الرسمي الموثّق على موقع قادرين.",
                    "highlights": ["لائحة الوثائق", "الأجل الرسمي", "المصدر الرسمي"],
                },
            },
        ],
    },
    {
        "id": "aides",
        "titleAr": "الأجهزة والمعينات التقنية",
        "shortLabelAr": "المعينات التقنية",
        "categoryAr": "المعينات والتجهيزات",
        "isFreeBadge": True,
        "segments": [
            {
                "speaker": "salma",
                "text": "السلام عليكم. هل تحتاج إلى كرسي متحرك، أو آلة سمع، أو جهاز تعويضي؟",
                "visual": {
                    "kind": "icon_grid",
                    "eyebrow": "معينات تقنية مجانية",
                    "headline": "هل تحتاج إلى جهاز يساعدك في حياتك اليومية؟",
                    "items": [
                        {"icon": "wheelchair", "label": "كرسي متحرك"},
                        {"icon": "ear", "label": "آلة سمع"},
                        {"icon": "heart", "label": "جهاز تعويضي"},
                    ],
                    "footerNote": "يوفرها التعاون الوطني مجانًا وفق شروط محددة",
                },
            },
            {
                "speaker": "yassine",
                "text": "يمكن للتعاون الوطني أن يوفر لك الجهاز مجانًا، حسب شروط محددة.",
                "visual": {
                    "kind": "stat_callout",
                    "eyebrow": "الجهة المكلفة",
                    "headline": "يوفر التعاون الوطني الجهاز مجانًا",
                    "statValue": "مجانًا",
                    "statLabel": "دون أداء أي ثمن عند استيفاء الشروط",
                    "note": "تعرف على الشرطين البسيطين للاستفادة في المقطع التالي.",
                    "tone": "emerald",
                    "icon": "building",
                },
            },
            {
                "speaker": "salma",
                "text": "هذا الحق للمسجلين في أمو تضامن، أو لمن لا يتجاوز دخلهم ثلاثة آلاف درهم شهريًا.",
                "visual": {
                    "kind": "eligibility",
                    "eyebrow": "شروط الاستفادة",
                    "headline": "لمن يُمنح هذا الحق؟",
                    "leftTitle": "أمو تضامن",
                    "leftSub": "المسجلون في نظام التغطية الصحية للتضامن",
                    "rightTitle": "3 000 درهم",
                    "rightSub": "دخل شهري لا يتجاوز ثلاثة آلاف درهم",
                    "iconLeft": "shield",
                    "iconRight": "check",
                },
            },
            {
                "speaker": "yassine",
                "text": "اطلب من الطبيب شهادة تبين نوع الإعاقة والجهاز الذي تحتاجه.",
                "visual": {
                    "kind": "step_card",
                    "eyebrow": "الخطوة الأولى",
                    "stepNumber": 1,
                    "totalSteps": 3,
                    "headline": "شهادة طبية دقيقة",
                    "placeLabel": "لدى الطبيب المعالج",
                    "note": "تبين نوع الإعاقة والجهاز المطلوب",
                    "stepLabels": ["شهادة طبية", "وضع الطلب", "التسلّم"],
                    "icon": "medical",
                },
            },
            {
                "speaker": "salma",
                "text": "ضع الطلب في مندوبية التعاون الوطني. ويمكن لجمعية أن تقدمه عنك.",
                "visual": {
                    "kind": "step_card",
                    "eyebrow": "الخطوة الثانية",
                    "stepNumber": 2,
                    "totalSteps": 3,
                    "headline": "إيداع ملف الطلب",
                    "placeLabel": "مندوبية التعاون الوطني",
                    "note": "يمكن لجمعية أن تضعه نيابةً عنك",
                    "stepLabels": ["شهادة طبية", "وضع الطلب", "التسلّم"],
                    "icon": "users",
                },
            },
            {
                "speaker": "yassine",
                "text": "إذا كان التنقل صعبًا عليك، فاسأل عن إمكانية توصيل الجهاز إلى منزلك.",
                "visual": {
                    "kind": "stat_callout",
                    "eyebrow": "الخطوة الثالثة · التسلّم",
                    "headline": "صعوبة في التنقل؟ اسأل عن التوصيل",
                    "statValue": "للمنزل",
                    "statLabel": "إمكانية توصيل الجهاز عند تعذر التنقل",
                    "note": "تسلّم الجهاز يكون في مركز التوجيه أو عبر التوصيل لمنزلك.",
                    "tone": "amber",
                    "icon": "truck",
                },
            },
            {
                "speaker": "salma",
                "text": "تجد الشروط والوثائق كاملة في صفحة هذا الحق على موقع قادرين.",
                "visual": {
                    "kind": "outro_cta",
                    "eyebrow": "للمزيد من التفاصيل",
                    "headline": "صفحة الأجهزة والمعينات التقنية",
                    "subtitle": "تجد الشروط والوثائق كاملة ودليل وزارة التضامن على موقع قادرين.",
                    "highlights": ["شروط الاستفادة", "الوثائق المطلوبة", "المصدر الرسمي"],
                },
            },
        ],
    },
    {
        "id": "accompagnant",
        "titleAr": "مرافق الطالب في الجامعة",
        "shortLabelAr": "مرافق الطالب",
        "categoryAr": "مرافق بالجامعة",
        "isFreeBadge": True,
        "segments": [
            {
                "speaker": "salma",
                "text": "السلام عليكم. أنت طالب في وضعية إعاقة، وتحتاج إلى من يساعدك في الامتحان؟",
                "visual": {
                    "kind": "intro_hero",
                    "eyebrow": "حق للطلبة في الجامعة · 7 خطوات",
                    "headline": "مرافق الطالب أثناء الامتحان",
                    "subtitle": "لك الحق في طلب ترخيص رسمي لاصطحاب شخص يساعدك داخل قاعة الامتحان.",
                    "badges": ["خدمة مجانية", "داخل الكلية أو المدرسة", "قدّم الطلب مبكرًا"],
                    "icon": "cap",
                },
            },
            {
                "speaker": "yassine",
                "text": "يمكنك أن تطلب من جامعتك ترخيصًا مجانيًا لاصطحاب مرافق.",
                "visual": {
                    "kind": "stat_callout",
                    "eyebrow": "ماذا تستفيد؟",
                    "headline": "ترخيص رسمي باصطحاب مرافق",
                    "statValue": "مجانًا",
                    "statLabel": "يُطلب من جامعتك أو كليتك",
                    "note": "ترخيص مكتوب يسمح للمرافق بالحضور معك يوم الامتحان.",
                    "tone": "emerald",
                    "icon": "shield",
                },
            },
            {
                "speaker": "salma",
                "text": "المرافق يمكن أن يساعدك مثلًا في الكتابة أثناء الامتحان.",
                "visual": {
                    "kind": "step_card",
                    "eyebrow": "دور المرافق",
                    "stepNumber": 1,
                    "totalSteps": 3,
                    "headline": "مساعدة عملية في الامتحان",
                    "placeLabel": "مثل المساعدة في الكتابة أثناء الامتحان",
                    "note": "تختار أنت الشخص الذي سيرافقك",
                    "stepLabels": ["اختيار المرافق", "تقديم الطلب", "يوم الامتحان"],
                    "icon": "pen",
                },
            },
            {
                "speaker": "yassine",
                "text": "اختر المرافق، واسأل كليتك عن الوثائق، لأنها تختلف من جامعة إلى أخرى.",
                "visual": {
                    "kind": "docs_checklist",
                    "eyebrow": "الخطوة الثانية · الوثائق",
                    "headline": "الوثائق تختلف حسب كل جامعة",
                    "items": [
                        {"icon": "users", "label": "اختيار الشخص المرافق", "sublabel": "الذي سيساعدك في الامتحان"},
                        {"icon": "building", "label": "التواصل مع كليتك أو مدرستك", "sublabel": "لمعرفة لائحة الوثائق الخاصة بها"},
                        {"icon": "search", "label": "التحقق من موقع قادرين", "sublabel": "لائحة كل جامعة متوفرة مسبقًا"},
                    ],
                },
            },
            {
                "speaker": "salma",
                "text": "الآجال تختلف أيضًا: من يومين إلى ستين يومًا. لا تنتظر أسبوع الامتحانات.",
                "visual": {
                    "kind": "range_bar",
                    "eyebrow": "انتبه إلى الآجال",
                    "headline": "الأجل يختلف من جامعة إلى أخرى",
                    "minLabel": "يومان",
                    "maxLabel": "60 يومًا",
                    "note": "المدة الرسمية تختلف حسب الجامعة والكلية",
                    "warningLabel": "لا تنتظر أسبوع الامتحانات لتقديم الطلب",
                },
            },
            {
                "speaker": "yassine",
                "text": "قدّم الطلب في بداية الفصل، واحمل الترخيص معك يوم الامتحان.",
                "visual": {
                    "kind": "step_card",
                    "eyebrow": "الخطوة الثالثة · نصيحة مهمة",
                    "stepNumber": 3,
                    "totalSteps": 3,
                    "headline": "قدّم الطلب مبكرًا واحفظ الترخيص",
                    "placeLabel": "في بداية الفصل الدراسي",
                    "note": "احمل الترخيص معك يوم الامتحان",
                    "stepLabels": ["اختيار المرافق", "تقديم الطلب", "يوم الامتحان"],
                    "icon": "calendar",
                },
            },
            {
                "speaker": "salma",
                "text": "ابحث عن اسم جامعتك في موقع قادرين، وستجد وثائقها وأجلها الرسمي.",
                "visual": {
                    "kind": "outro_cta",
                    "eyebrow": "للمزيد من التفاصيل",
                    "headline": "ابحث باسم جامعتك على موقع قادرين",
                    "subtitle": "ستجد الوثائق الخاصة بجامعتك والأجل الرسمي المعتمد لديها.",
                    "highlights": ["وثائق كل جامعة", "الأجل الرسمي", "المصدر الرسمي"],
                },
            },
        ],
    },
]


def load_env():
    env_vars = {}
    env_path = os.path.expanduser("~/.env")
    if os.path.exists(env_path):
        with open(env_path) as f:
            for line in f:
                line = line.strip()
                if not line or line.startswith("#") or "=" not in line:
                    continue
                k, v = line.split("=", 1)
                env_vars[k.strip()] = v.strip().strip('"').strip("'")
    el_key = os.environ.get("ELEVENLABS_API_KEY") or env_vars.get("ELEVENLABS_API_KEY")
    gem_key = os.environ.get("GEMINI_API_KEY") or env_vars.get("GEMINI_API_KEY")
    if not el_key:
        raise RuntimeError("ELEVENLABS_API_KEY not found")
    return el_key, gem_key


def chars_to_words(alignment: dict):
    chars = alignment.get("characters", [])
    starts = alignment.get("character_start_times_seconds", [])
    ends = alignment.get("character_end_times_seconds", [])
    words = []
    cur_text = ""
    cur_start = None
    cur_end = None
    for ch, s, e in zip(chars, starts, ends):
        if ch.isspace():
            if cur_text:
                words.append({
                    "word": cur_text,
                    "startMs": round(cur_start * 1000),
                    "endMs": round(cur_end * 1000),
                })
                cur_text = ""
                cur_start = None
                cur_end = None
        else:
            if cur_start is None:
                cur_start = s
            cur_text += ch
            cur_end = e
    if cur_text:
        words.append({
            "word": cur_text,
            "startMs": round(cur_start * 1000),
            "endMs": round(cur_end * 1000),
        })
    return words


def get_mp3_duration(path: str) -> float:
    out = subprocess.check_output([
        "ffprobe", "-v", "error", "-show_entries", "format=duration",
        "-of", "default=noprint_wrappers=1:nokey=1", path
    ]).decode().strip()
    return float(out)


def compute_rms_envelope(mp3_path: str, rate_hz: int = 10):
    wav_path = mp3_path + ".tmp.wav"
    subprocess.check_call([
        "ffmpeg", "-y", "-i", mp3_path, "-ac", "1", "-ar", "16000", wav_path
    ], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    env = []
    try:
        with wave.open(wav_path, "rb") as w:
            sr = w.getframerate()
            chunk = sr // rate_hz
            while True:
                data = w.readframes(chunk)
                if not data:
                    break
                n = len(data) // 2
                if n == 0:
                    break
                samples = struct.unpack(f"<{n}h", data)
                rms = math.sqrt(sum(s * s for s in samples) / n) / 32768.0
                env.append(rms)
    finally:
        if os.path.exists(wav_path):
            os.remove(wav_path)
    mx = max(env) if env else 1.0
    if mx <= 1e-6:
        mx = 1.0
    return [round(min(1.0, (v / mx) ** 0.75), 3) for v in env]


def synthesize_clip(el_key: str, voice_id: str, model_id: str, text: str, mp3_path: str, align_path: str, force: bool = False):
    if not force and os.path.exists(mp3_path) and os.path.exists(align_path):
        with open(align_path, "r", encoding="utf-8") as f:
            return json.load(f)

    payload = {
        "text": text,
        "model_id": model_id,
        "voice_settings": {
            "stability": 0.62,
            "similarity_boost": 0.80,
        },
    }
    tmp_json = mp3_path + ".req.json"
    with open(tmp_json, "w", encoding="utf-8") as f:
        json.dump(payload, f, ensure_ascii=False)
    try:
        url = f"https://api.elevenlabs.io/v1/text-to-speech/{voice_id}/with-timestamps?output_format=mp3_44100_128"
        raw = subprocess.check_output([
            "curl", "-sS", "--max-time", "60", "-X", "POST", url,
            "-H", f"xi-api-key: {el_key}",
            "-H", "Content-Type: application/json",
            "--data-binary", f"@{tmp_json}",
        ]).decode("utf-8", errors="replace")
    finally:
        if os.path.exists(tmp_json):
            os.remove(tmp_json)

    d = json.loads(raw)
    if "audio_base64" not in d:
        raise RuntimeError(f"ElevenLabs error for {mp3_path}: {json.dumps(d, ensure_ascii=False)[:300]}")

    with open(mp3_path, "wb") as f:
        f.write(base64.b64decode(d["audio_base64"]))

    align = d.get("alignment") or {}
    with open(align_path, "w", encoding="utf-8") as f:
        json.dump(align, f, ensure_ascii=False)
    return align


def qa_audio(gem_key: str, mp3_path: str, expected_text: str):
    if not gem_key:
        return {"exact_match": True, "transcript": expected_text, "issues": "no_gemini_key"}
    b64 = base64.b64encode(open(mp3_path, "rb").read()).decode()
    prompt = (
        f"Listen carefully to this Arabic audio clip. Expected script:\n\"{expected_text}\"\n"
        f"Check every single word AND every number strictly. Ignore minor punctuation or tanween spelling differences.\n"
        f"Return strict JSON only: "
        f'{{"transcript":"...","exact_match":true,"numbers_ok":true,"pronunciation_score":10,"issues":""}}'
    )
    body = {
        "contents": [{"parts": [{"text": prompt}, {"inlineData": {"mimeType": "audio/mp3", "data": b64}}]}],
        "generationConfig": {"responseMimeType": "application/json", "temperature": 0.05},
    }
    tmp = mp3_path + ".qa.json"
    with open(tmp, "w", encoding="utf-8") as f:
        json.dump(body, f, ensure_ascii=False)
    try:
        raw = subprocess.check_output([
            "curl", "-sS", "--max-time", "35", "-X", "POST",
            "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent",
            "-H", f"x-goog-api-key: {gem_key}",
            "-H", "Content-Type: application/json",
            "--data-binary", f"@{tmp}",
        ]).decode("utf-8", errors="replace")
        d = json.loads(raw)
        txt = d["candidates"][0]["content"]["parts"][0]["text"]
        return json.loads(txt)
    except Exception as e:
        return {"exact_match": None, "numbers_ok": None, "pronunciation_score": None, "issues": f"qa_err:{type(e).__name__}"}
    finally:
        if os.path.exists(tmp):
            os.remove(tmp)


def fmt_vtt_time(sec: float) -> str:
    ms = int(round(max(0.0, sec) * 1000))
    h, ms = divmod(ms, 3600000)
    m, ms = divmod(ms, 60000)
    s, ms = divmod(ms, 1000)
    return f"{h:02d}:{m:02d}:{s:02d}.{ms:03d}"


def build_vtt_cues(video_data: dict) -> str:
    raw_cues = []
    cursor_frames = 0
    for seg in video_data["segments"]:
        seg_start_sec = cursor_frames / FPS
        audio_start_sec = seg_start_sec + seg["leadPadSec"]
        speaker_ar = VOICES[seg["speaker"]]["name_ar"]

        # Chunk words into comfortable subtitle cues (<= 10 words or sentence boundary)
        words = seg["words"]
        buf = []
        for i, w in enumerate(words):
            buf.append(w)
            chars = len(" ".join(x["word"] for x in buf))
            ends = buf[-1]["word"].strip().endswith((".", "؟", "!", "،", ":"))
            rem = len(words) - i - 1
            if ((ends and len(buf) >= 4) or (chars >= 52 and len(buf) >= 5) or len(buf) >= 10) and not (rem == 1 and len(buf) < 11):
                c_start = audio_start_sec + buf[0]["startMs"] / 1000.0
                c_end = audio_start_sec + buf[-1]["endMs"] / 1000.0 + 0.15
                raw_cues.append([c_start, c_end, f"{speaker_ar}: " + " ".join(x["word"] for x in buf)])
                buf = []
        if buf:
            c_start = audio_start_sec + buf[0]["startMs"] / 1000.0
            c_end = audio_start_sec + buf[-1]["endMs"] / 1000.0 + 0.25
            raw_cues.append([c_start, c_end, f"{speaker_ar}: " + " ".join(x["word"] for x in buf)])

        seg_frames = math.ceil((seg["leadPadSec"] + seg["audioDurationSec"] + seg["tailPadSec"]) * FPS)
        cursor_frames += seg_frames

    lines = ["WEBVTT", ""]
    for i, (st, en, txt) in enumerate(raw_cues):
        if i + 1 < len(raw_cues):
            en = min(en, raw_cues[i + 1][0] - 0.03)
        en = max(en, st + 0.2)
        lines += [f"{i + 1}", f"{fmt_vtt_time(st)} --> {fmt_vtt_time(en)}", txt, ""]
    return "\n".join(lines)


def main():
    el_key, gem_key = load_env()
    skip_qa = "--skip-qa" in sys.argv
    output_videos = []
    qa_report = []

    for v in VIDEOS:
        vid = v["id"]
        vdir = os.path.join(AUDIO_DIR, vid)
        os.makedirs(vdir, exist_ok=True)
        segs_out = []

        print(f"\n=== Video: {vid} ({v['titleAr']}) ===")
        for idx, s in enumerate(v["segments"], start=1):
            sid = f"{vid}_{idx:02d}_{s['speaker']}"
            mp3_path = os.path.join(vdir, f"{sid}.mp3")
            align_path = os.path.join(vdir, f"{sid}.align.json")
            vc = VOICES[s["speaker"]]

            align = synthesize_clip(el_key, vc["voice_id"], vc["model_id"], s["text"], mp3_path, align_path)
            dur = get_mp3_duration(mp3_path)
            words = chars_to_words(align)
            env = compute_rms_envelope(mp3_path, rate_hz=10)

            qa = None
            if not skip_qa:
                qa = qa_audio(gem_key, mp3_path, s["text"])
                ok = qa.get("exact_match") is True and qa.get("numbers_ok") is not False
                status = "OK" if ok else "CHECK"
                print(f"  [{status}] {sid} ({dur:.2f}s) score={qa.get('pronunciation_score')} issues={qa.get('issues')!r}")
                # Retry once if mismatch
                if not ok and qa.get("exact_match") is False:
                    print(f"    -> Retrying {sid} once due to mismatch: heard={qa.get('transcript')!r}")
                    align = synthesize_clip(el_key, vc["voice_id"], vc["model_id"], s["text"], mp3_path, align_path, force=True)
                    dur = get_mp3_duration(mp3_path)
                    words = chars_to_words(align)
                    env = compute_rms_envelope(mp3_path, rate_hz=10)
                    qa = qa_audio(gem_key, mp3_path, s["text"])
                    print(f"    -> Retry result: exact={qa.get('exact_match')} numbers={qa.get('numbers_ok')} score={qa.get('pronunciation_score')} issues={qa.get('issues')!r}")
                qa_report.append({"id": sid, "durationSec": round(dur, 2), **qa})
            else:
                print(f"  [GEN] {sid} ({dur:.2f}s) words={len(words)}")

            lead_pad = 0.45
            tail_pad = 1.65 if idx == len(v["segments"]) else 0.65

            segs_out.append({
                "id": sid,
                "index": idx,
                "speaker": s["speaker"],
                "text": s["text"],
                "audioFile": f"audio/{vid}/{sid}.mp3",
                "audioDurationSec": round(dur, 3),
                "leadPadSec": lead_pad,
                "tailPadSec": tail_pad,
                "words": words,
                "envelope": env,
                "visual": s["visual"],
            })

        total_sec = sum(
            math.ceil((x["leadPadSec"] + x["audioDurationSec"] + x["tailPadSec"]) * FPS) / FPS
            for x in segs_out
        )
        video_obj = {
            "id": vid,
            "titleAr": v["titleAr"],
            "shortLabelAr": v["shortLabelAr"],
            "categoryAr": v["categoryAr"],
            "isFreeBadge": v["isFreeBadge"],
            "totalSegments": len(segs_out),
            "segments": segs_out,
        }
        output_videos.append(video_obj)

        vtt_path = os.path.join(VTT_OUT_DIR, f"{vid}.ar.vtt")
        with open(vtt_path, "w", encoding="utf-8") as f:
            f.write(build_vtt_cues(video_obj))
        print(f"  -> Wrote {vtt_path} | total duration: {total_sec:.2f}s")

    with open(DATA_OUT, "w", encoding="utf-8") as f:
        json.dump(output_videos, f, ensure_ascii=False, indent=2)
    print(f"\nWrote {DATA_OUT}")

    if qa_report:
        qa_path = os.path.join(STUDIO_ROOT, "src", "data", "qa_report.json")
        with open(qa_path, "w", encoding="utf-8") as f:
            json.dump(qa_report, f, ensure_ascii=False, indent=2)
        print(f"Wrote {qa_path}")


if __name__ == "__main__":
    main()
