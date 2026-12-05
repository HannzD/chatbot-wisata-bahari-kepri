# 🌊 Chatbot Informasi Wisata Bahari Kepulauan Riau

**Kelompok 8 — Kecerdasan Buatan — Teknik Informatika FTTK UMRAH — TA 2026/2027**

Chatbot berbasis **Rule-Based NLP dan Intent Recognition** untuk menjawab pertanyaan
wisatawan tentang wisata bahari Kepulauan Riau. Sistem mengenali 14 intent dengan
tiga tahap pencocokan: **keyword/pattern matching**, **fuzzy string matching
(rapidfuzz)**, dan **TF-IDF + cosine similarity** sebagai fallback.

> **Judul proyek:** Chatbot Informasi Wisata Bahari Kepulauan Riau Berbasis
> Rule-Based NLP dan Intent Recognition

---

## ✨ Fitur Utama

- Antarmuka chat web modern dengan **Streamlit**.
- Preprocessing Bahasa Indonesia: case folding, pembersihan, normalisasi slang,
  tokenisasi, stopword removal, dan stemming **Sastrawi**.
- **14 intent** dengan lebih dari 10 pola per intent (baku, santai, slang, sinonim).
- **6 destinasi** wisata bahari dengan 12 field informasi lengkap.
- Deteksi nama destinasi, termasuk toleransi salah ketik ringan
  (mis. `penyengt`, `trikoraa`, `lgoi`).
- Konteks percakapan: pertanyaan lanjutan seperti *"cara ke sana?"* atau
  *"jam bukanya?"* memakai destinasi terakhir.
- Evaluasi otomatis 3 konfigurasi pipeline dengan akurasi, precision, recall,
  F1-score, confusion matrix, dan analisis kesalahan.
- Contoh pertanyaan yang bisa diklik langsung di sidebar.

---

## 🧰 Tech Stack

| Komponen | Pustaka / Teknologi |
|---|---|
| Bahasa | Python 3.10+ |
| Antarmuka | Streamlit |
| NLP Bahasa Indonesia | Sastrawi |
| Fuzzy matching | rapidfuzz |
| TF-IDF & cosine similarity | scikit-learn |
| Analisis data | pandas |
| Visualisasi | matplotlib, seaborn |

---

## 📁 Struktur Folder

```
.
├── app.py                     # Antarmuka chat Streamlit
├── chatbot.py                 # Class Chatbot: intent matching + respons
├── preprocessing.py           # Pipeline NLP, kamus slang, alias destinasi
├── evaluasi.py                # Evaluasi 3 konfigurasi + confusion matrix
├── requirements.txt
├── README.md
├── LAPORAN_BAB4_7_HASIL_SIMULASI.md
├── .streamlit/
│   └── config.toml            # Tema terang + konfigurasi server
├── data/
│   ├── intents.json           # 14 intent + patterns + responses
│   ├── destinations.json      # 6 destinasi, 12 field
│   └── test_set.csv           # 84 kalimat uji berlabel
└── hasil_evaluasi/
    ├── metrics.txt
    ├── confusion_matrix_keyword.png
    ├── confusion_matrix_fuzzy.png
    ├── confusion_matrix_full.png
    ├── perbandingan_konfigurasi.csv
    ├── kesalahan_analisis.csv
    ├── detail_prediksi.csv
    └── screenshot_chat_ui.jpeg
```

---

## 🚀 Cara Install

Disarankan memakai virtual environment.

### Windows (PowerShell)

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install --upgrade pip
pip install -r requirements.txt
```

### macOS / Linux

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install --upgrade pip
pip install -r requirements.txt
```

Jika PowerShell menolak aktivasi venv, jalankan:

```powershell
Set-ExecutionPolicy -Scope CurrentUser RemoteSigned
```

---

## ▶️ Cara Menjalankan Aplikasi

```bash
streamlit run app.py
```

