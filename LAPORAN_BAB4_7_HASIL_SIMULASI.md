## 4.7 Hasil Simulasi

### 4.7.1 Lingkungan dan Prosedur Pengujian

Pengujian dilakukan dengan menjalankan `evaluasi.py` pada 84 kalimat uji berlabel
yang tersimpan di `data/test_set.csv`. Data uji mencakup kalimat baku, kalimat
santai/slang, kalimat dengan salah ketik atau abreviasi tidak baku, serta
pertanyaan di luar topik (label `fallback`). Setiap intent non-fallback memiliki
5–7 kalimat uji, sedangkan intent `fallback` memiliki 8 kalimat uji.

Lingkungan pengujian menggunakan Python 3.11.9, Sastrawi 1.0.1, rapidfuzz 3.14.7,
scikit-learn 1.9.1, pandas 3.1.2, matplotlib, dan seaborn. Pipeline diuji dalam
tiga konfigurasi:

1. **(a) Keyword only**, yaitu pencocokan pola kata kunci secara langsung.
2. **(b) Keyword + fuzzy**, yaitu konfigurasi (a) ditambah *fuzzy string matching*
   dengan `rapidfuzz.fuzz.token_set_ratio` dan ambang 78.
3. **(c) Keyword + fuzzy + TF-IDF**, yaitu pipeline penuh dengan tambahan
   TF-IDF dan *cosine similarity* dengan ambang 0,25.

Nilai ambang tersebut digunakan konsisten pada saat pelatihan indeks dan
pengujian. Evaluasi menghasilkan akurasi, precision, recall, F1-score per intent,
confusion matrix, serta daftar kesalahan klasifikasi.

### 4.7.2 Akurasi Tiga Konfigurasi

Hasil pengujian terhadap 84 kalimat uji ditunjukkan pada Tabel 6.

**Tabel 6. Perbandingan akurasi tiga konfigurasi pipeline**

| Konfigurasi | Tahapan yang aktif | Akurasi | Benar/Total | Selisih terhadap konfigurasi sebelumnya |
|---|---|---:|---:|---:|
| (a) | Keyword only | 90,48% | 76/84 | — |
| (b) | Keyword + fuzzy | 95,24% | 80/84 | +4,76 poin persentase |
| (c) | Keyword + fuzzy + TF-IDF | 97,62% | 82/84 | +2,38 poin persentase |

Tabel 6 menunjukkan bahwa penambahan tahap fuzzy dan TF-IDF meningkatkan akurasi
secara monoton. Konfigurasi (a) sudah mencapai 90,48% karena pola kata kunci
dirancang cukup variatif untuk menangani kalimat baku maupun santai. Namun,
konfigurasi ini belum mampu mengenali kata yang salah ketik dan parafrasa yang
tidak persis sama dengan pola. Pada konfigurasi (b), fuzzy matching memulihkan
empat kalimat yang sebelumnya jatuh ke `fallback`, sehingga akurasi naik menjadi
95,24%. Pada konfigurasi (c), TF-IDF memulihkan dua kalimat parafrasa yang tidak
tertangkap oleh keyword maupun fuzzy, sehingga akurasi menjadi 97,62%.

Peningkatan sebesar 4,76 poin persentase pada konfigurasi (b) menunjukkan bahwa
fuzzy matching berperan penting untuk toleransi salah ketik. Peningkatan 2,38
poin persentase pada konfigurasi (c) menunjukkan bahwa TF-IDF bermanfaat ketika
pengguna memakai pilihan kata yang berbeda, tetapi masih berbagi kosakata domain
dengan pola yang tersedia.

### 4.7.3 Precision, Recall, dan F1-Score per Intent

Tabel 7 menyajikan precision, recall, dan F1-score per intent untuk pipeline
penuh (konfigurasi c). Angka desimal menggunakan koma sesuai kaidah penulisan
Bahasa Indonesia.

**Tabel 7. Precision, recall, dan F1-score per intent pada pipeline penuh**

| No | Intent | Precision | Recall | F1-score | Support |
|---:|---|---:|---:|---:|---:|
| 1 | sapaan | 1,000 | 1,000 | 1,000 | 6 |
| 2 | daftar_destinasi | 1,000 | 1,000 | 1,000 | 6 |
| 3 | rekomendasi_destinasi | 0,857 | 1,000 | 0,923 | 6 |
| 4 | info_destinasi | 1,000 | 1,000 | 1,000 | 6 |
| 5 | lokasi | 1,000 | 1,000 | 1,000 | 6 |
| 6 | transportasi | 1,000 | 1,000 | 1,000 | 6 |
| 7 | tiket_jam_buka | 0,857 | 1,000 | 0,923 | 6 |
| 8 | aktivitas | 1,000 | 0,857 | 0,923 | 7 |
| 9 | waktu_terbaik | 1,000 | 1,000 | 1,000 | 6 |
| 10 | kuliner | 1,000 | 1,000 | 1,000 | 5 |
| 11 | penginapan | 1,000 | 1,000 | 1,000 | 6 |
| 12 | edukasi_mangrove | 1,000 | 1,000 | 1,000 | 5 |
| 13 | terima_kasih_pamit | 1,000 | 1,000 | 1,000 | 5 |
| 14 | fallback | 1,000 | 0,875 | 0,933 | 8 |
| | **Macro average** | **0,980** | **0,981** | **0,979** | **84** |
| | **Weighted average** | **0,980** | **0,976** | **0,976** | **84** |

