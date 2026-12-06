# Chatbot Informasi Wisata Bahari Kepulauan Riau

**Kelompok 8 — Kecerdasan Buatan — Teknik Informatika FTTK UMRAH — TA 2026/2027**

Chatbot berbasis **Rule-Based NLP dan Intent Recognition** untuk menjawab pertanyaan
wisatawan tentang wisata bahari Kepulauan Riau. Sistem mengenali 14 intent dengan
tiga tahap pencocokan: **keyword/pattern matching**, **fuzzy string matching
(rapidfuzz)**, dan **TF-IDF + cosine similarity** sebagai fallback.

> **Judul proyek:** Chatbot Informasi Wisata Bahari Kepulauan Riau Berbasis
> Rule-Based NLP dan Intent Recognition

**Demo produksi:** <https://chatbot-wisata-bahari-kepri.vercel.app>

Proyek ini punya dua antarmuka:

- **Aplikasi web React** (`src/`) untuk penggunaan publik dan deploy Vercel.
- **Aplikasi Streamlit** (`app.py`) untuk demonstrasi lokal dan keperluan laporan.

Keduanya memakai **kode Python yang sama** (`chatbot.py` dan `preprocessing.py`).
Frontend React tidak mengimplementasikan ulang NLP: ia hanya mengirim pesan ke
`POST /api/chat` dan menampilkan jawaban, intent, metode, skor, serta jejak proses
yang dihitung oleh Python.

---

## Fitur Utama

- Antarmuka web responsif (mobile-first) dengan identitas visual Kepulauan Riau.
- Chat dengan konteks percakapan: pertanyaan lanjutan seperti *"cara ke sana?"*
  atau *"jam bukanya?"* memakai destinasi terakhir yang disebut.
- Panel **jejak proses NLP**: normalisasi, tokenisasi, stopword removal, stemming,
  deteksi destinasi, lalu pencocokan intent beserta metode dan skornya.
- Kartu **11 destinasi** dengan filter wilayah, dibaca langsung dari `data/`.
- Bagian evaluasi yang menampilkan angka dari `hasil_evaluasi/` yang diregenerasi.
- Contoh pertanyaan yang bisa diklik, indikator konteks destinasi, tombol reset,
  status loading/error dengan tombol coba lagi, `aria-live`, dan salin jawaban.
- Data dan model tidak diubah oleh frontend. Tidak ada log percakapan pengguna.

---

## Tech Stack

| Komponen | Pustaka / Teknologi |
|---|---|
| Frontend | React 19, Vite 8, Tailwind CSS 3 |
| Markdown jawaban | react-markdown (tanpa HTML mentah) |
| Font | Fraunces Variable, Plus Jakarta Sans Variable (Fontsource) |
| Bahasa NLP | Python 3.12 di Vercel, 3.11+ untuk lokal |
| Preprocessing Bahasa Indonesia | Sastrawi |
| Fuzzy matching | rapidfuzz |
| TF-IDF & cosine similarity | scikit-learn |
| Antarmuka Streamlit | Streamlit |
| Analisis data | pandas |
| Visualisasi evaluasi | matplotlib, seaborn |

---

## Struktur Folder

```text
.
├── app.py                     # Antarmuka chat Streamlit (lokal)
├── chatbot.py                 # Class Chatbot: intent matching + respons
├── preprocessing.py           # Pipeline NLP, kamus slang, alias destinasi
├── evaluasi.py                # Evaluasi 3 konfigurasi + confusion matrix
├── api/
│   └── index.py               # Vercel Function: /api/chat, /api/meta, /api/health
├── scripts/
│   ├── dev_api.py             # Server API lokal (port 5328) untuk Vite
│   └── export_data.py         # Ekspor data JSON + artefak evaluasi ke frontend
├── src/                       # Aplikasi React
│   ├── components/            # Chat, proses NLP, destinasi, evaluasi, tentang
│   ├── data/                  # Salinan JSON hasil ekspor (jangan diedit manual)
│   ├── lib/                   # Klien API, hook chat, format, hook useInView
│   ├── pages/                 # Halaman 404
│   ├── App.jsx
│   └── main.jsx
├── public/
│   ├── evaluasi/              # Artefak evaluasi untuk diunduh
│   └── foto/                  # Slot foto tim/destinasi (lihat README di dalam)
├── tests/
│   ├── test_parity.py         # Paritas API vs pipeline penuh (103 kalimat)
│   └── test_percakapan.py     # Konteks, pending_intent, typo, luar domain
├── data/
│   ├── intents.json           # 14 intent, 270 pola, respons
│   ├── destinations.json      # 11 destinasi, 12 field
│   └── test_set.csv           # 103 kalimat uji berlabel
├── hasil_evaluasi/            # Artefak evaluasi hasil evaluasi.py
├── requirements.txt           # Dependensi runtime Vercel
├── requirements-dev.txt       # Streamlit, pandas, matplotlib, seaborn, pytest
├── vercel.json
└── .python-version            # 3.12
```