Browser akan terbuka otomatis di `http://localhost:8501`. Jika port dipakai,
Streamlit menawarkan port lain atau gunakan:

```bash
streamlit run app.py --server.port 8502
```

Contoh pertanyaan:

- `Wisata apa saja di Kepri?`
- `Bagaimana cara ke Pulau Penyengat?`
- `Jam buka dan harga tiket Pantai Trikora?`
- `Enaknya ke mana kalau suka snorkeling?`
- `Kenapa mangrove penting?`
- `Ada penginapan dekat situ?` (setelah menyebut destinasi)

---

## 🧪 Cara Menjalankan Evaluasi

```bash
python evaluasi.py
```

Perintah tersebut akan:

1. Menjalankan chatbot pada seluruh kalimat di `data/test_set.csv`.
2. Menguji tiga konfigurasi:
   - **(a) keyword only** — hanya rule-based pattern matching.
   - **(b) keyword + fuzzy** — ditambah rapidfuzz `token_set_ratio` ≥ 78.
   - **(c) keyword + fuzzy + TF-IDF** — pipeline penuh, cosine similarity ≥ 0.25.
3. Menulis hasil ke folder `hasil_evaluasi/`.

### Hasil evaluasi terakhir

| Konfigurasi | Akurasi | Benar / Total |
|---|---:|---:|
| (a) Keyword only | **90,48%** | 76 / 84 |
| (b) Keyword + Fuzzy | **95,24%** | 80 / 84 |
| (c) Keyword + Fuzzy + TF-IDF | **97,62%** | 82 / 84 |

Kontribusi fuzzy terhadap keyword adalah **+4,76 poin persentase**, sedangkan
TF-IDF menambah **+2,38 poin persentase** pada data uji ini. Analisis lengkap,
tabel per intent, dan contoh kesalahan ada di
`LAPORAN_BAB4_7_HASIL_SIMULASI.md` serta `hasil_evaluasi/metrics.txt`.

### Artefak evaluasi

- `metrics.txt` — akurasi 3 konfigurasi + classification report per intent.
- `confusion_matrix_keyword.png`, `confusion_matrix_fuzzy.png`,
  `confusion_matrix_full.png` — confusion matrix tiap konfigurasi.
- `perbandingan_konfigurasi.csv` — tabel akurasi.
- `kesalahan_analisis.csv` — daftar misclassification per konfigurasi.
- `detail_prediksi.csv` — prediksi semua kalimat untuk audit.
- `screenshot_chat_ui.jpeg` — contoh tangkapan layar antarmuka chat.

---

## 🎯 Daftar Intent (14)

| No | Intent | Contoh Pertanyaan |
|---:|---|---|
| 1 | `sapaan` | halo, selamat pagi |
| 2 | `daftar_destinasi` | wisata apa aja di kepri? |
| 3 | `rekomendasi_destinasi` | enaknya ke mana kalau suka snorkeling? |
| 4 | `info_destinasi` | ceritakan tentang pulau penyengat |
| 5 | `lokasi` | di mana letak pantai trikora? |
| 6 | `transportasi` | gmn cara ke penyengat? |
| 7 | `tiket_jam_buka` | jam buka dan harga tiketnya? |
| 8 | `aktivitas` | bisa ngapain di trikora? |
| 9 | `waktu_terbaik` | kapan waktu bagus ke lagoi? |
| 10 | `kuliner` | makanan khas dekat sana apa? |
| 11 | `penginapan` | ada penginapan dekat situ? |
| 12 | `edukasi_mangrove` | kenapa mangrove penting? |
| 13 | `terima_kasih_pamit` | makasih, sampai jumpa |
| 14 | `fallback` | pertanyaan di luar topik |

Setiap intent memiliki minimal 10 pola (sebagian lebih) dan 2–3 respons.
Pattern ditulis dalam bentuk frasa; saat runtime pola diproses dengan pipeline
yang sama seperti input pengguna.

---

## 🏝️ Daftar Destinasi (6)

