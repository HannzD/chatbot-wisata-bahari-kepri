# Catatan Sinkronisasi Laporan Word

Dokumen ini memetakan bagian laporan Word yang perlu diperbarui agar sesuai
dengan data dan hasil evaluasi terbaru di repositori. Gunakan angka pada tabel
ringkasan di bawah sebagai sumber tunggal; jangan menyalin angka lama dari draft.

## 1. Ringkasan Angka Terbaru

| Item | Nilai lama (draft) | Nilai terbaru | Sumber |
|---|---:|---:|---|
| Jumlah destinasi | 6 | **11** | `data/destinations.json` |
| Jumlah intent | 14 | **14** | `data/intents.json` |
| Jumlah pola | — | **270** | `data/intents.json` |
| Jumlah kalimat uji | 84 | **103** | `data/test_set.csv` |
| Keyword only | 90,48% (76/84) | **85,44% (88/103)** | `hasil_evaluasi/metrics.txt` |
| Keyword + fuzzy | 95,24% (80/84) | **90,29% (93/103)** | `hasil_evaluasi/metrics.txt` |
| Keyword + fuzzy + TF-IDF | 97,62% (82/84) | **92,23% (95/103)** | `hasil_evaluasi/metrics.txt` |
| Kontribusi fuzzy | +4,76 poin | **+4,85 poin** | selisih 90,29 − 85,44 |
| Kontribusi TF-IDF | +2,38 poin | **+1,94 poin** | selisih 92,23 − 90,29 |
| Sisa kesalahan pipeline penuh | 2 | **8** | `detail_prediksi.csv` |
| Macro F1 pipeline penuh | 0,979 | **0,934** | `metrics.txt` |
| Weighted F1 pipeline penuh | 0,976 | **0,920** | `metrics.txt` |

Daftar 11 destinasi: Pulau Penyengat, Pantai Trikora, Lagoi Bay, Bintan Mangrove,
Jembatan Barelang, Pulau Ranoh, Pantai Melur, Pulau Abang, Pulau Benan, White
Sands Island, dan Treasure Bay Bintan.

## 2. Bagian Word yang Perlu Direvisi

### Abstrak

- Ganti "6 destinasi" menjadi "11 destinasi".
- Ganti "84 kalimat uji" menjadi "103 kalimat uji".
- Ganti akurasi pipeline penuh "97,62%" menjadi "92,23%".
- Jika abstrak menyebut akurasi keyword/fuzzy, gunakan 85,44% dan 90,29%.
- Jika abstrak menyebut "dua kesalahan", ganti menjadi "delapan kesalahan".

### BAB I — Pendahuluan

- **1.1 Latar Belakang**: jika ada kalimat tentang cakupan destinasi atau jumlah
  data uji, sesuaikan dengan 11 destinasi dan 103 kalimat.
- **1.4 Batasan Masalah**: ganti "6 destinasi" menjadi "11 destinasi"; pastikan
  batasan menyebut 14 intent dan data statis.
- **1.5 Tujuan/Manfaat**: tidak perlu angka baru, tetapi pastikan tidak menjanjikan
  cakupan di luar 11 destinasi.

### BAB II — Tinjauan Pustaka

- Tidak ada angka evaluasi yang perlu diubah.
- Jika ada tabel perbandingan penelitian sebelumnya yang menyebut jumlah
  destinasi proyek ini, samakan dengan 11.

### BAB III — Metodologi / Perancangan

- **3.2 Analisis Kebutuhan Data**: perbarui jumlah destinasi (11), intent (14),
  pola (270), dan kalimat uji (103).
- **3.3 Perancangan Basis Data / Knowledge Base**: tambahkan lima destinasi baru
  (Pantai Melur, Pulau Abang, Pulau Benan, White Sands Island, Treasure Bay
  Bintan) beserta wilayah dan jenisnya.
- **3.4/3.5 Perancangan Pipeline NLP**: angka ambang tidak berubah
  (fuzzy 78, TF-IDF 0,25). Tidak perlu revisi.
- **3.6 Perancangan Antarmuka**: jika laporan hanya membahas Streamlit, tambahkan
  satu paragraf tentang antarmuka React (`src/`) dan API serverless
  (`api/index.py`) yang memakai kode Python yang sama. Sebutkan bahwa frontend
  tidak mengimplementasikan ulang NLP.
- **3.7 Perancangan Pengujian**: ganti 84 menjadi 103; sebutkan 14 intent dengan
  5–11 kalimat per intent.

### BAB IV — Hasil dan Pembahasan