Dari Tabel 7 terlihat bahwa sebagian besar intent memiliki precision dan recall
sempurna. Nilai precision `rekomendasi_destinasi` dan `tiket_jam_buka` sebesar
0,857 disebabkan oleh satu kesalahan masing-masing: kalimat aktivitas yang
diprediksi sebagai rekomendasi, dan pertanyaan di luar topik yang mengandung
frasa "harga tiket" sehingga diprediksi sebagai `tiket_jam_buka`. Nilai recall
`aktivitas` sebesar 0,857 dan recall `fallback` sebesar 0,875 berasal dari dua
kesalahan yang sama. Dengan demikian, dua kesalahan pada pipeline penuh bersifat
spesifik, bukan kesalahan sistematis pada seluruh intent.

Untuk melihat kontribusi tiap tahap secara lebih rinci, Tabel 8 membandingkan
F1-score per intent antar tiga konfigurasi.

**Tabel 8. Perbandingan F1-score per intent pada tiga konfigurasi**

| Intent | F1 (a) Keyword | F1 (b) + Fuzzy | F1 (c) + TF-IDF |
|---|---:|---:|---:|
| sapaan | 1,000 | 1,000 | 1,000 |
| daftar_destinasi | 0,909 | 1,000 | 1,000 |
| rekomendasi_destinasi | 1,000 | 0,923 | 0,923 |
| info_destinasi | 0,909 | 1,000 | 1,000 |
| lokasi | 1,000 | 1,000 | 1,000 |
| transportasi | 1,000 | 1,000 | 1,000 |
| tiket_jam_buka | 0,923 | 0,923 | 0,923 |
| aktivitas | 0,923 | 0,923 | 0,923 |
| waktu_terbaik | 0,909 | 0,909 | 1,000 |
| kuliner | 1,000 | 1,000 | 1,000 |
| penginapan | 0,800 | 0,909 | 1,000 |
| edukasi_mangrove | 0,889 | 1,000 | 1,000 |
| terima_kasih_pamit | 1,000 | 1,000 | 1,000 |
| fallback | 0,636 | 0,824 | 0,933 |
| **Macro F1** | **0,921** | **0,958** | **0,979** |

Tabel 8 memperlihatkan bahwa fuzzy meningkatkan F1 pada `daftar_destinasi`,
`info_destinasi`, `penginapan`, `edukasi_mangrove`, dan `fallback`. TF-IDF
melengkapi peningkatan pada `waktu_terbaik` dan `penginapan`. Sebaliknya,
F1 `rekomendasi_destinasi` sedikit menurun pada konfigurasi (b) dan (c), dari
1,000 menjadi 0,923, karena satu kalimat aktivitas yang mengandung kata
"snorkeling" ikut diprediksi sebagai rekomendasi. Penurunan ini menunjukkan
adanya trade-off antara meningkatkan recall dan menjaga precision.

### 4.7.4 Ringkasan Confusion Matrix

Confusion matrix lengkap untuk ketiga konfigurasi tersimpan sebagai
`confusion_matrix_keyword.png`, `confusion_matrix_fuzzy.png`, dan
`confusion_matrix_full.png`. Ringkasan pasangan kesalahan yang muncul ditunjukkan
pada Tabel 9.

**Tabel 9. Ringkasan pasangan kesalahan klasifikasi**

