# تشغيل الصوت الطبيعي مفتوح المصدر (TTS) داخل **Qadirin · قادرين**

التطبيق الآن مزوّد بمحرك صوت **هجين** ([ttsPlayer.ts](file:///Users/hafida/Downloads/Makani/src/utils/ttsPlayer.ts)) يبحث تلقائيًا بهذا الترتيب:
1. **مقاطع صوت جاهزة بجودة استوديو (`public/audio/<lang>/<clipId>.mp3`)** — *صفر تأخير وتعمل أوفلاين حتى لو انقطع الأنترنت في قاعة العرض!*
2. **خادم عصبي محلي مفتوح المصدر (`Tilas/neutts-air-darija-v1`, رخصة `Apache-2.0`)** لتوليد أي نص جديد ديناميكيًا على CPU.
   وبدونه: المسار `/api/tts` (Azure Speech) بنفس أصوات التسجيلات.

لا يُستعمل صوت المتصفح الآلي أبدًا: إذا لم يتوفر صوت طبيعي تظهر رسالة للمستخدم.

---

## الخيار 1 (موصى به للهاكاثون): توليد 12 مقطعًا بالدارجة + الفرنسية عبر `Golha` على Google Colab T4 مجانًا

موديل **`Oussamamaat/golha-darija-tts`** هو الأفضل للدارجة المغربية مع الخلط الفرنسي (`COAPH`, `concours`, `QR code`) — لكنه يحتاج CUDA GPU، ورخصته `CC-BY-NC-4.0` (مناسب للهاكاثون غير التجاري).

1. في Google Colab (Runtime → **T4 GPU**):
   ```bash
   git clone https://huggingface.co/Oussamamaat/golha-darija-tts
   cd golha-darija-tts
   pip install -r requirements.txt
   python fetch_base_model.py
   python tts_server.py &
   ```
2. شغّل [generate_golha_clips.py](file:///Users/hafida/Downloads/Makani/tts/generate_golha_clips.py) لتحويل النصوص الـ12 داخل [clips_manifest.json](file:///Users/hafida/Downloads/Makani/tts/clips_manifest.json) إلى ملفات MP3 خفيفة (`48k` mono) داخل `public/audio/dz/`.
3. أنشئ ملف `.env.local` داخل جذر المشروع وأضف:
   ```env
   VITE_STUDIO_AUDIO=true
   ```
4. أعد تشغيل `npm run dev` — ستشتغل جميع أزرار «قرا ليا بصوت» بصوت مغربي طبيعي جدًا!

---

## الخيار 2 (رخصة حرة تجاريًا `Apache-2.0` على CPU / Mac): `Tilas/neutts-air-darija-v1`

1. ثبّت المتطلبات:
   ```bash
   brew install espeak
   pip install fastapi uvicorn neutts soundfile
   git clone https://huggingface.co/Tilas/neutts-air-darija-v1
   ```
2. جهّز مقطعًا صوتيًا مرجعيًا مغربيًا نظيفًا (`5-10` ثوانٍ WAV + نصه الدقيق)، ثم:
   ```bash
   export NEUTTS_REPO_DIR=/path/to/neutts-air-darija-v1
   export REF_AUDIO=/path/to/voice.wav
   export REF_TEXT="النص المطابق للمقطع"
   uvicorn tts.server_neutts_local:app --host 127.0.0.1 --port 8008
   ```
3. أضف في `.env.local`:
   ```env
   VITE_LOCAL_TTS_URL=http://127.0.0.1:8008/tts
   ```

> **ملاحظة للفرنسية:** إذا أردت صوتًا فرنسيًا فائق السرعة وخفيفًا بدون GPU لاحقًا، استخدم **`Kokoro-82M`** (`Apache-2.0`).
