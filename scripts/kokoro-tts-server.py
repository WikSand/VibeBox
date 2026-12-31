"""
VibeBox Local Kokoro TTS Server (default voice: am_adam — Adam)
OpenAI-compatible endpoint: POST http://127.0.0.1:8880/v1/audio/speech
Zero cloud requests after one-time model download (~310 MB).
"""
import io
import json
import os
import sys
import threading
import urllib.request
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlparse

HOST = os.environ.get("KOKORO_HOST", "127.0.0.1")
PORT = int(os.environ.get("KOKORO_PORT", "8880"))
DEFAULT_VOICE = os.environ.get("KOKORO_VOICE", "am_adam")

ROOT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MODEL_DIR = os.environ.get("KOKORO_MODEL_DIR") or os.path.join(ROOT_DIR, ".kokoro-models")
MODEL_FILE = os.path.join(MODEL_DIR, "kokoro-v1.0.onnx")
VOICES_FILE = os.path.join(MODEL_DIR, "voices-v1.0.bin")

MODEL_URL = "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/kokoro-v1.0.onnx"
VOICES_URL = "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/voices-v1.0.bin"


def log(msg):
    print(msg, flush=True)


def download_file(url, dest):
    os.makedirs(os.path.dirname(dest), exist_ok=True)
    tmp = dest + ".part"
    fname = os.path.basename(dest)
    log(f"[Kokoro] Downloading {fname} ...")
    req = urllib.request.Request(url, headers={"User-Agent": "VibeBox-Kokoro/2.1"})
    last_pct = -5
    with urllib.request.urlopen(req) as resp, open(tmp, "wb") as out:
        total = int(resp.headers.get("Content-Length") or 0)
        done = 0
        while True:
            chunk = resp.read(1024 * 256)
            if not chunk:
                break
            out.write(chunk)
            done += len(chunk)
            if total > 0:
                pct = int(done * 100 / total)
                if pct >= last_pct + 5 or pct == 100:
                    last_pct = pct
                    mb_done = done / (1024 * 1024)
                    mb_tot = total / (1024 * 1024)
                    log(f"[Kokoro] {fname}: {pct}% ({mb_done:.1f}/{mb_tot:.1f} MB)")
    os.replace(tmp, dest)


def load_engine():
    try:
        from kokoro_onnx import Kokoro
        import soundfile as sf

        if not os.path.exists(MODEL_FILE):
            download_file(MODEL_URL, MODEL_FILE)
        if not os.path.exists(VOICES_FILE):
            download_file(VOICES_URL, VOICES_FILE)

        log("[Kokoro] Loading kokoro-v1.0.onnx ...")
        kokoro = Kokoro(MODEL_FILE, VOICES_FILE)
        available_voices = sorted(list(kokoro.get_voices())) if hasattr(kokoro, "get_voices") else [DEFAULT_VOICE]

        def synth(text, voice=DEFAULT_VOICE, speed=1.0):
            v = voice if voice in available_voices else DEFAULT_VOICE
            lang = "en-gb" if v.startswith("b") else "en-us"
            samples, sr = kokoro.create(text, voice=v, speed=float(speed), lang=lang)
            buf = io.BytesIO()
            sf.write(buf, samples, sr, format="WAV")
            return buf.getvalue()

        return "kokoro-onnx", available_voices, synth
    except ImportError:
        pass

    try:
        from kokoro import KPipeline
        import numpy as np
        import soundfile as sf

        log("[Kokoro] Loading PyTorch kokoro KPipeline ...")
        pipes = {"a": KPipeline(lang_code="a")}
        pipes_lock = threading.Lock()

        def synth(text, voice=DEFAULT_VOICE, speed=1.0):
            code = "b" if str(voice).startswith("b") else "a"
            with pipes_lock:
                if code not in pipes:
                    pipes[code] = KPipeline(lang_code=code)
                pipe = pipes[code]
                chunks = []
                for _, _, audio in pipe(text, voice=voice, speed=float(speed)):
                    chunks.append(audio)
            merged = np.concatenate(chunks) if chunks else np.zeros(1, dtype=np.float32)
            buf = io.BytesIO()
            sf.write(buf, merged, 24000, format="WAV")
            return buf.getvalue()

        return "kokoro-torch", [DEFAULT_VOICE, "am_michael", "af_heart", "af_bella", "bm_george"], synth
    except ImportError as exc:
        raise RuntimeError(
            "Не установлен kokoro-onnx или kokoro. Используйте Python 3.11/3.12 и установите kokoro-onnx soundfile."
        ) from exc


