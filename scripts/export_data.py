"""Ekspor data statis untuk frontend React.

Sumber kebenaran tetap ``data/*.json`` dan artefak ``hasil_evaluasi/``.
Script ini tidak mengubah data maupun logika NLP; hanya menyalin dan
menghitung ulang metrik evaluasi ke ``src/data/*.json`` agar frontend tidak
mengeraskan angka di JSX.
"""

from __future__ import annotations

import json
import re
import shutil
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

import pandas as pd
from sklearn.metrics import confusion_matrix, precision_recall_fscore_support

BASE_DIR = Path(__file__).resolve().parent.parent
DATA_DIR = BASE_DIR / "data"
EVAL_DIR = BASE_DIR / "hasil_evaluasi"
SRC_DATA_DIR = BASE_DIR / "src" / "data"
PUBLIC_EVAL_DIR = BASE_DIR / "public" / "evaluasi"
PUBLIC_FOTO_DIR = BASE_DIR / "public" / "foto"

INTENT_LABELS: dict[str, str] = {
    "sapaan": "Sapaan",
    "daftar_destinasi": "Daftar destinasi",
    "rekomendasi_destinasi": "Rekomendasi destinasi",
    "info_destinasi": "Info destinasi",
    "lokasi": "Lokasi",
    "transportasi": "Transportasi",
    "tiket_jam_buka": "Tiket & jam buka",
    "aktivitas": "Aktivitas",
    "waktu_terbaik": "Waktu terbaik",
    "kuliner": "Kuliner",
    "penginapan": "Penginapan",
    "edukasi_mangrove": "Edukasi mangrove",
    "terima_kasih_pamit": "Terima kasih & pamit",
    "fallback": "Di luar topik",
}

CONFIG_META = {
    "keyword_only": {
        "key": "keyword_only",
        "label": "Keyword only",
        "short": "Keyword",
    },
    "keyword_fuzzy": {
        "key": "keyword_fuzzy",
        "label": "Keyword + Fuzzy",
        "short": "Fuzzy",
    },
    "keyword_fuzzy_tfidf": {
        "key": "keyword_fuzzy_tfidf",
        "label": "Keyword + Fuzzy + TF-IDF",
        "short": "TF-IDF",
    },
}

# Penyebab khusus untuk kesalahan yang benar-benar muncul pada data uji.
# Kunci: (kalimat, label_sebenarnya, prediksi).
ERROR_CAUSES: dict[tuple[str, str, str], str] = {
    (
        "Berapa harga tiket pesawat ke Batam?",
        "fallback",
        "tiket_jam_buka",
    ): "Frasa umum 'harga tiket' memicu keyword sebelum konteks luar topik diperiksa.",
    (
        "Apakah bisa snorkeling di sana?",
        "aktivitas",
        "rekomendasi_destinasi",
    ): "Token 'snorkeling' sangat mirip dengan pola rekomendasi; maksud kalimat adalah menanyakan aktivitas.",
    (
        "Pulau Abang cocok buat snorkeling gak",
        "aktivitas",
        "rekomendasi_destinasi",
    ): "Nama destinasi dan kata 'snorkeling' memicu pola rekomendasi, bukan pola aktivitas.",
    (
        "Pulau mana yang bagus buat lihat ikan nemo",
        "rekomendasi_destinasi",
        "lokasi",
    ): "Kata 'pulau' dan 'mana' memicu pola lokasi; isyarat minat 'nemo' tidak cukup kuat.",
    (
        "Bisa snorkeling di White Sands Island",
        "aktivitas",
        "rekomendasi_destinasi",
    ): "Kemiripan fuzzy dengan pola rekomendasi yang mengandung kata 'snorkeling'.",
    (
        "Pulau eksklusif buat honeymoon di mana",
        "rekomendasi_destinasi",
        "lokasi",
    ): "Frasa 'di mana' memicu keyword lokasi; preferensi 'eksklusif' tidak terpetakan ke rekomendasi.",
    (
        "Ada waterpark di Bintan gak",
        "rekomendasi_destinasi",
        "daftar_destinasi",
    ): "TF-IDF menilai kedekatan dengan pola daftar destinasi karena kata 'Bintan' dan 'waterpark'.",
    (
        "Pulau Benann recommended gak",
        "rekomendasi_destinasi",
        "penginapan",
    ): "Typo 'Benann' dan kata 'recommended' membuat fuzzy condong ke pola penginapan.",
}


def read_json(path: Path) -> dict[str, Any]:
    with open(path, encoding="utf-8") as file:
        return json.load(file)


