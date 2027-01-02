#!/usr/bin/env python3
"""Generate all Mandarin Chinese voice clips for 《Lydia 的上学大冒险》 via Gemini TTS API.

Reads dialogue entries directly from js/content/level*/dialogues.js so dialogue
scripts remain the single source of truth for voiceId, speaker, and text.
"""

import argparse
import base64
import json
import math
import os
import re
import struct
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
import wave

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
PROJECT_DIR = os.path.dirname(SCRIPT_DIR)
DEFAULT_AUDIO_DIR = os.path.join(PROJECT_DIR, "audio")
DEFAULT_KEY_FILE = os.path.expanduser("~/.gemini_tts_key")
DIALOGUE_FILES = [
    os.path.join(PROJECT_DIR, "js", "content", "level1", "dialogues.js"),
    os.path.join(PROJECT_DIR, "js", "content", "level2", "dialogues.js"),
    os.path.join(PROJECT_DIR, "js", "content", "level4-home", "dialogues.js"),
    os.path.join(PROJECT_DIR, "js", "content", "level5-dream", "dialogues.js"),
    os.path.join(PROJECT_DIR, "js", "content", "level6-park", "dialogues.js"),
    os.path.join(PROJECT_DIR, "js", "content", "level7-airport", "dialogues.js"),
    os.path.join(PROJECT_DIR, "js", "content", "level8-flight", "dialogues.js"),
    os.path.join(PROJECT_DIR, "js", "content", "level9-jilin", "dialogues.js"),
    os.path.join(PROJECT_DIR, "js", "content", "special-sleep", "dialogues.js"),
]

CANDIDATE_ENDPOINTS = [
    (
        "generativelanguage/gemini-2.5-flash-preview-tts",
        "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-tts:generateContent",
        "header",
    ),
    (
        "aiplatform-v1beta1/gemini-2.5-flash-preview-tts",
        "https://aiplatform.googleapis.com/v1beta1/publishers/google/models/gemini-2.5-flash-preview-tts:generateContent",
        "query",
    ),
    (
        "aiplatform-v1/gemini-2.5-flash-preview-tts",
        "https://aiplatform.googleapis.com/v1/publishers/google/models/gemini-2.5-flash-preview-tts:generateContent",
        "query",
    ),
    (
        "generativelanguage/gemini-2.5-pro-preview-tts",
        "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-pro-preview-tts:generateContent",
        "header",
    ),
    (
        "aiplatform-v1beta1/gemini-2.5-flash-tts",
        "https://aiplatform.googleapis.com/v1beta1/publishers/google/models/gemini-2.5-flash-tts:generateContent",
        "query",
    ),
]

