"""Backend serverless chatbot untuk Vercel.

File ini hanya menjadi pembungkus HTTP. Seluruh logika NLP tetap berada di
``chatbot.py`` dan ``preprocessing.py`` yang tidak diubah.

Route:
    GET  /api/health  -> status kesiapan mesin NLP
    GET  /api/meta    -> jumlah & daftar destinasi/intent, ambang pipeline
    POST /api/chat    -> {message, context} -> respons + konteks + trace
"""

from __future__ import annotations

import json
import sys
from http.server import BaseHTTPRequestHandler
from pathlib import Path
from typing import Any
from urllib.parse import urlparse

ROOT = Path(__file__).resolve().parent.parent
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

from chatbot import Chatbot  # noqa: E402
from preprocessing import (  # noqa: E402
    STOPWORDS,
    case_folding,
    clean_text,
    detect_destination,
    normalize_slang,
    preprocess,
    remove_stopwords,
    stem,
    tokenize,
)

MAX_MESSAGE_LENGTH = 500
MAX_BODY_BYTES = 1_000_000
ALLOWED_CONTEXT_KEYS = (
    "last_destination",
    "pending_intent",
    "last_intent",
    "last_method",
)

# Dimuat sekali di level modul, bukan per request.
CHATBOT = Chatbot()


class ApiError(Exception):
    """Kesalahan yang aman dikembalikan sebagai JSON ke klien."""

    def __init__(self, status: int, code: str, message: str) -> None:
        super().__init__(message)
        self.status = status
        self.code = code
        self.message = message


def build_trace(message: str) -> dict[str, Any]:
    """Membangun jejak preprocessing tanpa menduplikasi logika NLP.

    Nilai ``final`` diambil langsung dari ``preprocess()`` sehingga langkah
    terakhir trace dijamin identik dengan output pipeline asli.
    """
    folded = case_folding(message)
    cleaned = clean_text(folded)
    normalized = normalize_slang(cleaned)
    tokens = tokenize(normalized)
    without_stopwords = remove_stopwords(tokens)
    stemmed = stem(without_stopwords)
    final = preprocess(message)

    return {
        "original": message,
        "case_folding": folded,
        "cleaning": cleaned,
        "slang": normalized,
        "tokens": tokens,
        "stopwords": without_stopwords,
        "stemming": stemmed,
        "final": final,
        "destination": detect_destination(message),
        "post_stem_filter_applied": [
            token for token in stemmed if token in STOPWORDS
        ],
    }


def _validate_message(message: Any) -> str:
    if not isinstance(message, str):
        raise ApiError(400, "invalid_message", "Pesan harus berupa teks.")
    stripped = message.strip()
    if not stripped:
        raise ApiError(400, "empty_message", "Pesan tidak boleh kosong.")
    if len(stripped) > MAX_MESSAGE_LENGTH:
        raise ApiError(
            400,
            "message_too_long",
            f"Pesan maksimal {MAX_MESSAGE_LENGTH} karakter.",
        )
    return stripped


def _validate_context(context: Any) -> dict[str, str]:
    if context is None:
        return {}
    if not isinstance(context, dict):
        raise ApiError(400, "invalid_context", "Context harus berupa objek JSON.")
    clean: dict[str, str] = {}
    for key in ALLOWED_CONTEXT_KEYS:
        value = context.get(key)
        if value is None:
            continue
        if not isinstance(value, str):
            raise ApiError(
                400,
                "invalid_context",
                f"Nilai context '{key}' harus berupa teks.",
            )
        clean[key] = value
    return clean


def chat_payload(message: Any, context: Any = None) -> dict[str, Any]:
    """Logika murni untuk POST /api/chat (dipakai handler dan test)."""
    text = _validate_message(message)
    safe_context = _validate_context(context)
    trace = build_trace(text)
    response, new_context = CHATBOT.get_response(text, safe_context)

    intent = str(new_context.get("last_intent", "fallback"))
    method = str(new_context.get("last_method", "fallback"))

    # Skor berasal dari fungsi pencocokan asli. Untuk metode "context" dan
    # "fallback", skor pencocokan mentah tidak bermakna sehingga dilaporkan 0.
    matched_tag, matched_method, matched_score = CHATBOT._match_intent(
        trace["final"], config="full"
    )
    if method in {"keyword", "fuzzy", "tfidf"} and matched_method == method:
        score = float(matched_score)
    else:
        score = 0.0
    if method == "fallback" and matched_tag != "fallback":
        # Jaga-jaga bila context mengubah keputusan; skor tetap transparan.
        score = float(matched_score)

    return {
        "response": response,
        "context": new_context,
        "intent": intent,
        "method": method,
        "score": round(score, 4),
        "trace": trace,
    }