| Destinasi | Wilayah | Jenis |
|---|---|---|
| Pulau Penyengat | Tanjungpinang | Sejarah dan religi |
| Pantai Trikora | Bintan | Pantai dan snorkeling |
| Lagoi Bay | Bintan | Kawasan resor dan pantai |
| Bintan Mangrove | Bintan | Ekowisata mangrove |
| Jembatan Barelang | Batam | Ikon kota dan panorama |
| Pulau Ranoh | Batam | Wisata alam pulau |

Field yang tersedia di `data/destinations.json`: `nama`, `wilayah`, `jenis`,
`deskripsi`, `lokasi`, `transportasi`, `tiket_jam_buka`, `aktivitas`,
`waktu_terbaik`, `kuliner`, `penginapan`, dan `sumber`.

---

## ⚙️ Cara Kerja Singkat

1. **Preprocessing** (`preprocessing.py`)
   - case folding → pembersihan URL/tanda baca/angka → normalisasi slang →
     tokenisasi → stopword removal → stemming Sastrawi.
   - Nama destinasi dilindungi dari stemming agar tidak berubah menjadi kata lain.
   - `detect_destination()` mencocokkan alias destinasi dan toleran terhadap typo.

2. **Intent recognition** (`chatbot.py`)
   - **Keyword**: semua token pola harus muncul pada input (subset matching).
     Pola terpanjang menang; tie-break memakai prioritas intent.
   - **Fuzzy**: `rapidfuzz.fuzz.token_set_ratio` ≥ 78, ditambah pencocokan
     token-level untuk typo.
   - **TF-IDF**: unigram + bigram, cosine similarity ≥ 0.25.
   - Jika semua gagal → `fallback`.

3. **Respons**
   - Intent atribut mengambil field yang sesuai dari `destinations.json`.
   - Destinasi diambil dari pesan; jika tidak ada, dari `last_destination` di
     context. Jika tetap tidak ada, chatbot menanyakan destinasi dan menyimpan
     `pending_intent` untuk jawaban berikutnya.
   - Rekomendasi memetakan minat (snorkeling, sejarah, mangrove, dan sebagainya)
     ke destinasi yang relevan.

---

## ⚠️ Disclaimer Data

Data destinasi disusun dari pengetahuan umum dan sumber terbuka (dinas
pariwisata, pengelola kawasan, Google Maps). **Harga tiket, jam buka, tarif
perahu, dan ketersediaan fasilitas dapat berubah sewaktu-waktu.** Data perlu
diverifikasi ulang ke sumber resmi dinas pariwisata/pengelola destinasi sebelum
digunakan untuk keputusan perjalanan nyata. Chatbot ini tidak melayani pemesanan
tiket atau penginapan.

---

## 🛠️ Troubleshooting

| Masalah | Solusi |
|---|---|
| `ModuleNotFoundError: No module named 'Sastrawi'` | Aktifkan venv lalu `pip install -r requirements.txt`. |
| Streamlit port sudah dipakai | `streamlit run app.py --server.port 8502`. |
| Font/emoji tidak tampil | Gunakan browser modern (Chrome/Edge/Firefox terbaru). |
| Hasil evaluasi berbeda | Pastikan `data/test_set.csv` dan `data/intents.json` tidak diubah; jalankan ulang `python evaluasi.py`. |
| Ingin mengubah ambang | Ubah `fuzzy_threshold` / `tfidf_threshold` pada `Chatbot(...)` di `chatbot.py` atau `evaluasi.py`. |

---

## 👥 Tim

Kelompok 8 — Teknik Informatika FTTK UMRAH:

1. Haikal Fizzi Aldavin
2. Muhammad Raihansyah
3. Muhammad Farhan
4. Muhammad Ilham
5. Nurul Hidayah
6. Fathar Sabil Abdullah

Dosen pengampu: Nola Ritha, S.T., M.Cs. dan Nurul Hayaty, S.T., M.Cs.