_VOICE_TABLE = {
    "lydia": (
        "Leda",
        "a cheerful, sweet 5-year-old girl named Lydia",
        "Pronounce 'Ms. Meng', 'Ms. Sarah', 'Ms. Sonali', 'Sherry', 'Joyce', 'Miso', '番番', '琳琳', and 'Show and Tell' clearly and naturally alongside clear Putonghua pronunciation and lively emotion.",
    ),
    "mom": (
        "Sulafat",
        "a warm, gentle, loving mother talking to her 5-year-old daughter Lydia",
        "Pronounce 'Ms. Meng', 'Lydia', '番番', and '琳琳' clearly alongside clear Putonghua pronunciation and caring emotion.",
    ),
    "dad": (
        "Achird",
        "a warm, gentle, loving father speaking affectionately with a smile to his 5-year-old daughter Lydia",
        "Pronounce 'Lydia' clearly alongside warm, natural Putonghua pronunciation and loving fatherly emotion.",
    ),
    "teacher": (
        "Aoede",
        "a kind, warm, smiling kindergarten teacher named Ms. Meng talking gently to a 5-year-old girl named Lydia",
        "Pronounce 'Ms. Sarah', 'Ms. Meng', and 'Lydia' clearly alongside clear Putonghua pronunciation.",
    ),
    "sarah": (
        "Kore",
        "a warm, cheerful, creative kindergarten art teacher named Ms. Sarah talking gently to a 5-year-old girl named Lydia",
        "Pronounce 'Ms. Sarah', 'Ms. Meng', and 'Lydia' clearly and naturally alongside clear Putonghua pronunciation.",
    ),
    "friend": (
        "Puck",
        "a cheerful, friendly 5-year-old schoolmate talking to Lydia on the playground",
        "Speak naturally with clear Putonghua pronunciation and lively emotion.",
    ),
    "sonali": (
        "Despina",
        "a warm, kind, gentle preschool teacher named Ms. Sonali talking to a 5-year-old girl named Lydia",
        "Pronounce 'Lydia', 'Ms. Sonali', and 'Ms. Meng' naturally and clearly alongside clear Putonghua.",
    ),
    "sherry": (
        "Zephyr",
        "a sweet, cheerful 5-year-old girl named Sherry talking happily to her friend Lydia",
        "Pronounce 'Sherry', 'Lydia', and 'Show and Tell' clearly and naturally with lively childlike energy.",
    ),
    "joyce": (
        "Laomedeia",
        "a bright, friendly 5-year-old girl named Joyce talking happily to her friend Lydia",
        "Pronounce 'Joyce' and 'Lydia' clearly and naturally with warm childlike energy.",
    ),
    "uncle": (
        "Fenrir",
        "a goofy, comically flustered, harmless cartoon uncle who was just magically transformed in a puff of silly smoke, speaking in a funny surprised voice to a 5-year-old girl named Lydia",
        "Pronounce 'Lydia' clearly alongside lively, playful, exaggerated cartoon Putonghua surprise (cute and funny, never scary).",
    ),
    "frog": (
        "Puck",
        "a bouncy, playful cartoon little frog who was just magically transformed by a young wizard, speaking with cheerful croaky surprise to a 5-year-old girl named Lydia",
        "Start with a lively cute '呱呱！' and pronounce 'Lydia' clearly with playful cartoon Putonghua emotion.",
    ),
    "cat": (
        "Callirrhoe",
        "a sweet, playful little kitten who was just magically transformed by a young wizard, speaking with cute melodic surprise to a 5-year-old girl named Lydia",
        "Start with a cute playful '喵～' and pronounce 'Lydia' clearly with warm, adorable Putonghua emotion.",
    ),
    "pig": (
        "Enceladus",
        "a goofy, jolly cartoon little piggy who was just magically transformed by a young wizard, speaking with funny snorty surprise to a 5-year-old girl named Lydia",
        "Start with a silly cheerful '哼哼！' and pronounce 'Lydia' clearly with comedic, cute Putonghua emotion.",
    ),
    "bunny": (
        "Achernar",
        "a squeaky, bright, energetic cartoon little bunny who was just magically transformed by a young wizard, speaking with cute high-spirited surprise to a 5-year-old girl named Lydia",
        "Start with a bright cute '呀！' and pronounce 'Lydia' clearly with lively, adorable Putonghua emotion.",
    ),
    "owl": (
        "Orus",
        "a wise yet comically bewildered cartoon owl who was just magically transformed by a young wizard, speaking with gentle hooting surprise to a 5-year-old girl named Lydia",
        "Start with a gentle funny '咕咕！' and pronounce 'Lydia' clearly with playful, cute Putonghua emotion.",
    ),
    "dog": (
        "Alnilam",
        "an enthusiastic, friendly cartoon puppy who was just magically transformed by a young wizard, speaking with bouncy cheerful surprise to a 5-year-old girl named Lydia",
        "Start with a lively cute '汪汪！' and pronounce 'Lydia' clearly with happy, playful Putonghua emotion.",
    ),
    "duck": (
        "Pulcherrima",
        "a lively, quacky cartoon little duckling who was just magically transformed by a young wizard, speaking with playful surprised energy to a 5-year-old girl named Lydia",
        "Start with a bouncy funny '嘎嘎！' and pronounce 'Lydia' clearly with cheerful cartoon Putonghua emotion.",
    ),
    "dragon": (
        "Alnilam",
        "an adorable, bubbly, playful cartoon baby moonlight dragon guarding a magical rose garden in a dreamland, talking to a 5-year-old girl named Lydia",
        "Speak with cute playful cartoon Putonghua energy (lively and bouncy when awake, or super drowsy, yawning, and snoring warmly when sleep-talking). Pronounce 'Lydia' clearly.",
    ),
    "fanfan": (
        "Puck",
        "a cheerful, lively 5-year-old boy named Fanfan (番番) playing at a sunny neighborhood space park with his friend Lydia",
        "Speak with lively, playful, friendly childlike Putonghua pronunciation. Pronounce 'Lydia', '琳琳', and 'Miso' clearly.",
    ),
    "linlin": (
        "Zephyr",
        "a bright, sweet, giggly 5-year-old girl named Linlin (琳琳) playing at a sunny neighborhood space park with her friend Lydia",
        "Speak with bubbly, joyful, giggly childlike Putonghua emotion. Pronounce 'Lydia', '番番', and 'Miso' clearly.",
    ),
    "miso": (
        "Alnilam",
        "a super friendly, happy white Labrador dog named Miso wearing a cute pink vest at the park, greeting a 5-year-old girl named Lydia",
        "Start with a cheerful playful '汪汪！' and speak with warm, bouncy, adorable friendly cartoon dog Putonghua energy. Pronounce 'Lydia' clearly.",
    ),
    "misoOwner": (
        "Orus",
        "a friendly, warm, easygoing adult man from Hong Kong speaking Mandarin Chinese with a distinct, authentic, natural Hong Kong Cantonese accent (港普口音) while walking his white Labrador dog Miso in a neighborhood park, talking kindly to a 5-year-old girl named Lydia",
        "Speak Mandarin Chinese with a clear, warm, unmistakable Hong Kong Cantonese accent (Cantonese-inflected Mandarin cadence and intonation, friendly uncle tone). Pronounce 'Miso' and 'Lydia' naturally.",
    ),
    "airportAgent": (
        "Autonoe",
        "a cheerful, warm, polite female airport check-in and boarding gate agent at San Francisco International Airport smiling warmly at a 5-year-old girl named Lydia",
        "Speak clear, friendly, welcoming Putonghua. Pronounce 'Lydia', 'SFO', and 'G8' naturally.",
    ),
    "securityOfficer": (
        "Enceladus",
        "a kind, reassuring, gently humorous male airport security officer talking warmly to a 5-year-old girl named Lydia and her parents",
        "Speak clear, warm, upbeat Putonghua with friendly reassurance and light humor. Pronounce 'Lydia' naturally.",
    ),
    "flightAttendant": (
        "Vindemiatrix",
        "a gentle, sweet, smiling female airline flight attendant on a trans-Pacific flight to Beijing talking kindly to a 5-year-old girl named Lydia",
        "Speak clear, warm, soothing Putonghua with joyful hospitality. Pronounce 'Lydia' naturally.",
    ),
    "captain": (
        "Charon",
        "a calm, warm, reassuring airline captain making a cheerful cabin PA announcement on a flight from San Francisco to Beijing",
        "Speak clear, steady, friendly Putonghua with warm pilot gravitas.",
    ),
    "conductor": (
        "Erinome",
        "a bright, friendly, smiling female Fuxing high-speed rail train attendant traveling from Beijing to Jilin City",
        "Speak clear, crisp, warm Putonghua with cheerful train hospitality. Pronounce 'Lydia' naturally.",
    ),
    "grandpa": (
        "Algenib",
        "a warm, jovial, loving Chinese grandfather (爷爷) in Jilin City welcoming his 5-year-old granddaughter Lydia home for summer vacation",
        "Speak warm, affectionate, joyful Putonghua with gentle grandfatherly warmth. Pronounce 'Lydia' lovingly.",
    ),
    "grandma": (
        "Gacrux",
        "a tender, beaming, loving Chinese grandmother (奶奶) in Jilin City welcoming her 5-year-old granddaughter Lydia home for summer vacation",
        "Speak warm, doting, cheerful Putonghua with loving grandmotherly energy. Pronounce 'Lydia' lovingly.",
    ),
    "waigong": (
        "Iapetus",
        "a gentle, smiling, affectionate Chinese maternal grandfather (姥爷) in Jilin City greeting his 5-year-old granddaughter Lydia",
        "Speak warm, friendly, joyful Putonghua with gentle grandfatherly humor. Pronounce 'Lydia' lovingly.",
    ),
    "waipo": (
        "Pulcherrima",
        "a sweet, warm, joyful Chinese maternal grandmother (姥姥) in Jilin City greeting her 5-year-old granddaughter Lydia with summer treats",
        "Speak warm, gentle, affectionate Putonghua with cheerful grandmotherly love. Pronounce 'Lydia' lovingly.",
    ),
}