def wilayah_utama(wilayah: str) -> str:
    """Kelompokkan wilayah panjang menjadi filter empat kabupaten/kota."""
    if "Tanjungpinang" in wilayah:
        return "Tanjungpinang"
    if "Bintan" in wilayah:
        return "Bintan"
    if "Batam" in wilayah:
        return "Batam"
    if "Lingga" in wilayah:
        return "Lingga"
    return "Lainnya"


def foto_untuk(dest_id: str) -> str | None:
    """Kembalikan path foto bila pengguna sudah menaruhnya di public/foto/."""
    for suffix in (".jpg", ".jpeg", ".png", ".webp", ".avif"):
        if (PUBLIC_FOTO_DIR / f"{dest_id}{suffix}").exists():
            return f"/foto/{dest_id}{suffix}"
    return None


def parse_thresholds(metrics_text: str) -> dict[str, float]:
    fuzzy = re.search(r"Ambang fuzzy\s*:\s*([0-9.]+)", metrics_text)
    tfidf = re.search(r"Ambang TF-IDF\s*:\s*([0-9.]+)", metrics_text)
    return {
        "fuzzy": float(fuzzy.group(1)) if fuzzy else 0.0,
        "tfidf": float(tfidf.group(1)) if tfidf else 0.0,
    }


def cause_for(row: pd.Series) -> str:
    key = (str(row["kalimat"]), str(row["label_sebenarnya"]), str(row["prediksi"]))
    if key in ERROR_CAUSES:
        return ERROR_CAUSES[key]
    if row["prediksi"] == "fallback":
        return "Tidak ada pola keyword, fuzzy, atau TF-IDF yang melewati ambang."
    if row["label_sebenarnya"] == "fallback":
        return "Frasa domain umum memicu intent sebelum konteks luar topik diperiksa."
    method = str(row.get("metode", ""))
    if method == "keyword":
        return "Tumpang tindih kata kunci antar-intent; pola yang lebih spesifik menang."
    if method == "fuzzy":
        return "Kemiripan fuzzy tinggi karena token yang sama, tetapi maksud kalimat berbeda."
    if method == "tfidf":
        return "Kemiripan kosakata TF-IDF cukup tinggi meskipun intent berbeda."
    return "Perlu analisis manual."