---

## Menjalankan Aplikasi Web (React)

Prasyarat: **Node.js 20+** dan **Python 3.11+**.

```bash
npm install
pip install -r requirements-dev.txt
```

Jalankan API lokal dan Vite di dua terminal:

```bash
# Terminal 1 — API Python di http://127.0.0.1:5328
npm run dev:api

# Terminal 2 — Vite di http://localhost:5173
npm run dev
```

Vite mem-proxy `/api` ke `http://127.0.0.1:5328`, jadi frontend dan Python
berjalan seperti di Vercel. Untuk build produksi lokal:

```bash
npm run build
npm run preview     # http://127.0.0.1:4173 (tanpa API; gunakan dev untuk chat)
```

> Catatan: `npm run preview` hanya menyajikan aset statis. Chat memerlukan API,
> jadi gunakan `npm run dev` + `npm run dev:api` saat menguji percakapan.

### Kontrak API

| Metode | Path | Keterangan |
|---|---|---|
| `POST` | `/api/chat` | Body `{ "message": "...", "context": {...} }`; maksimal 500 karakter. |
| `GET` | `/api/meta` | Daftar destinasi, intent, ambang, dan metadata tampilan. |
| `GET` | `/api/health` | Status kesiapan model dan jumlah data. |

Respons `/api/chat` memuat `answer`, `intent`, `method`, `score`, `context`, dan
`trace` (langkah preprocessing + hasil `preprocess()` sebagai langkah terakhir).

---

## Menjalankan Aplikasi Streamlit

```bash
pip install -r requirements-dev.txt
streamlit run app.py
```

Browser terbuka di `http://localhost:8501`. Jika port dipakai:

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

## Evaluasi

```bash
python evaluasi.py
```

Perintah tersebut menjalankan chatbot pada seluruh 103 kalimat di
`data/test_set.csv`, menguji tiga konfigurasi, lalu menulis hasil ke
`hasil_evaluasi/`.

### Hasil evaluasi terakhir

| Konfigurasi | Akurasi | Benar / Total |
|---|---:|---:|
| (a) Keyword only | **85,44%** | 88 / 103 |
| (b) Keyword + Fuzzy | **90,29%** | 93 / 103 |
| (c) Keyword + Fuzzy + TF-IDF | **92,23%** | 95 / 103 |

Kontribusi fuzzy terhadap keyword adalah **+4,85 poin persentase**, sedangkan
TF-IDF menambah **+1,94 poin persentase** pada data uji ini. Pipeline penuh
menyisakan **8 kesalahan** dari 103 kalimat. Analisis lengkap, tabel per intent,
dan contoh kesalahan ada di `LAPORAN_BAB4_7_HASIL_SIMULASI.md` serta
`hasil_evaluasi/metrics.txt`.

### Artefak evaluasi

- `metrics.txt` — akurasi 3 konfigurasi + classification report per intent.
- `confusion_matrix_keyword.png`, `confusion_matrix_fuzzy.png`,
  `confusion_matrix_full.png` — confusion matrix tiap konfigurasi.
- `perbandingan_konfigurasi.csv` — tabel akurasi.
- `perbandingan_akurasi.png` — grafik perbandingan akurasi tiga konfigurasi.
- `distribusi_metode.png` — distribusi metode pencocokan pada pipeline penuh.
- `kesalahan_analisis.csv` — daftar misclassification per konfigurasi.
- `detail_prediksi.csv` — prediksi semua kalimat untuk audit.
- `screenshot_chat_ui.jpeg` — contoh tangkapan layar antarmuka chat.

Frontend tidak membaca CSV secara langsung. Jalankan ekspor setelah evaluasi
atau setelah `data/*.json` berubah:

```bash
npm run export:data
```

Perintah ini menulis `src/data/{destinations,evaluation,meta}.json` dan menyalin
artefak evaluasi ke `public/evaluasi/`. Salinan di `src/data/` adalah hasil
generate; jangan diedit manual.

---

## Daftar Intent (14)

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

Setiap intent memiliki minimal 10 pola (total 270 pola) dan 2–3 respons.
Pattern ditulis sebagai frasa; saat runtime pola diproses dengan pipeline yang
sama seperti input pengguna.

---

## Daftar Destinasi (11)

| Destinasi | Wilayah | Jenis |
|---|---|---|
| Pulau Penyengat | Tanjungpinang | Sejarah dan religi |
| Pantai Trikora | Bintan | Pantai dan snorkeling |
| Lagoi Bay | Bintan | Kawasan resor dan pantai |
| Bintan Mangrove | Bintan | Ekowisata mangrove |
| Jembatan Barelang | Batam | Ikon kota dan panorama |
| Pulau Ranoh | Batam | Wisata alam pulau |
| Pantai Melur | Batam | Pantai dan rekreasi keluarga |
| Pulau Abang | Batam | Snorkeling dan diving |
| Pulau Benan | Lingga | Pulau dan snorkeling |
| White Sands Island | Bintan | Pulau pasir putih dan snorkeling |
| Treasure Bay Bintan | Bintan | Waterpark dan pantai buatan |