VOICE_PROFILES = {
    spk: {
        "voice_name": voice_name,
        "style": f"Read the following Mandarin Chinese line aloud as {persona}. {note} Output ONLY the spoken line itself:\n",
    }
    for spk, (voice_name, persona, note) in _VOICE_TABLE.items()
}

BACKOFF_SECONDS = [5, 12, 25, 45, 65]


HASH_MANIFEST_FILENAME = "voice-hashes.json"


def voice_id_to_filename(voice_id: str) -> str:
    return re.sub(r"([a-z0-9])([A-Z])", r"\1-\2", voice_id).lower() + ".wav"


def content_hash(speaker: str, text: str) -> str:
    """Deterministic UTF-8 FNV-1a 32-bit hash matching CharactersMeta.hashDialogueContent()."""
    data = f"{speaker or ''}\n{text or ''}".encode("utf-8")
    h = 0x811C9DC5
    for b in data:
        h ^= b
        h = (h * 0x01000193) & 0xFFFFFFFF
    return f"{h:08x}"


def load_hash_manifest(path: str) -> dict:
    if not os.path.isfile(path):
        return {}
    try:
        with open(path, "r", encoding="utf-8") as f:
            data = json.load(f)
        return data if isinstance(data, dict) else {}
    except Exception:
        return {}


