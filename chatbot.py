"""Logika chatbot: intent recognition bertahap dan pembentukan respons.

Tahapan pengenalan intent:
1. Rule-based keyword/pattern matching (subset token).
2. Fuzzy string matching dengan rapidfuzz (token_set_ratio).
3. TF-IDF + cosine similarity sebagai fallback.
4. Fallback intent jika semua tahap gagal.

Cakupan: 11 destinasi wisata bahari Kepulauan Riau.
"""

from __future__ import annotations

import json
import random
from pathlib import Path
from typing import Any

from rapidfuzz import fuzz
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

from preprocessing import (
    DESTINATION_ALIASES,
    detect_destination,
    preprocess,
)

BASE_DIR = Path(__file__).resolve().parent
INTENTS_PATH = BASE_DIR / "data" / "intents.json"
DESTINATIONS_PATH = BASE_DIR / "data" / "destinations.json"

# Urutan prioritas saat dua intent punya skor keyword sama.
# Intent yang lebih spesifik didahulukan agar tidak kalah oleh pola umum.
INTENT_PRIORITY: list[str] = [
    "lokasi",
    "edukasi_mangrove",
    "tiket_jam_buka",
    "transportasi",
    "waktu_terbaik",
    "kuliner",
    "penginapan",
    "aktivitas",
    "daftar_destinasi",
    "rekomendasi_destinasi",
    "info_destinasi",
    "terima_kasih_pamit",
    "sapaan",
]
_PRIORITY_RANK = {tag: index for index, tag in enumerate(INTENT_PRIORITY)}

ATTRIBUTE_FIELDS: dict[str, tuple[str, str]] = {
    "lokasi": ("lokasi", "Lokasi"),
    "transportasi": ("transportasi", "Transportasi"),
    "tiket_jam_buka": ("tiket_jam_buka", "Tiket & Jam Buka"),
    "aktivitas": ("aktivitas", "Aktivitas"),
    "waktu_terbaik": ("waktu_terbaik", "Waktu Terbaik"),
    "kuliner": ("kuliner", "Kuliner"),
    "penginapan": ("penginapan", "Penginapan"),
}