| Konfigurasi | Label sebenarnya → Prediksi | Jumlah | Keterangan |
|---|---|---:|---|
| (a) Keyword | penginapan → fallback | 2 | Kata "nginep"/"hotl" tidak persis sama dengan pola |
| (a) Keyword | daftar_destinasi → fallback | 1 | Salah ketik "destnasi" |
| (a) Keyword | info_destinasi → fallback | 1 | Salah ketik "infoormasi" |
| (a) Keyword | aktivitas → fallback | 1 | Parafrasa "bisa snorkeling" |
| (a) Keyword | edukasi_mangrove → fallback | 1 | Salah ketik "mangrov" |
| (a) Keyword | waktu_terbaik → fallback | 1 | Parafrasa "musim ramai" |
| (a) Keyword | fallback → tiket_jam_buka | 1 | Frasa "harga tiket" pada pertanyaan tiket pesawat |
| (b) Keyword + Fuzzy | penginapan → fallback | 1 | Parafrasa "tempat nginep" belum tertangkap fuzzy |
| (b) Keyword + Fuzzy | waktu_terbaik → fallback | 1 | Parafrasa "musim ramai" belum tertangkap fuzzy |
| (b) Keyword + Fuzzy | aktivitas → rekomendasi_destinasi | 1 | Kemiripan token "snorkeling" |
| (b) Keyword + Fuzzy | fallback → tiket_jam_buka | 1 | Frasa "harga tiket" pada pertanyaan tiket pesawat |
| (c) Full | aktivitas → rekomendasi_destinasi | 1 | Kemiripan token "snorkeling" |
| (c) Full | fallback → tiket_jam_buka | 1 | Frasa "harga tiket" pada pertanyaan tiket pesawat |

Pada konfigurasi (a), `fallback` menjadi penampung utama kesalahan, yaitu tujuh
dari delapan kesalahan. Intent yang paling sering tertukar ke `fallback` adalah
`penginapan` (dua kalimat). Pada konfigurasi (b), jumlah kesalahan turun menjadi
empat dan tidak ada intent yang benar-benar dominan. Pada konfigurasi (c),
tersisa dua kesalahan dengan pasangan yang berbeda, sehingga tidak terbentuk pola
kebingungan yang sistematis.

Dua temuan penting dari confusion matrix adalah sebagai berikut. Pertama,
pasangan `fallback → tiket_jam_buka` konsisten muncul di ketiga konfigurasi.
Penyebabnya adalah kata kunci "harga tiket" pada pertanyaan di luar topik
("Berapa harga tiket pesawat ke Batam?"). Karena tahap keyword dijalankan paling
awal dan langsung menghasilkan prediksi, kesalahan ini tidak dapat dikoreksi oleh
fuzzy maupun TF-IDF. Kedua, pasangan `aktivitas → rekomendasi_destinasi` muncul
pada konfigurasi (b) dan (c) karena `token_set_ratio` menilai kalimat
"Apakah bisa snorkeling di sana?" mirip dengan pola "suka snorkeling". Kedua
temuan ini menunjukkan bahwa pipeline bertahap perlu mekanisme *override* atau
skor keyakinan tambahan agar tahap berikutnya dapat mengoreksi false positive
dari tahap sebelumnya.

### 4.7.5 Contoh Kesalahan Klasifikasi dan Analisis Penyebab

Tabel 10 menyajikan delapan contoh kesalahan klasifikasi beserta penyebab dan
tahap yang berhasil memulihkannya. Notasi (a), (b), dan (c) menunjukkan prediksi
pada masing-masing konfigurasi.

**Tabel 10. Contoh kesalahan klasifikasi dan analisis penyebab**

| No | Kalimat uji | Label benar | Prediksi (a) | Prediksi (b) | Prediksi (c) | Analisis penyebab |
|---:|---|---|---|---|---|---|
| 1 | Sebutkan destnasi wisata bahari di Kepri | daftar_destinasi | fallback | daftar_destinasi | daftar_destinasi | Kata "destnasi" salah ketik sehingga tidak sama persis dengan token pola "destinasi". Fuzzy token-level menilai kemiripan tinggi (skor 0,985) dan memulihkan prediksi. |
| 2 | Beri saya infoormasi mengenai Lagoi Bay | info_destinasi | fallback | info_destinasi | info_destinasi | Kata "infoormasi" memiliki huruf berlebih. Keyword gagal karena pencocokan bersifat eksak; fuzzy menoleransi perbedaan satu karakter (skor 0,974). |
| 3 | Rekomendasi hotl di kawasan Lagoi Bay | penginapan | fallback | penginapan | penginapan | Kata "hotl" kehilangan huruf "e". Fuzzy mencocokkannya dengan token "hotel" dan mengembalikan intent penginapan (skor 0,944). |
| 4 | Mengapa mangrov penting bagi ekosistem? | edukasi_mangrove | fallback | edukasi_mangrove | edukasi_mangrove | Kata "mangrov" kehilangan huruf "e". Keyword tidak menemukan pola "mangrove"; fuzzy token-level mencocokkan kedua token dengan skor 0,967. |
| 5 | Saya mau cari tempat nginep yang dekat pantai | penginapan | fallback | fallback | penginapan | Kata "nginep" tidak ada di kamus slang dan tidak cukup mirip dengan "inap" menurut fuzzy. TF-IDF tetap menemukan kemiripan melalui token "tempat", "dekat", dan "pantai" (skor 0,374). |
| 6 | Kapan musim ramai wisatawan ke Bintan? | waktu_terbaik | fallback | fallback | waktu_terbaik | Kalimat memakai parafrasa "musim ramai", bukan pola "musim terbaik". Fuzzy gagal karena tidak ada pola yang cukup mirip, tetapi TF-IDF menangkap keterkaitan token "kapan", "musim", dan "Bintan" (skor 0,380). |
| 7 | Berapa harga tiket pesawat ke Batam? | fallback | tiket_jam_buka | tiket_jam_buka | tiket_jam_buka | Frasa "harga tiket" persis ada pada pola `tiket_jam_buka`, sehingga keyword langsung memprediksi intent tersebut. Kata "pesawat" tidak dikenali sebagai penanda di luar domain. Karena keyword menang lebih dulu, fuzzy dan TF-IDF tidak dijalankan. |
| 8 | Apakah bisa snorkeling di sana? | aktivitas | fallback | rekomendasi_destinasi | rekomendasi_destinasi | `token_set_ratio` menilai kalimat mirip dengan pola "suka snorkeling" (skor 0,867) karena berbagi token "snorkeling". Padahal maksud pengguna adalah menanyakan aktivitas yang tersedia, bukan meminta rekomendasi destinasi. |