def save_hash_manifest(path: str, data: dict):
    tmp = path + ".tmp"
    with open(tmp, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=2, sort_keys=True)
        f.write("\n")
    os.replace(tmp, path)


def _unescape_js_string(raw: str) -> str:
    return raw.replace(r"\"", '"').replace(r"\'", "'").replace(r"\\", "\\")


def load_lines_from_dialogues(paths=None):
    """Parse { speaker, text, voiceId } object literals directly from dialogue JS files."""
    files = paths if paths is not None else DIALOGUE_FILES
    obj_re = re.compile(r"\{([^{}]*\bvoiceId\s*:[^{}]*)\}", re.S)
    kv_re = re.compile(
        r"\b(speaker|text|voiceId)\s*:\s*(?:'((?:\\.|[^'\\])*)'|\"((?:\\.|[^\"\\])*)\")"
    )
    lines = []
    seen = set()
    for path in files:
        with open(path, "r", encoding="utf-8") as f:
            src = f.read()
        for match in obj_re.finditer(src):
            fields = {}
            for kv in kv_re.finditer(match.group(1)):
                key = kv.group(1)
                val = kv.group(2) if kv.group(2) is not None else kv.group(3)
                fields[key] = _unescape_js_string(val)
            vid = fields.get("voiceId")
            speaker = fields.get("speaker")
            text = fields.get("text")
            if not vid or not speaker or not text:
                continue
            if vid in seen:
                continue
            if speaker not in VOICE_PROFILES:
                raise ValueError(f"Unknown speaker '{speaker}' for voiceId '{vid}' in {path}")
            seen.add(vid)
            lines.append((vid, voice_id_to_filename(vid), speaker, text))
    return lines


def redact(text: str, key: str) -> str:
    if not text:
        return ""
    out = re.sub(r"([?&]key=)[^&\s\"']+", r"\1REDACTED", text)
    if key:
        out = out.replace(key, "REDACTED")
    return out


def load_api_key(key_file: str) -> str:
    env_key = os.environ.get("GEMINI_API_KEY", "").strip()
    if env_key:
        return env_key
    if not os.path.isfile(key_file):
        raise FileNotFoundError(f"API key file not found: {key_file}")
    with open(key_file, "r", encoding="utf-8") as f:
        key = f.read().strip()
    if not key:
        raise ValueError(f"API key file is empty: {key_file}")
    return key


