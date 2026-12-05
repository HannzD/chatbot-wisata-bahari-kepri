"""Antarmuka web chatbot wisata bahari Kepulauan Riau (Streamlit).

Jalankan dengan: streamlit run app.py
"""

from __future__ import annotations

import streamlit as st

from chatbot import Chatbot
from preprocessing import destination_display_name

st.set_page_config(
    page_title="Chatbot Wisata Bahari Kepri",
    page_icon="🌊",
    layout="wide",
    initial_sidebar_state="expanded",
)

# ---------------------------------------------------------------------------
# Gaya tampilan
# ---------------------------------------------------------------------------
st.markdown(
    """
    <style>
    .stApp {
        background: linear-gradient(180deg, #f2fbff 0%, #ffffff 45%, #f7fdff 100%);
    }
    [data-testid="stChatMessage"] {
        border-radius: 16px;
        padding: 0.75rem 1rem;
        margin-bottom: 0.5rem;
        box-shadow: 0 1px 4px rgba(0, 90, 130, 0.08);
    }
    .hero {
        background: linear-gradient(120deg, #006d8f 0%, #00a6c8 55%, #56d6e8 100%);
        color: white;
        padding: 1.35rem 1.6rem;
        border-radius: 18px;
        margin-bottom: 1rem;
        box-shadow: 0 8px 24px rgba(0, 109, 143, 0.18);
    }
    .hero h1 {
        margin: 0;
        font-size: 1.9rem;
        line-height: 1.2;
    }
    .hero p {
        margin: 0.45rem 0 0 0;
        opacity: 0.95;
    }
    .badge {
        display: inline-block;
        background: #e6f7fb;
        color: #006d8f;
        border: 1px solid #b9e8f2;
        border-radius: 999px;
        padding: 0.18rem 0.65rem;
        font-size: 0.78rem;
        margin-right: 0.35rem;
        margin-bottom: 0.35rem;
    }
    </style>
    """,
    unsafe_allow_html=True,
)


@st.cache_resource(show_spinner="Menyiapkan mesin NLP...")
def load_chatbot() -> Chatbot:
    """Memuat chatbot sekali saja per sesi server."""
    return Chatbot()


chatbot = load_chatbot()

DESTINATION_NAMES = [dest["nama"] for dest in chatbot.destinations.values()]

WELCOME_MESSAGE = (
    "Selamat datang di **Asisten Wisata Bahari Kepulauan Riau** 🌊\n\n"
    f"Saya bisa membantu informasi {len(DESTINATION_NAMES)} destinasi: "
    + ", ".join(DESTINATION_NAMES[:-1])
    + f", dan {DESTINATION_NAMES[-1]}.\n\n"
    "Tanyakan lokasi, transportasi, tiket, aktivitas, waktu terbaik, kuliner, "
    "penginapan, atau edukasi mangrove. Bisa pakai bahasa santai juga, kok."
)

EXAMPLE_QUESTIONS = [
    "Wisata apa saja di Kepri?",
    "Bagaimana cara ke Pulau Penyengat?",
    "Jam buka dan harga tiket Pantai Trikora?",
    "Enaknya ke mana kalau suka snorkeling?",
    "Kenapa mangrove penting?",
]

# ---------------------------------------------------------------------------
# State sesi
# ---------------------------------------------------------------------------
if "messages" not in st.session_state:
    st.session_state.messages = [
        {"role": "assistant", "content": WELCOME_MESSAGE, "meta": "sapaan"}
    ]
if "context" not in st.session_state:
    st.session_state.context = {}


def process_user_input(text: str) -> None:
    """Menambahkan pesan pengguna, memanggil chatbot, lalu menyimpan respons."""
    text = text.strip()
    if not text:
        return

    st.session_state.messages.append({"role": "user", "content": text})
    response, context = chatbot.get_response(text, st.session_state.context)
    st.session_state.context = context

    intent = context.get("last_intent", "fallback")
    method = context.get("last_method", "fallback")
    meta = f"intent: `{intent}` · metode: `{method}`"
    st.session_state.messages.append(
        {"role": "assistant", "content": response, "meta": meta}
    )


def reset_conversation() -> None:
    """Menghapus riwayat chat dan konteks destinasi."""
    st.session_state.messages = [
        {"role": "assistant", "content": WELCOME_MESSAGE, "meta": "sapaan"}
    ]
    st.session_state.context = {}


# ---------------------------------------------------------------------------
# Sidebar
# ---------------------------------------------------------------------------
with st.sidebar:
    st.markdown("## 🌊 Wisata Bahari Kepri")
    st.caption(
        "Chatbot rule-based NLP untuk informasi wisata bahari Kepulauan Riau. "
        "Dibangun dengan Sastrawi, rapidfuzz, dan TF-IDF."
    )

    st.markdown("### 🏝️ Destinasi yang dikenali")
    for dest in chatbot.destinations.values():
        st.markdown(f"**{dest['nama']}**  \n{dest['wilayah']} · _{dest['jenis']}_")

    st.divider()
    st.markdown("### 💬 Contoh pertanyaan")
    for index, example in enumerate(EXAMPLE_QUESTIONS):
        if st.button(example, key=f"contoh_{index}", use_container_width=True):
            process_user_input(example)
            st.rerun()

    st.divider()
    last_dest = st.session_state.context.get("last_destination")
    if last_dest:
        st.success(f"Konteks destinasi: {destination_display_name(last_dest)}")
    else:
        st.info("Belum ada konteks destinasi. Sebutkan nama destinasi saat bertanya.")

    if st.button("🔄 Reset percakapan", use_container_width=True):
        reset_conversation()
        st.rerun()

    st.divider()
    st.caption(
        "⚠️ Data destinasi bersifat statis dan perlu diverifikasi ke sumber "
        "resmi dinas pariwisata/pengelola destinasi."
    )

# ---------------------------------------------------------------------------
# Area utama
# ---------------------------------------------------------------------------
st.markdown(
    """
    <div class="hero">
        <h1>🌊 Chatbot Informasi Wisata Bahari Kepulauan Riau</h1>
        <p>Rule-Based NLP · Fuzzy Matching · TF-IDF Cosine Similarity</p>
    </div>
    """,
    unsafe_allow_html=True,
)

col1, col2, col3 = st.columns(3)
col1.metric("Destinasi", str(len(chatbot.destinations)))
col2.metric("Intent", str(len(chatbot.intents)))
col3.metric("Tahap pencocokan", "3")

st.markdown(
    '<span class="badge">Sastrawi</span>'
    '<span class="badge">rapidfuzz</span>'
    '<span class="badge">scikit-learn TF-IDF</span>'
    '<span class="badge">Streamlit</span>',
    unsafe_allow_html=True,
)
st.write("")

for message in st.session_state.messages:
    avatar = "🙋" if message["role"] == "user" else "🌊"
    with st.chat_message(message["role"], avatar=avatar):
        st.markdown(message["content"])
        if message.get("meta") and message["role"] == "assistant":
            st.caption(f"🔎 {message['meta']}")

prompt = st.chat_input("Tulis pertanyaanmu di sini, contoh: gmn cara ke penyengat?")
if prompt:
    process_user_input(prompt)
    st.rerun()