Field yang tersedia di `data/destinations.json`: `nama`, `wilayah`, `jenis`,
`deskripsi`, `lokasi`, `transportasi`, `tiket_jam_buka`, `aktivitas`,
`waktu_terbaik`, `kuliner`, `penginapan`, dan `sumber`.

---

## Cara Kerja Singkat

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

## Pengujian

```bash
python -m pytest
```

- `tests/test_parity.py` membandingkan intent dari API dengan pipeline penuh
  pada seluruh 103 kalimat `detail_prediksi.csv`. Target paritas: **103/103**.
- `tests/test_percakapan.py` menguji konteks lanjutan, `pending_intent`, typo
  nama destinasi, pertanyaan luar domain, dan validasi input API.

---

## Deploy ke Vercel

**Produksi:** <https://chatbot-wisata-bahari-kepri.vercel.app>

Proyek sudah terhubung ke repo GitHub `HannzD/chatbot-wisata-bahari-kepri`,
jadi setiap `git push` ke branch `master` otomatis memicu deployment baru.

1. Impor repositori ini di Vercel.
2. Framework terdeteksi sebagai **Vite**; biarkan `npm run build` dan `dist`.
3. Vercel Function `api/index.py` memakai Python **3.12** (lihat `.python-version`)
   dan hanya memasang `requirements.txt`.
4. `vercel.json` menyertakan `data/**` ke bundle function dan mengarahkan
   `/api/*` ke `api/index.py`.
5. Aktifkan **Large Functions** dengan environment variable
   `VERCEL_SUPPORT_LARGE_FUNCTIONS=1` (Production dan Preview). Bundle
   `scikit-learn + scipy + numpy` melebihi batas standar 225 MB, sehingga
   Vercel perlu memakai jalur Large Functions (beta).

Jika CLI dipakai:

```bash
npm i -g vercel
vercel link --project chatbot-wisata-bahari-kepri
vercel            # preview
vercel --prod     # produksi
```

Pastikan seluruh `data/*.json` dan `hasil_evaluasi/` yang dirujuk frontend sudah
ter-commit, karena build Vercel tidak menjalankan Python untuk mengekspor data.

Catatan kompatibilitas: mesin pengembangan memakai Python 3.11.9, sedangkan
Vercel memakai 3.12. Setelah deploy, paritas API sudah diuji pada seluruh 103
kalimat data uji: **103/103 prediksi intent sama** dengan hasil evaluasi lokal.
Endpoint produksi yang bisa dicek: `/api/health`, `/api/meta`, dan
`POST /api/chat`.

---

## Disclaimer Data

Data destinasi disusun dari pengetahuan umum dan sumber terbuka (dinas
pariwisata, pengelola kawasan, Google Maps). **Harga tiket, jam buka, tarif
perahu, dan ketersediaan fasilitas dapat berubah sewaktu-waktu.** Data perlu
diverifikasi ulang ke sumber resmi dinas pariwisata/pengelola destinasi sebelum
digunakan untuk keputusan perjalanan nyata. Chatbot ini tidak melayani pemesanan
tiket atau penginapan.

---

## Troubleshooting

| Masalah | Solusi |
|---|---|
| `ModuleNotFoundError: No module named 'Sastrawi'` | Aktifkan venv lalu `pip install -r requirements-dev.txt`. |
| Chat menampilkan "Tidak dapat menghubungi mesin NLP" | Pastikan `npm run dev:api` berjalan di port 5328. |
| Streamlit port sudah dipakai | `streamlit run app.py --server.port 8502`. |
| Font/emoji tidak tampil | Gunakan browser modern (Chrome/Edge/Firefox terbaru). |
| Hasil evaluasi berbeda | Pastikan `data/test_set.csv` dan `data/intents.json` tidak diubah; jalankan ulang `python evaluasi.py`. |
| Data frontend tidak sinkron | Jalankan `npm run export:data` lalu build ulang. |
| Ingin mengubah ambang | Ubah `fuzzy_threshold` / `tfidf_threshold` pada `Chatbot(...)` di `chatbot.py` atau `evaluasi.py`. |

---

## Tim

Kelompok 8 — Teknik Informatika FTTK UMRAH:

1. Haikal Fizzi Aldavin
2. Muhammad Raihansyah
3. Muhammad Farhan
4. Muhammad Ilham
5. Nurul Hidayah
6. Fathar Sabil Abdullah

Dosen pengampu: Nola Ritha, S.T., M.Cs. dan Nurul Hayaty, S.T., M.Cs.