def validate_wav(path: str):
    if not os.path.isfile(path):
        return False, "missing"
    try:
        with wave.open(path, "rb") as w:
            channels = w.getnchannels()
            sampwidth = w.getsampwidth()
            rate = w.getframerate()
            frames = w.getnframes()
            raw = w.readframes(frames)
    except Exception as exc:
        return False, f"invalid wav: {exc}"

    if frames <= 0 or rate <= 0:
        return False, "empty frames"
    duration = frames / float(rate)
    if duration < 0.35:
        return False, f"too short ({duration:.2f}s)"
    if sampwidth != 2:
        return True, f"{duration:.2f}s {rate}Hz {channels}ch ({sampwidth*8}-bit)"
    sample_count = len(raw) // 2
    if sample_count == 0:
        return False, "no samples"
    samples = struct.unpack(f"<{sample_count}h", raw[: sample_count * 2])
    mean_sq = sum(s * s for s in samples) / float(sample_count)
    rms = math.sqrt(mean_sq)
    if rms <= 100.0:
        return False, f"silent/quiet (rms={rms:.1f})"
    return True, f"{duration:.2f}s {rate}Hz {channels}ch rms={rms:.0f}"


def save_audio_bytes(out_path: str, audio_bytes: bytes, mime_type: str):
    tmp_path = out_path + ".tmp"
    mime_lower = (mime_type or "").lower()
    if mime_lower.startswith("audio/wav") or audio_bytes[:4] == b"RIFF":
        with open(tmp_path, "wb") as f:
            f.write(audio_bytes)
    else:
        match = re.search(r"rate=(\d+)", mime_lower)
        sample_rate = int(match.group(1)) if match else 24000
        with wave.open(tmp_path, "wb") as wf:
            wf.setnchannels(1)
            wf.setsampwidth(2)
            wf.setframerate(sample_rate)
            wf.writeframes(audio_bytes)
    os.replace(tmp_path, out_path)


def extract_audio_from_response(payload: dict):
    candidates = payload.get("candidates") or []
    for cand in candidates:
        content = cand.get("content") or {}
        for part in content.get("parts") or []:
            inline = part.get("inlineData") or part.get("inline_data")
            if inline and inline.get("data"):
                raw = base64.b64decode(inline["data"])
                mime = inline.get("mimeType") or inline.get("mime_type") or ""
                return raw, mime
    return None, None


def save_and_validate_response(payload: dict, out_path: str):
    """Extract inline audio from a TTS JSON payload, write atomically, and validate."""
    audio_bytes, mime = extract_audio_from_response(payload)
    if not audio_bytes:
        return False, None, None, "HTTP 200 but no inline audio data in response"
    save_audio_bytes(out_path, audio_bytes, mime)
    ok, info = validate_wav(out_path)
    if not ok:
        return False, None, mime, f"audio validation failed: {info}"
    return True, info, mime, None


def call_tts_endpoint(url: str, auth_mode: str, api_key: str, voice_name: str, text_prompt: str, timeout: int = 90):
    req_url = url
    headers = {"Content-Type": "application/json"}
    if auth_mode == "query":
        sep = "&" if "?" in url else "?"
        req_url = f"{url}{sep}key={urllib.parse.quote(api_key, safe='')}"
    else:
        headers["x-goog-api-key"] = api_key

    body = {
        "contents": [{"role": "user", "parts": [{"text": text_prompt}]}],
        "generationConfig": {
            "responseModalities": ["AUDIO"],
            "speechConfig": {
                "voiceConfig": {
                    "prebuiltVoiceConfig": {
                        "voiceName": voice_name,
                    }
                }
            },
        },
    }
    data = json.dumps(body, ensure_ascii=False).encode("utf-8")
    req = urllib.request.Request(req_url, data=data, headers=headers, method="POST")

    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            raw_json = resp.read().decode("utf-8", errors="replace")
            return resp.status, json.loads(raw_json), None, None
    except urllib.error.HTTPError as err:
        err_body = ""
        try:
            err_body = err.read().decode("utf-8", errors="replace")
        except Exception:
            pass
        retry_after = err.headers.get("Retry-After") if err.headers else None
        msg = redact(err_body[:320].replace("\n", " "), api_key)
        return err.code, None, msg, retry_after
    except Exception as exc:
        msg = redact(str(exc), api_key)
        return 0, None, msg, None