Gunakan isi `LAPORAN_BAB4_7_HASIL_SIMULASI.md` sebagai pengganti langsung untuk:

- **4.7.1 Lingkungan dan Prosedur Pengujian**: 103 kalimat, distribusi 5–11 per
  intent, 8 kalimat fallback.
- **4.7.2 Akurasi Tiga Konfigurasi**: Tabel 6 dan narasinya.
- **4.7.3 Precision, Recall, dan F1-Score per Intent**: Tabel 7 dan Tabel 8.
  Angka macro/weighted berubah menjadi 0,934 dan 0,920.
- **4.7.4 Ringkasan Confusion Matrix**: Tabel 9; 15 kesalahan pada (a), 10 pada
  (b), 8 pada (c).
- **4.7.5 Contoh Kesalahan Klasifikasi dan Analisis Penyebab**: Tabel 10 dengan
  delapan contoh terbaru.
- **4.7.6 Kesimpulan Kontribusi Fuzzy dan TF-IDF**: +4,85 dan +1,94 poin.
- **4.7.7 Keterbatasan Simulasi**: 103 kalimat dan lima butir keterbatasan.

Periksa juga **Daftar Tabel** dan **Daftar Gambar**:

- Judul Tabel 6–10 tidak berubah, tetapi nomor halaman dapat bergeser.
- Ganti rujukan gambar confusion matrix jika nama berkas berubah. Nama berkas
  saat ini tetap:
  `confusion_matrix_keyword.png`, `confusion_matrix_fuzzy.png`,
  `confusion_matrix_full.png`.
- Jika laporan menampilkan `perbandingan_akurasi.png` dan `distribusi_metode.png`,
  keduanya tersedia di `hasil_evaluasi/`.

### BAB V — Kesimpulan dan Saran

- **5.1 Kesimpulan**: ganti akurasi akhir menjadi 92,23%, peningkatan fuzzy
  +4,85 poin, peningkatan TF-IDF +1,94 poin, dan sisa kesalahan menjadi delapan.
- **5.2 Saran**: sesuaikan saran agar menyebut delapan kesalahan residual dan
  ambiguitas `aktivitas` vs `rekomendasi_destinasi`, bukan dua kesalahan lama.

### Lampiran

- Perbarui daftar berkas evaluasi: `perbandingan_akurasi.png` dan
  `distribusi_metode.png` kini ikut dihasilkan `evaluasi.py`.
- Jika lampiran memuat cuplikan `data/test_set.csv`, pastikan berisi 103 baris.
- Jika lampiran memuat tangkapan layar antarmuka, gunakan tangkapan terbaru yang
  menampilkan 11 destinasi.

## 3. Ketidaksesuaian yang Sengaja Dibiarkan

Tiga template respons di `data/intents.json` masih menyebut "6 destinasi":

- `sapaan`: "Salam! Saya siap membantu informasi 6 destinasi wisata bahari..."
- `daftar_destinasi`: "Ada 6 destinasi utama yang bisa saya jelaskan..."
- `fallback`: "...penginapan dari 6 destinasi yang saya kenal, ya."

Berkas tersebut **tidak diubah** karena termasuk data yang dilindungi pada
proyek ini. Akibatnya, sebagian jawaban chatbot masih dapat menampilkan teks
"6 destinasi" meskipun daftar dan kartu di antarmuka sudah berisi 11 destinasi.
Jika laporan memuat kutipan jawaban tersebut, jangan mengubah kutipan secara
manual; jelaskan bahwa teks berasal dari template data dan bahwa perbaikan
template adalah pekerjaan terpisah.

Rekomendasi perbaikan di masa depan (di luar batasan proyek ini): ubah ketiga
template menjadi bentuk dinamis yang menghitung `len(destinations)` atau
mengganti frasa menjadi "destinasi wisata bahari Kepulauan Riau" tanpa angka.
Setelah diubah, jalankan ulang `python evaluasi.py`, `python -m pytest`, dan
`npm run export:data` agar laporan serta frontend tetap sinkron.

## 4. Urutan Pemeriksaan Akhir

1. Jalankan `python evaluasi.py`.
2. Jalankan `python -m pytest` dan pastikan paritas 103/103.
3. Jalankan `npm run export:data`.
4. Jalankan `npm run build`.
5. Cocokkan angka pada abstrak, BAB I, BAB III, BAB IV, BAB V, dan lampiran
   dengan tabel ringkasan di bagian 1.
6. Periksa daftar tabel/gambar dan nomor halaman setelah perubahan.