def meta_payload() -> dict[str, Any]:
    """Metadata yang dibaca dari data/ dan objek Chatbot asli."""
    destinations = [
        {
            "id": dest["id"],
            "nama": dest["nama"],
            "wilayah": dest["wilayah"],
            "jenis": dest["jenis"],
            "deskripsi": dest["deskripsi"],
            "sumber": dest.get("sumber", ""),
        }
        for dest in CHATBOT.destinations.values()
    ]
    intents = [
        {
            "tag": tag,
            "pattern_count": len(intent.get("patterns", [])),
            "contoh": intent.get("patterns", [])[:2],
        }
        for tag, intent in CHATBOT.intents.items()
    ]
    return {
        "destinations_count": len(destinations),
        "intents_count": len(intents),
        "max_message_length": MAX_MESSAGE_LENGTH,
        "thresholds": {
            "fuzzy": CHATBOT.fuzzy_threshold,
            "tfidf": CHATBOT.tfidf_threshold,
        },
        "destinations": destinations,
        "intents": intents,
    }


def health_payload() -> dict[str, Any]:
    return {
        "status": "ok",
        "ready": True,
        "destinations_count": len(CHATBOT.destinations),
        "intents_count": len(CHATBOT.intents),
    }


class handler(BaseHTTPRequestHandler):
    """Handler file-based function Vercel untuk /api/index.py."""

    server_version = "WisataBahariAPI/1.0"

    def _send_json(self, status: int, payload: dict[str, Any]) -> None:
        body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.end_headers()
        self.wfile.write(body)

    def _error(self, status: int, code: str, message: str) -> None:
        self._send_json(status, {"error": {"code": code, "message": message}})

    def _path(self) -> str:
        path = urlparse(self.path).path.rstrip("/")
        return path or "/"

    def do_OPTIONS(self) -> None:  # noqa: N802 - nama wajib BaseHTTPRequestHandler
        self.send_response(204)
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.end_headers()

    def do_GET(self) -> None:  # noqa: N802
        path = self._path()
        try:
            if path in {"/api/health", "/health"}:
                self._send_json(200, health_payload())
                return
            if path in {"/api/meta", "/api", "/meta"}:
                self._send_json(200, meta_payload())
                return
            if path in {"/api/chat", "/chat"}:
                self._error(405, "method_not_allowed", "Gunakan POST untuk /api/chat.")
                return
            self._error(404, "not_found", "Endpoint tidak ditemukan.")
        except Exception:
            self._error(500, "internal_error", "Terjadi kesalahan pada server.")

    def do_POST(self) -> None:  # noqa: N802
        path = self._path()
        if path not in {"/api/chat", "/chat"}:
            self._error(404, "not_found", "Endpoint tidak ditemukan.")
            return

        try:
            length_header = self.headers.get("Content-Length", "0")
            try:
                length = int(length_header)
            except ValueError:
                raise ApiError(400, "invalid_length", "Content-Length tidak valid.")
            if length <= 0:
                raise ApiError(400, "empty_body", "Body request tidak boleh kosong.")
            if length > MAX_BODY_BYTES:
                raise ApiError(413, "body_too_large", "Body request terlalu besar.")

            raw = self.rfile.read(length)
            try:
                payload = json.loads(raw.decode("utf-8"))
            except (UnicodeDecodeError, json.JSONDecodeError):
                raise ApiError(400, "invalid_json", "Body harus berupa JSON yang valid.")
            if not isinstance(payload, dict):
                raise ApiError(400, "invalid_json", "Body JSON harus berupa objek.")

            result = chat_payload(payload.get("message"), payload.get("context"))
            self._send_json(200, result)
        except ApiError as exc:
            self._error(exc.status, exc.code, exc.message)
        except Exception:
            self._error(500, "internal_error", "Terjadi kesalahan pada mesin NLP.")

    def log_message(self, format: str, *args: Any) -> None:  # noqa: A002
        # Sengaja tidak menulis log percakapan pengguna.
        return