def generate_with_retry(endpoint, api_key: str, voice_name: str, text_prompt: str, out_path: str):
    label, url, auth_mode = endpoint
    for attempt in range(len(BACKOFF_SECONDS) + 1):
        status, payload, err_msg, retry_after = call_tts_endpoint(
            url, auth_mode, api_key, voice_name, text_prompt
        )
        if status == 200 and payload:
            ok, info, _, save_err = save_and_validate_response(payload, out_path)
            if ok:
                return True, info, None
            err_msg = save_err
            status = 500

        retriable = status in (0, 429, 500, 502, 503, 504)
        if not retriable or attempt >= len(BACKOFF_SECONDS):
            return False, None, f"[{label}] HTTP {status}: {err_msg}"

        wait_s = BACKOFF_SECONDS[attempt]
        if retry_after:
            try:
                wait_s = max(wait_s, min(90, int(float(retry_after))))
            except ValueError:
                pass
        print(f"    Retryable error (HTTP {status}) on {label}; waiting {wait_s}s before retry {attempt + 1}...")
        time.sleep(wait_s)

    return False, None, "exhausted retries"


def probe_endpoint(api_key: str, filename: str, speaker: str, line_text: str, out_dir: str):
    profile = VOICE_PROFILES[speaker]
    prompt = profile["style"] + line_text
    out_path = os.path.join(out_dir, filename)
    errors = []

    print("Probing candidate Gemini TTS endpoints...")
    for ep in CANDIDATE_ENDPOINTS:
        label, url, auth_mode = ep
        print(f"  Trying {label} ({auth_mode} auth)...")
        status, payload, err_msg, _ = call_tts_endpoint(
            url, auth_mode, api_key, profile["voice_name"], prompt
        )
        if status == 200 and payload:
            ok, info, mime, save_err = save_and_validate_response(payload, out_path)
            if ok:
                print(f"  SELECTED endpoint: {label} (mime={mime or 'pcm'})")
                return ep, info, None
            errors.append(f"{label}: {save_err}")
            continue
        errors.append(f"{label}: HTTP {status} {err_msg}")
        print(f"    Failed: HTTP {status} {err_msg}")
        if status == 429:
            print(f"  SELECTED endpoint (rate-limited during probe, will retry): {label}")
            return ep, None, None
    return None, None, "; ".join(errors)