Contoh 1–4 menunjukkan nilai tambah fuzzy matching untuk salah ketik ringan.
Contoh 5–6 menunjukkan nilai tambah TF-IDF ketika pengguna memakai parafrasa yang
tidak persis sama dengan pola. Contoh 7 merupakan keterbatasan keyword matching
dalam mengenali batas domain: frasa umum seperti "harga tiket" dapat memicu
intent yang salah meskipun konteks kalimatnya di luar topik. Contoh 8 merupakan
keterbatasan fuzzy matching yang cenderung mempertahankan token yang sama dan
mengabaikan maksud kalimat secara utuh.

### 4.7.6 Kesimpulan Kontribusi Fuzzy dan TF-IDF

Berdasarkan hasil simulasi, kontribusi tiap tahap dapat disimpulkan sebagai
berikut.

1. **Keyword matching** menjadi fondasi yang kuat dengan akurasi 90,48%. Tahap
   ini sangat efektif untuk kalimat yang memuat pola atau sinonim yang sudah
   didaftarkan, tetapi rapuh terhadap salah ketik dan parafrasa.
2. **Fuzzy matching** meningkatkan akurasi sebesar 4,76 poin persentase menjadi
   95,24%. Peningkatan ini berasal dari empat kalimat yang mengandung salah ketik
   ringan (`destnasi`, `infoormasi`, `hotl`, `mangrov`). Dengan demikian, fuzzy
   terbukti relevan untuk data percakapan nyata yang sering tidak mengikuti
   ejaan baku.
3. **TF-IDF + cosine similarity** meningkatkan akurasi sebesar 2,38 poin
   persentase menjadi 97,62%. Peningkatan ini berasal dari dua kalimat parafrasa
   yang tidak tertangkap keyword maupun fuzzy, yaitu "tempat nginep" dan "musim
   ramai". TF-IDF berperan sebagai jaring pengaman berbasis kemiripan kosakata,
   bukan sebagai pengganti aturan.
4. **Sisa kesalahan** pada pipeline penuh hanya dua kalimat, yaitu satu false
   positive akibat frasa "harga tiket" pada pertanyaan di luar topik dan satu
   false positive akibat kemiripan token "snorkeling". Keduanya menunjukkan
   bahwa pipeline bertahap masih membutuhkan mekanisme skor keyakinan atau
   deteksi domain untuk mencegah tahap awal mengunci prediksi yang salah.

Secara keseluruhan, pipeline keyword + fuzzy + TF-IDF memberikan kinerja terbaik
pada data uji ini dengan akurasi 97,62%, macro F1 0,979, dan weighted F1 0,976.
Hasil ini mendukung penggunaan pendekatan rule-based yang diperkuat fuzzy matching
dan TF-IDF untuk chatbot informasi wisata bahari berbahasa Indonesia.

### 4.7.7 Keterbatasan Simulasi

Beberapa keterbatasan yang perlu dicatat adalah sebagai berikut.

1. Data uji berjumlah 84 kalimat dan disusun oleh penulis, sehingga belum
   mewakili seluruh variasi bahasa pengguna nyata.
2. Knowledge base destinasi bersifat statis; harga tiket, jam buka, dan tarif
   transportasi dapat berubah dan perlu diverifikasi ke sumber resmi.
3. Evaluasi mengukur akurasi pengenalan intent, belum mengukur kepuasan pengguna
   atau kualitas jawaban secara subjektif.
4. Pipeline bertahap belum memiliki mekanisme *override* ketika tahap keyword
   menghasilkan false positive; hal ini menjadi peluang pengembangan berikutnya,
   misalnya dengan skor keyakinan gabungan atau deteksi domain berbasis kosakata.
