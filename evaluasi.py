"""Evaluasi chatbot dengan 3 konfigurasi pipeline.

Konfigurasi:
(a) keyword only
(b) keyword + fuzzy
(c) keyword + fuzzy + TF-IDF (pipeline penuh)

Output disimpan ke folder hasil_evaluasi/.
"""

from __future__ import annotations

from collections import Counter
from pathlib import Path

import matplotlib

matplotlib.use("Agg")

import matplotlib.pyplot as plt
import numpy as np  # ADDED
import pandas as pd
import seaborn as sns
from sklearn.metrics import (
    accuracy_score,
    classification_report,
    confusion_matrix,
)

from chatbot import Chatbot
from preprocessing import preprocess

BASE_DIR = Path(__file__).resolve().parent
DATA_PATH = BASE_DIR / "data" / "test_set.csv"
OUTPUT_DIR = BASE_DIR / "hasil_evaluasi"

CONFIGURATIONS: list[tuple[str, str, str]] = [
    ("keyword", "keyword_only", "Keyword / rule-based pattern matching"),
    ("fuzzy", "keyword_fuzzy", "Keyword + fuzzy matching (rapidfuzz)"),
    ("full", "keyword_fuzzy_tfidf", "Keyword + fuzzy + TF-IDF cosine similarity"),
]


def load_test_set(path: Path = DATA_PATH) -> pd.DataFrame:
    """Memuat data uji berlabel dan memvalidasi kolom wajib."""
    data = pd.read_csv(path)
    required = {"kalimat", "intent_benar"}
    if not required.issubset(data.columns):
        raise ValueError(f"Kolom wajib tidak ditemukan: {required - set(data.columns)}")
    data = data.dropna(subset=["kalimat", "intent_benar"]).reset_index(drop=True)
    return data


def validate_test_set(data: pd.DataFrame, chatbot: Chatbot) -> tuple[pd.DataFrame, list[str]]:
    """ADDED: Memastikan semua label di test_set ada di intents.json.

    Mengembalikan dataframe yang sudah difilter dan daftar label asing.
    """
    known_labels = set(chatbot.labels)
    unknown_mask = ~data["intent_benar"].isin(known_labels)
    unknown_labels = sorted(data.loc[unknown_mask, "intent_benar"].unique().tolist())

    if unknown_labels:
        print(
            f"[WARNING] Test set memuat {unknown_mask.sum()} baris dengan label "
            f"yang tidak dikenal intents.json: {unknown_labels}"
        )
        print("          Baris tersebut akan diabaikan dari evaluasi.")
    return data.loc[~unknown_mask].reset_index(drop=True), unknown_labels


def predict_all(chatbot: Chatbot, data: pd.DataFrame, config: str) -> pd.DataFrame:
    """Menjalankan prediksi intent untuk seluruh kalimat uji."""
    rows = []
    for _, row in data.iterrows():
        clean = preprocess(str(row["kalimat"]))
        tag, method, score = chatbot._match_intent(clean, config=config)
        rows.append(
            {
                "kalimat": row["kalimat"],
                "intent_benar": row["intent_benar"],
                "prediksi": tag,
                "metode": method,
                "skor": round(float(score), 4),
                "benar": tag == row["intent_benar"],
            }
        )
    return pd.DataFrame(rows)


def save_confusion_matrix(
    y_true: list[str],
    y_pred: list[str],
    labels: list[str],
    output_path: Path,
    title: str,
) -> None:
    """Menyimpan confusion matrix sebagai PNG."""
    matrix = confusion_matrix(y_true, y_pred, labels=labels)
    plt.figure(figsize=(13, 11))
    sns.heatmap(
        matrix,
        annot=True,
        fmt="d",
        cmap="Blues",
        xticklabels=labels,
        yticklabels=labels,
        cbar_kws={"label": "Jumlah kalimat"},
        linewidths=0.4,
        linecolor="white",
    )
    plt.title(title, fontsize=14, pad=14)
    plt.xlabel("Prediksi", fontsize=11)
    plt.ylabel("Label Sebenarnya", fontsize=11)
    plt.xticks(rotation=45, ha="right", fontsize=9)
    plt.yticks(rotation=0, fontsize=9)
    plt.tight_layout()
    plt.savefig(output_path, dpi=160, bbox_inches="tight")
    plt.close()


