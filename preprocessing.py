"""Pipeline preprocessing teks Bahasa Indonesia untuk chatbot wisata bahari Kepri.

Modul ini menangani case folding, pembersihan karakter, normalisasi kata tidak
baku (slang), tokenisasi, stopword removal, stemming Sastrawi, serta deteksi
nama destinasi (termasuk salah ketik ringan).

Cakupan destinasi: 11 destinasi (6 inti + 5 tambahan).
"""

from __future__ import annotations

import re
from functools import lru_cache
from typing import Iterable

from rapidfuzz import fuzz
from Sastrawi.Stemmer.StemmerFactory import StemmerFactory
from Sastrawi.StopWordRemover.StopWordRemoverFactory import StopWordRemoverFactory

# ---------------------------------------------------------------------------
# Kamus slang / singkatan percakapan sehari-hari -> bentuk baku
# ---------------------------------------------------------------------------
SLANG_DICT: dict[str, str] = {
    "gmn": "bagaimana",
    "gmna": "bagaimana",
    "gimana": "bagaimana",
    "gni": "begini",
    "gitu": "begitu",
    "gtu": "begitu",
    "aja": "saja",
    "aj": "saja",
    "yg": "yang",
    "kpn": "kapan",
    "dmn": "lokasi",
    "dimana": "lokasi",
    "gak": "tidak",
    "ga": "tidak",
    "gk": "tidak",
    "nggak": "tidak",
    "enggak": "tidak",
    "bgt": "sangat",
    "banget": "sangat",
    "klo": "kalau",
    "kalo": "kalau",
    "sy": "saya",
    "bs": "bisa",
    "hrs": "harus",
    "makasih": "terima kasih",
    "trims": "terima kasih",
    "thanks": "terima kasih",
    "thx": "terima kasih",
    "tq": "terima kasih",
    "nyampe": "sampai",
    "sampe": "sampai",
    "udh": "sudah",
    "udah": "sudah",
    "blm": "belum",
    "tdk": "tidak",
    "dgn": "dengan",
    "utk": "untuk",
    "dr": "dari",
    "pgn": "ingin",
    "pengen": "ingin",
    "pingin": "ingin",
    "bosen": "bosan",
    "jelasin": "jelaskan",
    "ceritain": "ceritakan",
    "ngapain": "aktivitas",
    "brp": "berapa",
    "htg": "harga",
    "sj": "saja",
    "recommended": "rekomendasi",
    "rekomen": "rekomendasi",
    "tmpat": "tempat",
    "aktifitas": "aktivitas",
    "trasportasi": "transportasi",
    "pake": "pakai",
    "dapet": "dapat",
    "bikin": "buat",
    "tau": "tahu",
    "tkt": "tiket",
    "htl": "hotel",
    "mkn": "makan",
    "skrg": "sekarang",
    "bsk": "besok",
    "sm": "sama",
    "td": "tadi",
    "kmrn": "kemarin",
    "lg": "lagi",
    "jgn": "jangan",
    "bkn": "bukan",
    "spt": "seperti",
    "krn": "karena",
    "jd": "jadi",
    "tp": "tapi",
    "pdhl": "padahal",
    "gpp": "tidak apa-apa",
}

# Kata yang tetap dipertahankan meskipun ada di daftar stopword Sastrawi.
# Preposisi arah "ke" penting untuk membedakan pola "cara ke ..." dari
# "bagaimana cara membuat ...".
KEEP_WORDS: set[str] = {"ke", "sampai"}

# Stopword tambahan khas percakapan chatbot.
EXTRA_STOPWORDS: set[str] = {
    "sih",
    "dong",
    "deh",
    "nih",
    "tuh",
    "kok",
    "yah",
    "ya",
    "kak",
    "admin",
    "bot",
    "min",
    "gan",
    "bro",
    "sis",
    "guys",
    "kawan",
}

# Nama destinasi dilindungi dari stemming agar "penyengat" tidak menjadi
# "sengat" dan "lagoi" tidak menjadi "lago".
PROTECTED_TOKENS: set[str] = {
    # --- Destinasi inti (6) ---
    "penyengat",
    "trikora",
    "lagoi",
    "barelang",
    "ranoh",
    "mangrove",
    # --- Destinasi tambahan (5) ---
    "melur",
    "benan",
    "treasure",
    "sands",
    "white",
    "lagoon",
    "abang",  # sudah ada sebelumnya (untuk area Pulau Abang Besar)
    # --- Nama wilayah ---
    "bintan",
    "batam",
    "tanjungpinang",
    "lingga",
    "kepri",
    "kepulauan",
    "riau",
    "galang",
}