ENGINE_NAME, VOICES, SYNTH_FN = load_engine()


class KokoroHandler(BaseHTTPRequestHandler):
    def _cors(self):
        origin = self.headers.get("Origin", "")
        if origin:
            try:
                parsed = urlparse(origin)
                if parsed.scheme in ("http", "https") and parsed.hostname in ("127.0.0.1", "localhost", "::1", "[::1]"):
                    self.send_header("Access-Control-Allow-Origin", origin)
                    self.send_header("Vary", "Origin")
            except Exception:
                pass
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")

    def do_OPTIONS(self):
        self.send_response(204)
        self._cors()
        self.end_headers()

    def do_GET(self):
        if self.path == "/health":
            payload = json.dumps({
                "ok": True,
                "engine": ENGINE_NAME,
                "defaultVoice": DEFAULT_VOICE,
                "voicesCount": len(VOICES),
            }).encode("utf-8")
            self.send_response(200)
            self._cors()
            self.send_header("Content-Type", "application/json")
            self.send_header("Content-Length", str(len(payload)))
            self.end_headers()
            self.wfile.write(payload)
            return

        if self.path == "/v1/audio/voices":
            payload = json.dumps({"voices": VOICES}).encode("utf-8")
            self.send_response(200)
            self._cors()
            self.send_header("Content-Type", "application/json")
            self.send_header("Content-Length", str(len(payload)))
            self.end_headers()
            self.wfile.write(payload)
            return

        self.send_response(404)
        self._cors()
        self.end_headers()

    def do_POST(self):
        if self.path != "/v1/audio/speech":
            self.send_response(404)
            self._cors()
            self.end_headers()
            return
        try:
            length = int(self.headers.get("Content-Length", "0"))
            if length <= 0 or length > 65536:
                raise ValueError(f"Invalid Content-Length: {length}")
            body = json.loads(self.rfile.read(length).decode("utf-8"))
            text = str(body.get("input") or body.get("text") or "").strip()
            voice = str(body.get("voice") or DEFAULT_VOICE).strip()
            speed = max(0.55, min(1.5, float(body.get("speed") or 1.0)))
            if not text:
                raise ValueError("Empty input text")

            wav_bytes = SYNTH_FN(text, voice=voice, speed=speed)
            self.send_response(200)
            self._cors()
            self.send_header("Content-Type", "audio/wav")
            self.send_header("Content-Length", str(len(wav_bytes)))
            self.end_headers()
            self.wfile.write(wav_bytes)
        except Exception as err:
            msg = json.dumps({"error": str(err)}).encode("utf-8")
            self.send_response(500)
            self._cors()
            self.send_header("Content-Type", "application/json")
            self.send_header("Content-Length", str(len(msg)))
            self.end_headers()
            self.wfile.write(msg)

    def log_message(self, fmt, *args):
        log(f"[Kokoro] {args[0]} {args[1]}")


if __name__ == "__main__":
    log("============================================================")
    log(f"  VibeBox Kokoro TTS готов: http://{HOST}:{PORT}/v1/audio/speech")
    log(f"  Движок: {ENGINE_NAME} | Голос по умолчанию: {DEFAULT_VOICE} (Adam)")
    log("============================================================")
    ThreadingHTTPServer((HOST, PORT), KokoroHandler).serve_forever()