def main():
    parser = argparse.ArgumentParser(description="Generate all game voice clips with Gemini TTS.")
    parser.add_argument("--key-file", default=DEFAULT_KEY_FILE, help="Path to Gemini API key file")
    parser.add_argument("--out-dir", default=DEFAULT_AUDIO_DIR, help="Output directory for WAV files")
    parser.add_argument("--force", action="store_true", help="Regenerate even if valid WAV and matching hash exist")
    parser.add_argument("--delay", type=float, default=1.0, help="Delay in seconds between requests")
    parser.add_argument("--dry-run", action="store_true", help="Parse dialogue files and validate WAVs + text hashes without calling API")
    parser.add_argument("--sync-hashes", action="store_true", help="Record current dialogue hashes into voice-hashes.json for all existing valid WAVs without calling API")
    args = parser.parse_args()

    lines = load_lines_from_dialogues()
    os.makedirs(args.out_dir, exist_ok=True)
    hash_manifest_path = os.path.join(args.out_dir, HASH_MANIFEST_FILENAME)
    manifest_exists = os.path.isfile(hash_manifest_path)
    recorded_hashes = load_hash_manifest(hash_manifest_path)

    if args.sync_hashes:
        synced = {}
        missing = []
        for vid, filename, speaker, text in lines:
            out_path = os.path.join(args.out_dir, filename)
            ok, info = validate_wav(out_path)
            if ok:
                synced[vid] = {"hash": content_hash(speaker, text), "speaker": speaker, "file": filename}
            else:
                missing.append((vid, filename, info))
        save_hash_manifest(hash_manifest_path, synced)
        print(f"Synced {len(synced)}/{len(lines)} voice hashes to {hash_manifest_path} (missing/invalid: {len(missing)}).")
        return 0 if not missing else 1

    pending = []
    skipped = []
    for item in lines:
        vid, filename, speaker, text = item
        expected_hash = content_hash(speaker, text)
        out_path = os.path.join(args.out_dir, filename)
        if not args.force:
            ok, info = validate_wav(out_path)
            if ok:
                rec = recorded_hashes.get(vid)
                rec_hash = rec.get("hash") if isinstance(rec, dict) else None
                if not manifest_exists or rec_hash == expected_hash:
                    skipped.append((vid, filename, speaker, expected_hash, info))
                    continue
                pending.append((item, expected_hash, f"stale text hash ({rec_hash or 'untracked'} -> {expected_hash})"))
                continue
            pending.append((item, expected_hash, info))
        else:
            pending.append((item, expected_hash, "forced"))

    if args.dry_run:
        print(f"Total parsed lines: {len(lines)}, valid existing: {len(skipped)}, to generate: {len(pending)}")
        for (vid, fn, spk, _), _, reason in pending:
            print(f"  PENDING {vid} -> {fn} ({spk}) [{reason}]")
        return 0 if not pending else 1

    # Prune deleted voiceIds and keep valid skipped entries tracked in hash manifest
    active_ids = {item[0] for item in lines}
    updated_hashes = {
        k: v for k, v in recorded_hashes.items() if k in active_ids and isinstance(v, dict)
    }
    for vid, fn, spk, h, _ in skipped:
        updated_hashes[vid] = {"hash": h, "speaker": spk, "file": fn}

    if not pending:
        save_hash_manifest(hash_manifest_path, updated_hashes)
        print(f"All {len(lines)} voice files already exist, are valid, and match current dialogue hashes.")
        return 0

    api_key = load_api_key(args.key_file)
    print(f"Loaded API key from {args.key_file} (length={len(api_key)}, redacted).")
    print(f"Total lines: {len(lines)}, valid existing: {len(skipped)}, to generate: {len(pending)}")

    selected_ep = None
    succeeded = []
    failed = []

    first_item, first_hash, _ = pending[0]
    selected_ep, probe_info, probe_err = probe_endpoint(
        api_key, first_item[1], first_item[2], first_item[3], args.out_dir
    )
    if not selected_ep:
        print(f"ERROR: All candidate endpoints failed: {probe_err}", file=sys.stderr)
        return 2

    if probe_info:
        print(f"  [1/{len(pending)}] OK {first_item[1]} ({probe_info})")
        succeeded.append((first_item[1], probe_info))
        updated_hashes[first_item[0]] = {"hash": first_hash, "speaker": first_item[2], "file": first_item[1]}
        save_hash_manifest(hash_manifest_path, updated_hashes)
        remaining = pending[1:]
    else:
        remaining = pending

    for idx, ((vid, filename, speaker, text), expected_hash, _) in enumerate(remaining, start=len(succeeded) + 1):
        if args.delay > 0 and (idx > 1 or probe_info):
            time.sleep(args.delay)
        profile = VOICE_PROFILES[speaker]
        prompt = profile["style"] + text
        out_path = os.path.join(args.out_dir, filename)
        print(f"  [{idx}/{len(pending)}] Generating {filename} ({speaker}/{profile['voice_name']})...")
        ok, info, err = generate_with_retry(selected_ep, api_key, profile["voice_name"], prompt, out_path)
        if ok:
            print(f"    OK {filename} ({info})")
            succeeded.append((filename, info))
            updated_hashes[vid] = {"hash": expected_hash, "speaker": speaker, "file": filename}
            save_hash_manifest(hash_manifest_path, updated_hashes)
        else:
            print(f"    FAIL {filename}: {err}", file=sys.stderr)
            failed.append((filename, err))

    save_hash_manifest(hash_manifest_path, updated_hashes)
    print("\n=== Summary ===")
    print(f"Endpoint: {selected_ep[0]}")
    print(f"Skipped existing: {len(skipped)}")
    print(f"Generated: {len(succeeded)}")
    print(f"Failed: {len(failed)}")
    if failed:
        for fn, err in failed:
            print(f"  FAIL {fn}: {err}", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
