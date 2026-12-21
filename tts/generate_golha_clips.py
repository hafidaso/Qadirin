#!/usr/bin/env python3
"""
Pre-renders Qadirin's 12 Moroccan Darija (+ French code-switching) clips
using a running Oussamamaat/golha-darija-tts server (e.g., on Google Colab T4 GPU).

Setup (Colab / CUDA GPU):
  git clone https://huggingface.co/Oussamamaat/golha-darija-tts
  cd golha-darija-tts && pip install -r requirements.txt
  python fetch_base_model.py
  python tts_server.py   # listens on http://127.0.0.1:8020

Then run this script (adjust GOLHA_URL / payload key if the repo updates its endpoint):
  python3 tts/generate_golha_clips.py
After copying the output MP3/WAV files into public/audio/dz/, run Vite with:
  VITE_STUDIO_AUDIO=true npm run dev
"""

import json
import os
import subprocess
import urllib.request

GOLHA_URL = os.environ.get("GOLHA_TTS_URL", "http://127.0.0.1:8020/tts")
MANIFEST = os.path.join(os.path.dirname(__file__), "clips_manifest.json")
OUT_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "public", "audio", "dz")

def main():
    os.makedirs(OUT_DIR, exist_ok=True)
    with open(MANIFEST, encoding="utf-8") as f:
        clips = json.load(f)

    for clip_id, texts in clips.items():
        text = texts["dz"]
        wav_path = os.path.join(OUT_DIR, f"{clip_id}.wav")
        mp3_path = os.path.join(OUT_DIR, f"{clip_id}.mp3")
        payload = json.dumps({"text": text}).encode("utf-8")
        req = urllib.request.Request(
            GOLHA_URL,
            data=payload,
            headers={"Content-Type": "application/json"},
            method="POST",
        )
        try:
            with urllib.request.urlopen(req, timeout=120) as resp:
                audio = resp.read()
            with open(wav_path, "wb") as out:
                out.write(audio)
            # Compress to lightweight MP3 (48k mono) for low-data mobile users if ffmpeg is available
            res = subprocess.run(
                ["ffmpeg", "-y", "-i", wav_path, "-ac", "1", "-b:a", "48k", mp3_path],
                stdout=subprocess.DEVNULL,
                stderr=subprocess.DEVNULL,
            )
            if res.returncode == 0:
                os.remove(wav_path)
                print(f"[OK] {mp3_path}")
            else:
                print(f"[OK WAV] {wav_path} (install ffmpeg to compress to MP3)")
        except Exception as e:
            print(f"[SKIP] {clip_id}: {e}")

if __name__ == "__main__":
    main()