# ---------------------------------------------------------------------------
# Alias destinasi (dipakai untuk entity recognition pada teks mentah)
# ---------------------------------------------------------------------------
DESTINATION_ALIASES: dict[str, list[str]] = {
    # ===== Destinasi inti =====
    "pulau_penyengat": [
        "pulau penyengat",
        "penyengat",
        "pulau penengat",
        "penyengt",
        "penyengat island",
    ],
    "pantai_trikora": [
        "pantai trikora",
        "trikora",
        "trikora 1",
        "trikora 2",
        "trikora 3",
        "trikora 4",
        "trikoraa",
        "trikorra",
    ],
    "lagoi_bay": [
        "lagoi bay",
        "lagoi",
        "lagoi bintan",
        "lgoi",
        "lagoii",
    ],
    "bintan_mangrove": [
        "bintan mangrove",
        "mangrove bintan",
        "mangrove",
        "hutan mangrove",
        "mangrov",
    ],
    "jembatan_barelang": [
        "jembatan barelang",
        "barelang",
        "jembatan barelaang",
        "barelaang",
        "jembatan 1 barelang",
    ],
    "pulau_ranoh": [
        "pulau ranoh",
        "ranoh",
        "pulau ranoh batam",
    ],
    # ===== Destinasi tambahan =====
    "pantai_melur": [
        "pantai melur",
        "melur",
        "new melur",
        "pantai new melur",
        "melur batam",
        "pantai melr",
        "pantai mlur",
    ],
    "pulau_abang": [
        "pulau abang",
        "pulau abang besar",
        "abang besar",
        "abang",  # risiko false-positive ("abang" = kakak), tapi wajar di domain wisata
    ],
    "pulau_benan": [
        "pulau benan",
        "benan",
        "benan island",
        "benan resort",
        "pulau benan lingga",
        "benann",
    ],
    "white_sands_island": [
        "white sands island",
        "white sand island",
        "white sands",
        "white sand",
        "pulau beralas pasir",
        "beralas pasir",
    ],
    "treasure_bay_bintan": [
        "treasure bay bintan",
        "treasure bay",
        "treasurebay",
        "treasure bay lagoon",
        "treasure bay bintn",
    ],
}

# ---------------------------------------------------------------------------
# Inisialisasi resource Sastrawi (sekali saat modul diimpor)
# ---------------------------------------------------------------------------
_stemmer = StemmerFactory().create_stemmer()
_stopword_factory = StopWordRemoverFactory()
_SASTRAWI_STOPWORDS: set[str] = set(_stopword_factory.get_stop_words())
STOPWORDS: set[str] = (_SASTRAWI_STOPWORDS | EXTRA_STOPWORDS) - KEEP_WORDS

# Pisahkan entri slang multi-kata agar bisa diganti lebih dulu.
_MULTIWORD_SLANG = {
    key: value for key, value in SLANG_DICT.items() if " " in key
}
_SINGLEWORD_SLANG = {
    key: value for key, value in SLANG_DICT.items() if " " not in key
}


def case_folding(text: str) -> str:
    """Mengubah seluruh teks menjadi huruf kecil."""
    return text.lower()


def clean_text(text: str) -> str:
    """Menghapus URL, mention, hashtag, angka, dan tanda baca."""
    text = re.sub(r"https?://\S+|www\.\S+", " ", text)
    text = re.sub(r"<[^>]+>", " ", text)
    text = re.sub(r"[@#]\w+", " ", text)
    # Pertahankan huruf dan spasi; angka & simbol dianggap pemisah.
    text = re.sub(r"[^a-z\s]", " ", text)
    text = re.sub(r"\s+", " ", text).strip()
    return text


def normalize_slang(text: str) -> str:
    """Mengganti kata slang/singkatan dengan bentuk baku."""
    for slang, baku in sorted(_MULTIWORD_SLANG.items(), key=lambda x: -len(x[0])):
        text = re.sub(rf"\b{re.escape(slang)}\b", baku, text)
    tokens = text.split()
    normalized = [_SINGLEWORD_SLANG.get(token, token) for token in tokens]
    return " ".join(normalized)


def tokenize(text: str) -> list[str]:
    """Memecah teks menjadi token kata."""
    return [token for token in text.split() if token]


def remove_stopwords(tokens: Iterable[str]) -> list[str]:
    """Menghapus stopword Bahasa Indonesia dan stopword tambahan."""
    return [token for token in tokens if token not in STOPWORDS]


