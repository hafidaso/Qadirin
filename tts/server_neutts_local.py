#!/usr/bin/env python3
"""
Local Open-Source Neural TTS Server for Qadirin · قادرين
Model: Tilas/neutts-air-darija-v1 (Apache-2.0 — commercial-friendly, CPU real-time!)

Prerequisites (macOS):
  brew install espeak
  pip install fastapi uvicorn neutts soundfile

Run:
  export REF_AUDIO=/path/to/clean_moroccan_voice_5s.wav
  export REF_TEXT="النص المطابق للمقطع المرجعي بالدارجة"
  uvicorn tts.server_neutts_local:app --host 127.0.0.1 --port 8008

Enable in frontend (.env.local):
  VITE_LOCAL_TTS_URL=http://127.0.0.1:8008/tts
"""

import io
import os
import sys
import soundfile as sf
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel

app = FastAPI(title="Qadirin Open-Source Darija TTS (NeuTTS-Air)")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://127.0.0.1:5173", "http://localhost:5173"],
    allow_methods=["POST", "GET"],
    allow_headers=["*"],
)

tts_model = None
REF_AUDIO = os.environ.get("REF_AUDIO", "")
REF_TEXT = os.environ.get("REF_TEXT", "")

class TtsRequest(BaseModel):
    text: str
    lang: str = "dz"

@app.on_event("startup")
def load_model():
    global tts_model
    try:
        # Ensure the cloned Tilas/neutts-air-darija-v1 repo (with src/darija_g2p.py) is on PYTHONPATH
        neutts_repo = os.environ.get("NEUTTS_REPO_DIR", "")
        if neutts_repo and neutts_repo not in sys.path:
            sys.path.insert(0, neutts_repo)
        import src.darija_g2p  # noqa: F401 - registers DarijaPhonemizer for "ar"
        from neutts import NeuTTS
        tts_model = NeuTTS(backbone_repo="Tilas/neutts-air-darija-v1", language="ar")
    except Exception as e:
        print(f"NeuTTS model not loaded yet: {e}")

@app.get("/health")
def health():
    return {"ready": tts_model is not None, "model": "Tilas/neutts-air-darija-v1", "license": "Apache-2.0"}

@app.post("/tts")
def synthesize(req: TtsRequest):
    if tts_model is None or not REF_AUDIO or not REF_TEXT:
        raise HTTPException(status_code=503, detail="NeuTTS model or REF_AUDIO/REF_TEXT not configured")
    wav = tts_model.infer(req.text, ref_codes=REF_AUDIO, ref_text=REF_TEXT)
    buf = io.BytesIO()
    sf.write(buf, wav, samplerate=24000, format="WAV")
    buf.seek(0)
    return StreamingResponse(buf, media_type="audio/wav")