# ---------------------------------------------------------------------------
# ADDED: visualisasi tambahan untuk laporan Bab 4.7
# ---------------------------------------------------------------------------
def save_accuracy_comparison(comparison: pd.DataFrame, output_path: Path) -> None:
    """Bar chart perbandingan akurasi 3 konfigurasi."""
    fig, ax = plt.subplots(figsize=(9, 5))
    colors = ["#90b8d8", "#3f7cac", "#1f4e79"]
    bars = ax.bar(
        comparison["konfigurasi"],
        comparison["akurasi_persen"],
        color=colors,
        edgecolor="black",
        linewidth=0.6,
    )
    for bar, val, benar, total in zip(
        bars,
        comparison["akurasi_persen"],
        comparison["benar"],
        comparison["total"],
    ):
        ax.text(
            bar.get_x() + bar.get_width() / 2,
            bar.get_height() + 1.5,
            f"{val:.2f}%\n({benar}/{total})",
            ha="center",
            va="bottom",
            fontsize=10,
            fontweight="bold",
        )
    ax.set_ylim(0, 105)
    ax.set_ylabel("Akurasi (%)", fontsize=11)
    ax.set_xlabel("Konfigurasi Pipeline", fontsize=11)
    ax.set_title(
        "Perbandingan Akurasi 3 Konfigurasi Pipeline Chatbot",
        fontsize=13,
        fontweight="bold",
    )
    ax.axhline(y=comparison["akurasi_persen"].max(), color="green",
               linestyle="--", linewidth=0.8, alpha=0.5)
    ax.grid(axis="y", alpha=0.3)
    plt.tight_layout()
    plt.savefig(output_path, dpi=160, bbox_inches="tight")
    plt.close()


def save_method_distribution(all_predictions: pd.DataFrame, output_path: Path) -> None:
    """Stacked bar chart distribusi metode yang dipakai per konfigurasi."""
    pivot = (
        all_predictions.groupby(["konfigurasi", "metode"]).size().unstack(fill_value=0)
    )
    fig, ax = plt.subplots(figsize=(10, 5))
    pivot.plot(
        kind="bar",
        stacked=True,
        ax=ax,
        color=["#1f77b4", "#ff7f0e", "#2ca02c", "#d62728", "#9467bd"],
        edgecolor="black",
        linewidth=0.5,
    )
    ax.set_ylabel("Jumlah Kalimat", fontsize=11)
    ax.set_xlabel("Konfigurasi Pipeline", fontsize=11)
    ax.set_title(
        "Distribusi Metode Pengenalan Intent per Konfigurasi",
        fontsize=13,
        fontweight="bold",
    )
    ax.legend(title="Metode", bbox_to_anchor=(1.02, 1), loc="upper left")
    ax.grid(axis="y", alpha=0.3)
    plt.xticks(rotation=15, ha="right")
    plt.tight_layout()
    plt.savefig(output_path, dpi=160, bbox_inches="tight")
    plt.close()


def extract_top_misclassifications(
    predictions: pd.DataFrame, top_n: int = 10
) -> list[str]:
    """ADDED: Top-N pasangan (label_sebenarnya -> prediksi) yang paling sering salah."""
    errors = predictions[~predictions["benar"]]
    if errors.empty:
        return ["(Tidak ada kesalahan klasifikasi.)"]
    pairs = (
        errors.groupby(["intent_benar", "prediksi"])
        .size()
        .reset_index(name="jumlah")
        .sort_values("jumlah", ascending=False)
        .head(top_n)
    )
    lines = []
    for _, row in pairs.iterrows():
        lines.append(
            f"  • {row['intent_benar']:24s} -> {row['prediksi']:24s} : "
            f"{row['jumlah']} kalimat"
        )
    return lines


