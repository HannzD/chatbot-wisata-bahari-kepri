"""Skenario percakapan: konteks, pending intent, typo, dan luar topik."""

from __future__ import annotations

import pytest

from api.index import ApiError, chat_payload
from preprocessing import preprocess


def test_follow_up_uses_last_destination() -> None:
    first = chat_payload("Cara ke Pulau Penyengat?", {})
    assert first["intent"] == "transportasi"
    assert first["context"]["last_destination"] == "pulau_penyengat"

    second = chat_payload("jam bukanya?", first["context"])
    assert second["intent"] == "tiket_jam_buka"
    assert "Pulau Penyengat" in second["response"]

    third = chat_payload("Cara ke sana?", second["context"])
    assert third["intent"] == "transportasi"
    assert "Pulau Penyengat" in third["response"]


def test_pending_intent_then_destination_name() -> None:
    first = chat_payload("Jam bukanya?", {})
    assert first["context"]["pending_intent"] == "tiket_jam_buka"
    assert "destinasi" in first["response"].lower()

    second = chat_payload("Trikora", first["context"])
    assert second["intent"] == "tiket_jam_buka"
    assert second["method"] == "context"
    assert "Pantai Trikora" in second["response"]


@pytest.mark.parametrize(
    ("message", "destination"),
    [
        ("Gmn cara ke penyengt?", "pulau_penyengat"),
        ("Jam buka Trikoraa?", "pantai_trikora"),
        ("Kpn ke lgoi?", "lagoi_bay"),
    ],
)
def test_typo_destination_detection(message: str, destination: str) -> None:
    result = chat_payload(message, {})
    assert result["context"]["last_destination"] == destination


def test_out_of_domain_question_falls_back() -> None:
    result = chat_payload("Siapa presiden Indonesia?", {})
    assert result["intent"] == "fallback"
    assert result["method"] == "fallback"
    assert result["response"].strip()


def test_trace_final_matches_preprocess() -> None:
    message = "Gmn cara ke penyengt?"
    result = chat_payload(message, {})
    assert result["trace"]["final"] == preprocess(message)


def test_message_validation() -> None:
    with pytest.raises(ApiError) as empty:
        chat_payload("   ", {})
    assert empty.value.status == 400

    with pytest.raises(ApiError) as too_long:
        chat_payload("x" * 501, {})
    assert too_long.value.status == 400

    with pytest.raises(ApiError) as bad_context:
        chat_payload("halo", {"last_destination": 123})
    assert bad_context.value.status == 400

    with pytest.raises(ApiError) as bad_message:
        chat_payload(None, {})
    assert bad_message.value.status == 400
