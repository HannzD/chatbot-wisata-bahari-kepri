"""Parity test: intent API harus identik dengan evaluasi pipeline penuh."""

from __future__ import annotations

from pathlib import Path

import pandas as pd

from api.index import chat_payload

BASE_DIR = Path(__file__).resolve().parent.parent
TEST_SET = BASE_DIR / "data" / "test_set.csv"
DETAIL = BASE_DIR / "hasil_evaluasi" / "detail_prediksi.csv"


def test_api_parity_with_full_pipeline() -> None:
    test_set = pd.read_csv(TEST_SET)
    detail = pd.read_csv(DETAIL, encoding="utf-8-sig")
    reference = detail[
        detail["konfigurasi"] == "keyword_fuzzy_tfidf"
    ].reset_index(drop=True)

    assert len(test_set) == 103, "Jumlah kalimat uji harus 103."
    assert len(reference) == len(test_set), "Detail prediksi tidak sinkron."

    mismatches: list[str] = []
    for index, row in test_set.iterrows():
        result = chat_payload(str(row["kalimat"]), {})
        expected = str(reference.loc[index, "prediksi"])
        if result["intent"] != expected:
            mismatches.append(
                f"{row['kalimat']!r}: API={result['intent']} "
                f"evaluasi={expected}"
            )

    assert not mismatches, "Parity gagal:\n" + "\n".join(mismatches)