def export_destinations(destinations: list[dict[str, Any]]) -> None:
    rows = []
    for dest in destinations:
        row = dict(dest)
        row["wilayah_utama"] = wilayah_utama(str(dest.get("wilayah", "")))
        row["foto"] = foto_untuk(str(dest["id"]))
        rows.append(row)
    (SRC_DATA_DIR / "destinations.json").write_text(
        json.dumps(rows, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )


def export_meta(
    destinations: list[dict[str, Any]],
    intents: list[dict[str, Any]],
    thresholds: dict[str, float],
) -> None:
    meta = {
        "destinations_count": len(destinations),
        "intents_count": len(intents),
        "max_message_length": 500,
        "thresholds": thresholds,
        "wilayah": sorted(
            {wilayah_utama(str(dest.get("wilayah", ""))) for dest in destinations}
        ),
        "intents": [
            {
                "tag": intent["tag"],
                "label": INTENT_LABELS.get(intent["tag"], intent["tag"]),
                "pattern_count": len(intent.get("patterns", [])),
                "contoh": intent.get("patterns", [])[:2],
            }
            for intent in intents
        ],
    }
    (SRC_DATA_DIR / "meta.json").write_text(
        json.dumps(meta, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )


def export_evaluation(
    comparison: pd.DataFrame,
    detail: pd.DataFrame,
    errors_all: pd.DataFrame,
    labels: list[str],
    thresholds: dict[str, float],
) -> None:
    comparison = comparison.set_index("konfigurasi")
    configs = []
    confusion: dict[str, Any] = {}
    per_intent_by_config: dict[str, list[dict[str, Any]]] = {}
    method_counts: dict[str, dict[str, int]] = {}

    for key in CONFIG_META:
        subset = detail[detail["konfigurasi"] == key].reset_index(drop=True)
        y_true = subset["intent_benar"].tolist()
        y_pred = subset["prediksi"].tolist()
        matrix = confusion_matrix(y_true, y_pred, labels=labels)
        confusion[key] = {
            "labels": labels,
            "matrix": matrix.astype(int).tolist(),
        }
        precision, recall, f1, support = precision_recall_fscore_support(
            y_true, y_pred, labels=labels, zero_division=0
        )
        per_intent_by_config[key] = [
            {
                "intent": label,
                "label": INTENT_LABELS.get(label, label),
                "precision": round(float(precision[index]), 4),
                "recall": round(float(recall[index]), 4),
                "f1": round(float(f1[index]), 4),
                "support": int(support[index]),
            }
            for index, label in enumerate(labels)
        ]
        method_counts[key] = {
            str(name): int(count)
            for name, count in subset["metode"].value_counts().items()
        }
        row = comparison.loc[key]
        configs.append(
            {
                **CONFIG_META[key],
                "description": str(row["deskripsi"]),
                "accuracy": round(float(row["akurasi_persen"]), 2),
                "correct": int(row["benar"]),
                "total": int(row["total"]),
            }
        )

    full_errors = errors_all[errors_all["konfigurasi"] == "keyword_fuzzy_tfidf"].copy()
    errors = []
    for _, row in full_errors.iterrows():
        errors.append(
            {
                "sentence": str(row["kalimat"]),
                "expected": str(row["label_sebenarnya"]),
                "expected_label": INTENT_LABELS.get(
                    str(row["label_sebenarnya"]), str(row["label_sebenarnya"])
                ),
                "predicted": str(row["prediksi"]),
                "predicted_label": INTENT_LABELS.get(
                    str(row["prediksi"]), str(row["prediksi"])
                ),
                "method": str(row["metode"]),
                "score": round(float(row["skor"]), 4),
                "cause": cause_for(row),
            }
        )

    error_counts = {
        key: int((errors_all["konfigurasi"] == key).sum()) for key in CONFIG_META
    }

    full = next(item for item in configs if item["key"] == "keyword_fuzzy_tfidf")
    evaluation = {
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "thresholds": thresholds,
        "total_test": full["total"],
        "configs": configs,
        "per_intent": per_intent_by_config["keyword_fuzzy_tfidf"],
        "per_intent_by_config": per_intent_by_config,
        "confusion": confusion,
        "method_counts": method_counts,
        "error_counts": error_counts,
        "errors": errors,
        "intent_distribution": [
            {"intent": label, "label": INTENT_LABELS.get(label, label), "count": int(count)}
            for label, count in detail[detail["konfigurasi"] == "keyword_only"][
                "intent_benar"
            ]
            .value_counts()
            .items()
        ],
    }
    (SRC_DATA_DIR / "evaluation.json").write_text(
        json.dumps(evaluation, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )


def copy_public_evaluation() -> None:
    PUBLIC_EVAL_DIR.mkdir(parents=True, exist_ok=True)
    for name in (
        "confusion_matrix_keyword.png",
        "confusion_matrix_fuzzy.png",
        "confusion_matrix_full.png",
        "perbandingan_akurasi.png",
        "distribusi_metode.png",
        "metrics.txt",
        "perbandingan_konfigurasi.csv",
        "kesalahan_analisis.csv",
        "detail_prediksi.csv",
    ):
        source = EVAL_DIR / name
        if source.exists():
            shutil.copy2(source, PUBLIC_EVAL_DIR / name)


def main() -> None:
    SRC_DATA_DIR.mkdir(parents=True, exist_ok=True)
    PUBLIC_FOTO_DIR.mkdir(parents=True, exist_ok=True)

    intents_raw = read_json(DATA_DIR / "intents.json")["intents"]
    destinations = read_json(DATA_DIR / "destinations.json")["destinations"]
    metrics_text = (EVAL_DIR / "metrics.txt").read_text(encoding="utf-8-sig")
    thresholds = parse_thresholds(metrics_text)

    comparison = pd.read_csv(
        EVAL_DIR / "perbandingan_konfigurasi.csv", encoding="utf-8-sig"
    )
    detail = pd.read_csv(EVAL_DIR / "detail_prediksi.csv", encoding="utf-8-sig")
    errors_all = pd.read_csv(
        EVAL_DIR / "kesalahan_analisis.csv", encoding="utf-8-sig"
    )
    labels = [intent["tag"] for intent in intents_raw]

    export_destinations(destinations)
    export_meta(destinations, intents_raw, thresholds)
    export_evaluation(comparison, detail, errors_all, labels, thresholds)
    copy_public_evaluation()

    print("Ekspor selesai:")
    print(f"  destinasi : {len(destinations)}")
    print(f"  intent    : {len(intents_raw)}")
    print(f"  data uji  : {int(len(detail) / len(CONFIG_META))}")
    print(
        "  akurasi   : "
        + ", ".join(
            f"{row.konfigurasi}={row.akurasi_persen:.2f}%"
            for row in comparison.itertuples()
        )
    )
    print(f"  output    : {SRC_DATA_DIR}")


if __name__ == "__main__":
    main()