def evaluate() -> pd.DataFrame:
    """Menjalankan evaluasi lengkap dan menulis semua artefak hasil."""
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    data_raw = load_test_set()
    chatbot = Chatbot()
    labels = chatbot.labels

    # ADDED: validasi label
    data, unknown_labels = validate_test_set(data_raw, chatbot)
    if data.empty:
        raise ValueError(
            "Setelah validasi, test set kosong. Periksa kembali label di test_set.csv."
        )

    comparison_rows: list[dict[str, object]] = []
    all_predictions: list[pd.DataFrame] = []
    report_sections: list[str] = []

    report_sections.append("=" * 78)
    report_sections.append("LAPORAN EVALUASI CHATBOT WISATA BAHARI KEPULAUAN RIAU")
    report_sections.append("Kelompok 8 — Kecerdasan Buatan — Teknik Informatika FTTK UMRAH")
    report_sections.append("=" * 78)
    report_sections.append(f"Jumlah data uji (setelah validasi): {len(data)} kalimat")
    if unknown_labels:
        report_sections.append(
            f"Label asing diabaikan              : {unknown_labels}"
        )
    report_sections.append(f"Jumlah intent                      : {len(labels)}")
    report_sections.append(f"Ambang fuzzy                       : {chatbot.fuzzy_threshold:.0f} (token_set_ratio)")
    report_sections.append(f"Ambang TF-IDF                      : {chatbot.tfidf_threshold:.2f} (cosine similarity)")

    # ADDED: distribusi intent di test set (coverage check)
    report_sections.append("")
    report_sections.append("-" * 78)
    report_sections.append("DISTRIBUSI INTENT DI TEST SET (COVERAGE CHECK)")
    report_sections.append("-" * 78)
    dist = data["intent_benar"].value_counts().sort_index()
    for label, count in dist.items():
        marker = "OK" if label in labels else "??"
        report_sections.append(f"  [{marker}] {label:24s} : {count} kalimat")
    missing_intents = [lbl for lbl in labels if lbl not in dist.index]
    if missing_intents:
        report_sections.append(f"\n[WARNING] Intent TIDAK ada di test set: {missing_intents}")
    report_sections.append("")

    for config, config_name, description in CONFIGURATIONS:
        predictions = predict_all(chatbot, data, config=config)
        predictions.insert(0, "konfigurasi", config_name)
        all_predictions.append(predictions)

        y_true = predictions["intent_benar"].tolist()
        y_pred = predictions["prediksi"].tolist()
        accuracy = accuracy_score(y_true, y_pred)
        correct = int(predictions["benar"].sum())

        comparison_rows.append(
            {
                "konfigurasi": config_name,
                "deskripsi": description,
                "akurasi": round(accuracy, 4),
                "akurasi_persen": round(accuracy * 100, 2),
                "benar": correct,
                "total": len(predictions),
            }
        )

        matrix_path = OUTPUT_DIR / f"confusion_matrix_{config}.png"
        save_confusion_matrix(
            y_true, y_pred, labels, matrix_path,
            title=f"Confusion Matrix — {description}",
        )

        report = classification_report(
            y_true, y_pred, labels=labels, target_names=labels,
            digits=3, zero_division=0,
        )

        method_counts = predictions["metode"].value_counts().to_dict()

        # ADDED: top misclassification
        top_miscls = extract_top_misclassifications(predictions, top_n=10)

        report_sections.append("-" * 78)
        report_sections.append(f"KONFIGURASI ({config_name.upper()}): {description}")
        report_sections.append("-" * 78)
        report_sections.append(f"Akurasi : {accuracy:.4f} ({accuracy * 100:.2f}%)")
        report_sections.append(f"Benar   : {correct} dari {len(predictions)} kalimat")
        report_sections.append(f"Metode  : {method_counts}")
        report_sections.append("")
        report_sections.append(report)
        report_sections.append("")
        report_sections.append("Top misclassification (label_sebenarnya -> prediksi):")
        report_sections.extend(top_miscls)
        report_sections.append("")

    comparison = pd.DataFrame(comparison_rows)
    comparison.to_csv(
        OUTPUT_DIR / "perbandingan_konfigurasi.csv",
        index=False, encoding="utf-8-sig",
    )

    all_predictions_df = pd.concat(all_predictions, ignore_index=True)
    all_predictions_df.to_csv(
        OUTPUT_DIR / "detail_prediksi.csv",
        index=False, encoding="utf-8-sig",
    )

    errors = all_predictions_df[~all_predictions_df["benar"]].copy()
    errors = errors.rename(columns={"intent_benar": "label_sebenarnya"})
    errors[
        ["konfigurasi", "kalimat", "label_sebenarnya", "prediksi", "metode", "skor"]
    ].to_csv(
        OUTPUT_DIR / "kesalahan_analisis.csv",
        index=False, encoding="utf-8-sig",
    )

    # ADDED: gambar tambahan untuk laporan
    save_accuracy_comparison(
        comparison, OUTPUT_DIR / "perbandingan_akurasi.png"
    )
    save_method_distribution(
        all_predictions_df, OUTPUT_DIR / "distribusi_metode.png"
    )

    report_sections.append("=" * 78)
    report_sections.append("PERBANDINGAN AKURASI KONFIGURASI")
    report_sections.append("=" * 78)
    report_sections.append(
        comparison[["konfigurasi", "akurasi_persen", "benar", "total"]].to_string(
            index=False
        )
    )
    report_sections.append("")
    full_mask = all_predictions_df["konfigurasi"] == "keyword_fuzzy_tfidf"
    total_err = int((~all_predictions_df.loc[full_mask, "benar"]).sum())
    report_sections.append(
        f"Total kesalahan pada pipeline penuh: {total_err}"
    )
    report_sections.append("")
    report_sections.append("Catatan: data destinasi bersifat statis dan perlu diverifikasi")
    report_sections.append("ke sumber resmi dinas pariwisata/pengelola destinasi.")

    with open(OUTPUT_DIR / "metrics.txt", "w", encoding="utf-8-sig") as file:
        file.write("\n".join(report_sections))

    return comparison


def main() -> None:
    """Entry point evaluasi."""
    comparison = evaluate()
    print("\nEvaluasi selesai. Ringkasan akurasi:")
    print(
        comparison[["konfigurasi", "akurasi_persen", "benar", "total"]].to_string(
            index=False
        )
    )
    print(f"\nArtefak hasil disimpan di: {OUTPUT_DIR}")


if __name__ == "__main__":
    main()