# Pemetaan minat pengguna -> (destinasi, alasan) untuk intent rekomendasi.
# UPDATED: ditambah 5 destinasi baru (Melur, Abang, Benan, White Sands, Treasure Bay).
RECOMMENDATION_KEYWORDS: dict[str, tuple[str, str]] = {
    # ----- Pantai Trikora: snorkeling & biota laut umum -----
    "snorkel": ("pantai_trikora", "suka snorkeling dan wisata bahari"),
    "selam": ("pantai_trikora", "suka menyelam dan melihat biota laut"),
    "biota": ("pantai_trikora", "tertarik pada biota laut"),
    # ----- Pulau Penyengat: sejarah & budaya -----
    "sejarah": ("pulau_penyengat", "tertarik pada sejarah dan budaya Melayu"),
    "religi": ("pulau_penyengat", "tertarik pada wisata religi"),
    "masjid": ("pulau_penyengat", "ingin mengunjungi masjid bersejarah"),
    "budaya": ("pulau_penyengat", "tertarik pada budaya Melayu"),
    "kerajaan": ("pulau_penyengat", "tertarik pada peninggalan kerajaan Melayu"),
    "ziarah": ("pulau_penyengat", "tertarik pada wisata ziarah"),
    # ----- Lagoi Bay: resor & premium -----
    "resor": ("lagoi_bay", "ingin liburan santai di kawasan resor"),
    "resort": ("lagoi_bay", "ingin liburan santai di kawasan resor"),
    "mewah": ("lagoi_bay", "ingin pengalaman liburan yang lebih mewah"),
    "santai": ("lagoi_bay", "ingin bersantai"),
    "golf": ("lagoi_bay", "ingin bermain golf"),
    "spa": ("lagoi_bay", "ingin relaksasi di spa"),
    # ----- Bintan Mangrove: ekowisata -----
    "mangrove": ("bintan_mangrove", "tertarik pada ekowisata mangrove"),
    "bakau": ("bintan_mangrove", "tertarik pada ekowisata mangrove"),
    "ekowisata": ("bintan_mangrove", "tertarik pada ekowisata"),
    "konservasi": ("bintan_mangrove", "tertarik pada kegiatan konservasi"),
    "edukasi": ("bintan_mangrove", "ingin wisata edukasi"),
    # ----- Jembatan Barelang: ikon & panorama -----
    "jembatan": ("jembatan_barelang", "ingin melihat ikon jembatan"),
    "ikon": ("jembatan_barelang", "ingin mengunjungi ikon kota"),
    "foto": ("jembatan_barelang", "suka berfoto dengan panorama"),
    "landmark": ("jembatan_barelang", "ingin melihat landmark"),
    "sunset": ("jembatan_barelang", "ingin menikmati sunset"),
    # ----- Pulau Ranoh: pulau tenang & camping -----
    "sepi": ("pulau_ranoh", "mencari suasana tenang"),
    "camping": ("pulau_ranoh", "suka camping"),
    "pulau": ("pulau_ranoh", "ingin menikmati suasana pulau yang tenang"),
    "tenang": ("pulau_ranoh", "mencari ketenangan"),
    # ----- NEW: Pantai Melur (Batam) — pantai keluarga & wahana air -----
    "keluarga": ("pantai_melur", "liburan bersama keluarga"),
    "anak": ("pantai_melur", "ingin liburan ramah anak"),
    "banana boat": ("pantai_melur", "suka wahana air banana boat"),
    "atv": ("pantai_melur", "suka kegiatan ATV di pantai"),
    "jet ski": ("pantai_melur", "suka wahana air jet ski"),
    # ----- NEW: Pulau Abang (Batam) — snorkeling Nemo & diving -----
    "nemo": ("pulau_abang", "ingin melihat ikan Nemo langsung"),
    "clown fish": ("pulau_abang", "ingin melihat ikan Nemo langsung"),
    "terumbu": ("pulau_abang", "ingin melihat terumbu karang"),
    "diving": ("pulau_abang", "suka diving"),
    # ----- NEW: Pulau Benan (Lingga) — 'Bali Kecil' & resort murah -----
    "bali kecil": ("pulau_benan", "mencari pulau yang dijuluki Bali Kecil"),
    "sunrise": ("pulau_benan", "ingin menikmati sunrise"),
    "lingga": ("pulau_benan", "ingin menjelajah Kabupaten Lingga"),
    # ----- NEW: White Sands Island (Bintan) — pulau privat & eksklusif -----
    "privat": ("white_sands_island", "ingin suasana pulau privat"),
    "eksklusif": ("white_sands_island", "ingin pengalaman eksklusif"),
    "white sand": ("white_sands_island", "ingin ke pulau pasir putih"),
    "beralas pasir": ("white_sands_island", "ingin ke pulau pasir putih"),
    # ----- NEW: Treasure Bay Bintan — waterpark & kolam air asin -----
    "waterpark": ("treasure_bay_bintan", "suka waterpark"),
    "kolam": ("treasure_bay_bintan", "ingin berenang di kolam air asin"),
    "wahana air": ("treasure_bay_bintan", "suka wahana air"),
    "lagoon": ("treasure_bay_bintan", "ingin melihat crystal lagoon"),
}


