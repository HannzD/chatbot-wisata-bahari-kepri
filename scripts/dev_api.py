"""Server API lokal untuk pengembangan Vite (bukan bagian deploy Vercel).

Jalankan dari root proyek:
    python scripts/dev_api.py

Vite meneruskan /api ke http://127.0.0.1:5328 melalui proxy.
"""

from __future__ import annotations

import json
import sys
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from typing import Any
from urllib.parse import urlparse

ROOT = Path(__file__).resolve().parent.parent
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

from api.index import (  # noqa: E402
    ApiError,
    chat_payload,
    health_payload,
    meta_payload,
)

PORT = 5328


class DevHandler(BaseHTTPRequestHandler):
    server_version = "WisataBahariDev/1.0"

    def _send_json(self, status: int, payload: dict[str, Any]) -> None:
        body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.end_headers()
        self.wfile.write(body)

    def _path(self) -> str:
        path = urlparse(self.path).path.rstrip("/")
        return path or "/"

    def do_OPTIONS(self) -> None:  # noqa: N802
        self.send_response(204)
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.end_headers()

    def do_GET(self) -> None:  # noqa: N802
        path = self._path()
        if path in {"/api/health", "/health"}:
            self._send_json(200, health_payload())
        elif path in {"/api/meta", "/api", "/meta"}:
            self._send_json(200, meta_payload())
        elif path in {"/api/chat", "/chat"}:
            self._send_json(
                405, {"error": {"code": "method_not_allowed", "message": "Gunakan POST."}}
            )
        else:
            self._send_json(
                404, {"error": {"code": "not_found", "message": "Endpoint tidak ditemukan."}}
            )

    def do_POST(self) -> None:  # noqa: N802
        if self._path() not in {"/api/chat", "/chat"}:
            self._send_json(
                404, {"error": {"code": "not_found", "message": "Endpoint tidak ditemukan."}}
            )
            return
        try:
            length = int(self.headers.get("Content-Length", "0") or 0)
            if length <= 0:
                raise ApiError(400, "empty_body", "Body request tidak boleh kosong.")
            payload = json.loads(self.rfile.read(length).decode("utf-8"))
            if not isinstance(payload, dict):
                raise ApiError(400, "invalid_json", "Body JSON harus berupa objek.")
            result = chat_payload(payload.get("message"), payload.get("context"))
            self._send_json(200, result)
        except ApiError as exc:
            self._send_json(
                exc.status,
                {"error": {"code": exc.code, "message": exc.message}},
            )
        except (UnicodeDecodeError, json.JSONDecodeError):
            self._send_json(
                400,
                {
                    "error": {
                        "code": "invalid_json",
                        "message": "Body harus berupa JSON yang valid.",
                    }
                },
            )
        except Exception:
            self._send_json(
                500,
                {
                    "error": {
                        "code": "internal_error",
                        "message": "Terjadi kesalahan pada mesin NLP.",
                    }
                },
            )

    def log_message(self, format: str, *args: Any) -> None:  # noqa: A002
        return


if __name__ == "__main__":
    server = ThreadingHTTPServer(("127.0.0.1", PORT), DevHandler)
    print(f"API lokal aktif di http://127.0.0.1:{PORT} (Ctrl+C untuk berhenti)")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()