@lru_cache(maxsize=8192)
def _stem_token(token: str) -> str:
    """Stemming satu token dengan cache agar evaluasi lebih cepat."""
    if token in PROTECTED_TOKENS:
        return token
    return _stemmer.stem(token)


def stem(tokens: Iterable[str]) -> list[str]:
    """Mengembalikan setiap token ke bentuk dasar (Sastrawi)."""
    return [_stem_token(token) for token in tokens]


def preprocess(
    text: str,
    *,
    remove_stopword: bool = True,
    use_stemming: bool = True,
) -> str:
    """Pipeline lengkap: case folding -> clean -> slang -> token -> stopword -> stem."""
    if not text:
        return ""
    text = case_folding(text)
    text = clean_text(text)
    text = normalize_slang(text)
    tokens = tokenize(text)
    if remove_stopword:
        tokens = remove_stopwords(tokens)
    if use_stemming:
        tokens = stem(tokens)
        # Stemming dapat mengembalikan bentuk stopword (mis. "berada" -> "ada").
        # Saring sekali lagi agar token umum tidak lolos ke tahap matching.
        if remove_stopword:
            tokens = [token for token in tokens if token not in STOPWORDS]
    # Buang token kosong / duplikat berurutan agar teks lebih stabil.
    return " ".join(token for token in tokens if token)


def _alias_in_text(alias: str, text: str) -> bool:
    """Mengecek alias sebagai frasa utuh (word boundary)."""
    return re.search(rf"(?<![a-z]){re.escape(alias)}(?![a-z])", text) is not None


def detect_destination(text: str) -> str | None:
    """Mendeteksi id destinasi dari teks mentah pengguna.

    Pencocokan dilakukan dua tahap: exact alias (frasa) lalu fuzzy terhadap
    token tunggal untuk menoleransi salah ketik seperti "penyengt".
    """
    if not text:
        return None

    normalized = clean_text(case_folding(text))
    if not normalized:
        return None

    # 1) Exact alias, alias terpanjang dicek lebih dulu.
    aliases = [
        (dest_id, alias)
        for dest_id, alias_list in DESTINATION_ALIASES.items()
        for alias in alias_list
    ]
    for dest_id, alias in sorted(aliases, key=lambda item: -len(item[1])):
        if _alias_in_text(alias, normalized):
            return dest_id

    # 2) Fuzzy untuk salah ketik ringan pada nama destinasi.
    tokens = normalized.split()
    best_dest: str | None = None
    best_score = 0.0
    for dest_id, alias_list in DESTINATION_ALIASES.items():
        for alias in alias_list:
            if " " in alias:
                continue
            for token in tokens:
                if abs(len(token) - len(alias)) > 3:
                    continue
                score = fuzz.ratio(alias, token)
                if score > best_score:
                    best_score = score
                    best_dest = dest_id
    if best_score >= 82:
        return best_dest
    return None


def destination_display_name(dest_id: str | None) -> str | None:
    """Nama tampilan destinasi dari id internal."""
    mapping = {
        # Destinasi inti
        "pulau_penyengat": "Pulau Penyengat",
        "pantai_trikora": "Pantai Trikora",
        "lagoi_bay": "Lagoi Bay",
        "bintan_mangrove": "Bintan Mangrove",
        "jembatan_barelang": "Jembatan Barelang",
        "pulau_ranoh": "Pulau Ranoh",
        # Destinasi tambahan
        "pantai_melur": "Pantai Melur",
        "pulau_abang": "Pulau Abang",
        "pulau_benan": "Pulau Benan",
        "white_sands_island": "White Sands Island",
        "treasure_bay_bintan": "Treasure Bay Bintan",
    }
    return mapping.get(dest_id or "")


if __name__ == "__main__":  # pragma: no cover - manual smoke test
    examples = [
        "Gmn cara ke penyengt?",
        "Jam buka dan harga tiket Trikoraa?",
        "Kpn waktu bagus ke lgoi",
        "Kenapa mangrove penting?",
        # --- smoke test destinasi baru ---
        "Harga tiket Treasure Bay berapa?",
        "Pulau Benan di mana?",
        "Pantai Melur dekat sini gak?",
        "White sands island bisa snorkeling?",
        "Pulau Abng recommended gak?",
        "Akomodasi di Benann murah gak?",
    ]
    for example in examples:
        print(example, "->", preprocess(example), "| destinasi:", detect_destination(example))