class Chatbot:
    """Chatbot rule-based untuk informasi wisata bahari Kepulauan Riau."""

    def __init__(
        self,
        intents_path: str | Path = INTENTS_PATH,
        destinations_path: str | Path = DESTINATIONS_PATH,
        fuzzy_threshold: float = 78.0,
        tfidf_threshold: float = 0.25,
    ) -> None:
        self.fuzzy_threshold = fuzzy_threshold
        self.tfidf_threshold = tfidf_threshold

        self.intents: dict[str, dict[str, Any]] = self._load_intents(intents_path)
        self.destinations: dict[str, dict[str, Any]] = self._load_destinations(
            destinations_path
        )

        self.labels: list[str] = list(self.intents.keys())
        self._build_indexes()

    # ------------------------------------------------------------------
    # Pemuatan data
    # ------------------------------------------------------------------
    @staticmethod
    def _load_intents(path: str | Path) -> dict[str, dict[str, Any]]:
        """Memuat intents.json menjadi mapping tag -> intent."""
        with open(path, encoding="utf-8") as file:
            raw = json.load(file)
        items = raw["intents"] if isinstance(raw, dict) else raw
        return {item["tag"]: item for item in items}

    @staticmethod
    def _load_destinations(path: str | Path) -> dict[str, dict[str, Any]]:
        """Memuat destinations.json menjadi mapping id -> destinasi."""
        with open(path, encoding="utf-8") as file:
            raw = json.load(file)
        items = raw["destinations"] if isinstance(raw, dict) else raw
        return {item["id"]: item for item in items}

    # ------------------------------------------------------------------
    # Indeks pencocokan
    # ------------------------------------------------------------------
    def _build_indexes(self) -> None:
        """Menyiapkan indeks keyword, fuzzy, dan TF-IDF dari patterns."""
        self.keyword_patterns: dict[str, list[list[str]]] = {}
        self.fuzzy_corpus: list[tuple[str, str, list[str]]] = []
        tfidf_texts: list[str] = []
        tfidf_tags: list[str] = []

        for tag, intent in self.intents.items():
            keyword_list: list[list[str]] = []
            for pattern in intent.get("patterns", []):
                clean = preprocess(pattern)
                tokens = clean.split()
                if not tokens:
                    continue
                if tag != "fallback":
                    keyword_list.append(list(dict.fromkeys(tokens)))
                self.fuzzy_corpus.append((tag, clean, tokens))
                tfidf_texts.append(clean)
                tfidf_tags.append(tag)
            self.keyword_patterns[tag] = keyword_list

        self.tfidf_vectorizer = TfidfVectorizer(
            ngram_range=(1, 2),
            sublinear_tf=True,
            norm="l2",
            token_pattern=r"(?u)\b\w+\b",
        )
        self.tfidf_matrix = self.tfidf_vectorizer.fit_transform(tfidf_texts)
        self.tfidf_tags = tfidf_tags
        self.tfidf_indices: dict[str, list[int]] = {}
        for index, tag in enumerate(tfidf_tags):
            self.tfidf_indices.setdefault(tag, []).append(index)

        domain_tokens: set[str] = set()
        for tag, patterns in self.keyword_patterns.items():
            if tag == "fallback":
                continue
            for tokens in patterns:
                domain_tokens.update(tokens)
        for alias_list in DESTINATION_ALIASES.values():
            for alias in alias_list:
                domain_tokens.update(alias.split())
        self.domain_vocab = domain_tokens

    # ------------------------------------------------------------------
    # Tahapan intent recognition
    # ------------------------------------------------------------------
    def _keyword_match(self, tokens: list[str]) -> tuple[str, str, float] | None:
        """Mencocokkan pola keyword: semua token pola harus ada di input."""
        input_set = set(tokens)
        best_tag: str | None = None
        best_key: tuple[int, int] | None = None

        for tag, patterns in self.keyword_patterns.items():
            if tag == "fallback":
                continue
            rank = _PRIORITY_RANK.get(tag, len(INTENT_PRIORITY))
            for pattern_tokens in patterns:
                if set(pattern_tokens).issubset(input_set):
                    key = (len(pattern_tokens), -rank)
                    if best_key is None or key > best_key:
                        best_key = key
                        best_tag = tag

        if best_tag is None or best_key is None:
            return None
        score = best_key[0] / max(len(tokens), 1)
        return best_tag, "keyword", score

    def _has_domain_signal(self, tokens: list[str]) -> bool:
        """True bila input mengandung minimal satu kosakata domain wisata."""
        return any(token in self.domain_vocab for token in tokens)

    def _fuzzy_match(self, clean_input: str) -> tuple[str, str, float] | None:
        """Fuzzy matching token_set_ratio + toleransi salah ketik per token."""
        input_tokens = clean_input.split()
        if not input_tokens or not self._has_domain_signal(input_tokens):
            return None

        best_tag: str | None = None
        best_score = 0.0

        for tag, pattern_text, pattern_tokens in self.fuzzy_corpus:
            score = float(fuzz.token_set_ratio(clean_input, pattern_text))

            if pattern_tokens:
                token_scores = [
                    max(float(fuzz.ratio(pattern_token, input_token))
                        for input_token in input_tokens)
                    for pattern_token in pattern_tokens
                ]
                if min(token_scores) >= 85:
                    score = max(score, sum(token_scores) / len(token_scores))

            if score > best_score:
                best_score = score
                best_tag = tag

        if best_tag is not None and best_score >= self.fuzzy_threshold:
            return best_tag, "fuzzy", best_score / 100.0
        return None

    def _tfidf_match(self, clean_input: str) -> tuple[str, str, float] | None:
        """TF-IDF + cosine similarity sebagai fallback terakhir."""
        input_tokens = clean_input.split()
        if not input_tokens or not self._has_domain_signal(input_tokens):
            return None

        vector = self.tfidf_vectorizer.transform([clean_input])
        similarities = cosine_similarity(vector, self.tfidf_matrix).ravel()

        best_tag: str | None = None
        best_score = 0.0
        for tag, indices in self.tfidf_indices.items():
            score = float(max(similarities[index] for index in indices))
            if score > best_score:
                best_score = score
                best_tag = tag
            elif score == best_score and best_tag is not None:
                if _PRIORITY_RANK.get(tag, 99) < _PRIORITY_RANK.get(best_tag, 99):
                    best_tag = tag

        if best_tag is not None and best_score >= self.tfidf_threshold:
            return best_tag, "tfidf", best_score
        return None

    def _match_intent(
        self, clean_input: str, config: str = "full"
    ) -> tuple[str, str, float]:
        """Menentukan intent dari teks yang sudah dipreproses."""
        tokens = clean_input.split()
        if not tokens:
            return "fallback", "fallback", 0.0

        keyword_result = self._keyword_match(tokens)
        if keyword_result is not None:
            return keyword_result

        if config in {"fuzzy", "full"}:
            fuzzy_result = self._fuzzy_match(clean_input)
            if fuzzy_result is not None:
                return fuzzy_result

        if config == "full":
            tfidf_result = self._tfidf_match(clean_input)
            if tfidf_result is not None:
                return tfidf_result

        return "fallback", "fallback", 0.0

    # ------------------------------------------------------------------
    # Pembentukan respons
    # ------------------------------------------------------------------
    def _destination_name(self, dest_id: str) -> str:
        """Nama destinasi dari id."""
        return self.destinations[dest_id]["nama"]

    def _destination_count(self) -> int:
        """Jumlah destinasi yang dikenali chatbot (UPDATED: dinamis)."""
        return len(self.destinations)

    def _destination_list_text(self) -> str:
        """Daftar semua destinasi dalam format markdown bernomor (UPDATED)."""
        lines = []
        for index, dest in enumerate(self.destinations.values(), start=1):
            lines.append(
                f"{index}. **{dest['nama']}** — {dest['wilayah']} "
                f"({dest['jenis']})"
            )
        return "\n".join(lines)

    def _ask_destination(self) -> str:
        """Pertanyaan balik ketika destinasi belum diketahui (UPDATED)."""
        return (
            f"Boleh sebutkan destinasi yang dimaksud? Saya mengenali "
            f"{self._destination_count()} destinasi berikut:\n\n"
            f"{self._destination_list_text()}\n\n"
            "Contoh: \"Bagaimana cara ke Pulau Penyengat?\" atau "
            "\"Jam buka Pantai Trikora?\""
        )

    def _field_response(self, dest_id: str, intent: str) -> str:
        """Menyusun jawaban atribut destinasi (lokasi, tiket, dan sebagainya)."""
        field, label = ATTRIBUTE_FIELDS[intent]
        dest = self.destinations[dest_id]
        return (
            f"📍 **{label} — {dest['nama']}**\n"
            f"_{dest['wilayah']}_\n\n"
            f"{dest[field]}"
        )

    def _info_response(self, dest_id: str) -> str:
        """Jawaban untuk intent info_destinasi."""
        dest = self.destinations[dest_id]
        return (
            f"🏝️ **{dest['nama']}**\n"
            f"📍 {dest['wilayah']} · {dest['jenis']}\n\n"
            f"{dest['deskripsi']}\n\n"
            "Mau tahu lokasi, transportasi, tiket, aktivitas, kuliner, atau "
            "penginapannya? Tanyakan saja."
        )

    def _recommendation_response(self, user_text: str) -> str:
        """Rekomendasi destinasi berdasarkan kata minat pada teks pengguna."""
        lowered = user_text.lower()
        matches: list[tuple[str, str]] = []
        for keyword, (dest_id, reason) in RECOMMENDATION_KEYWORDS.items():
            if keyword in lowered and all(dest_id != item[0] for item in matches):
                matches.append((dest_id, reason))

        if matches:
            dest_id, reason = matches[0]
            dest = self.destinations[dest_id]
            extra = ""
            if len(matches) > 1:
                alternatif = ", ".join(
                    self._destination_name(item[0]) for item in matches[1:3]
                )
                extra = f"\n\nAlternatif lain yang mungkin cocok: {alternatif}."
            return (
                f"Berdasarkan minatmu yang {reason}, saya sarankan "
                f"**{dest['nama']}** ({dest['wilayah']}).\n\n"
                f"{dest['deskripsi']}{extra}\n\n"
                "Mau saya jelaskan tiket, transportasi, atau aktivitasnya?"
            )

        return (
            f"Saya belum menangkap preferensi spesifikmu. Berikut "
            f"{self._destination_count()} destinasi yang bisa dipertimbangkan:\n\n"
            f"{self._destination_list_text()}\n\n"
            "Coba sebutkan minatmu, misalnya snorkeling, sejarah, mangrove, "
            "kuliner, atau liburan keluarga."
        )

    def get_response(
        self, user_text: str, context: dict[str, Any] | None = None
    ) -> tuple[str, dict[str, Any]]:
        """Memproses satu pesan pengguna dan mengembalikan (respons, context)."""
        context = dict(context or {})
        clean_input = preprocess(user_text)
        detected_dest = detect_destination(user_text)
        tag, method, _score = self._match_intent(clean_input, config="full")

        pending_intent = context.get("pending_intent")
        if detected_dest:
            context["last_destination"] = detected_dest
            if pending_intent and tag == "fallback":
                tag = pending_intent
                method = "context"
                context.pop("pending_intent", None)
        elif tag != "fallback":
            context.pop("pending_intent", None)

        context["last_intent"] = tag
        context["last_method"] = method

        # 1) Intent non-atribut dengan respons statis / dinamis.
        if tag in {"sapaan", "terima_kasih_pamit", "fallback"}:
            if tag == "fallback" and detected_dest:
                return self._info_response(detected_dest), context
            response = random.choice(self.intents[tag]["responses"])
            if tag == "fallback":
                response += (
                    "\n\nContoh topik yang bisa saya bantu: destinasi, lokasi, "
                    "transportasi, tiket, aktivitas, waktu terbaik, kuliner, "
                    "penginapan, dan edukasi mangrove."
                )
            return response, context

        if tag == "daftar_destinasi":
            # UPDATED: dinamis, tidak lagi hard-coded "6 destinasi".
            return (
                f"Berikut {self._destination_count()} destinasi wisata bahari "
                f"Kepulauan Riau yang saya kuasai:\n\n"
                f"{self._destination_list_text()}\n\n"
                "Sebutkan nama destinasi jika ingin info lebih detail.",
                context,
            )

        if tag == "rekomendasi_destinasi":
            return self._recommendation_response(user_text), context

        if tag == "edukasi_mangrove":
            response = random.choice(self.intents[tag]["responses"])
            if detected_dest == "bintan_mangrove":
                response += (
                    "\n\nUntuk melihat langsung, kunjungi **Bintan Mangrove** "
                    "dan ikuti paket susur sungai bersama pemandu lokal."
                )
            return response, context

        if tag == "info_destinasi":
            if detected_dest:
                return self._info_response(detected_dest), context
            if context.get("last_destination"):
                return self._info_response(context["last_destination"]), context
            context["pending_intent"] = tag
            return self._ask_destination(), context

        # 2) Intent atribut: butuh destinasi (dari pesan atau konteks).
        if tag in ATTRIBUTE_FIELDS:
            dest_id = detected_dest or context.get("last_destination")
            if not dest_id:
                context["pending_intent"] = tag
                return self._ask_destination(), context
            context["last_destination"] = dest_id
            return self._field_response(dest_id, tag), context

        # 3) Pengaman terakhir.
        response = random.choice(self.intents["fallback"]["responses"])
        return response, context