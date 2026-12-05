## 4.7 Hasil Simulasi

### 4.7.1 Lingkungan dan Prosedur Pengujian

Pengujian dilakukan dengan menjalankan `evaluasi.py` pada 103 kalimat uji berlabel
yang tersimpan di `data/test_set.csv`. Data uji mencakup kalimat baku, kalimat
santai/slang, kalimat dengan salah ketik atau abreviasi tidak baku, serta
pertanyaan di luar topik (label `fallback`). Setiap intent memiliki 5–11 kalimat
uji; intent `fallback` memiliki 8 kalimat uji.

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

Hasil pengujian terhadap 103 kalimat uji ditunjukkan pada Tabel 6.

**Tabel 6. Perbandingan akurasi tiga konfigurasi pipeline**

| Konfigurasi | Tahapan yang aktif | Akurasi | Benar/Total | Selisih terhadap konfigurasi sebelumnya |
|---|---|---:|---:|---:|
| (a) | Keyword only | 85,44% | 88/103 | — |
| (b) | Keyword + fuzzy | 90,29% | 93/103 | +4,85 poin persentase |
| (c) | Keyword + fuzzy + TF-IDF | 92,23% | 95/103 | +1,94 poin persentase |

Tabel 6 menunjukkan bahwa penambahan tahap fuzzy dan TF-IDF meningkatkan akurasi
secara monoton. Konfigurasi (a) mencapai 85,44% karena pola kata kunci dirancang
cukup variatif untuk menangani kalimat baku maupun santai. Namun, konfigurasi ini
belum mampu mengenali kata yang salah ketik dan parafrasa yang tidak persis sama
dengan pola. Pada konfigurasi (b), fuzzy matching memulihkan lima kalimat yang
sebelumnya jatuh ke `fallback`, sehingga akurasi naik menjadi 90,29%. Pada
konfigurasi (c), TF-IDF memulihkan dua kalimat parafrasa yang tidak tertangkap
oleh keyword maupun fuzzy, sehingga akurasi menjadi 92,23%.

Peningkatan sebesar 4,85 poin persentase pada konfigurasi (b) menunjukkan bahwa
fuzzy matching berperan penting untuk toleransi salah ketik. Peningkatan 1,94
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
| 2 | daftar_destinasi | 0,857 | 1,000 | 0,923 | 6 |
| 3 | rekomendasi_destinasi | 0,667 | 0,600 | 0,632 | 10 |
| 4 | info_destinasi | 1,000 | 1,000 | 1,000 | 11 |
| 5 | lokasi | 0,800 | 1,000 | 0,889 | 8 |
| 6 | transportasi | 1,000 | 1,000 | 1,000 | 8 |
| 7 | tiket_jam_buka | 0,889 | 1,000 | 0,941 | 8 |
| 8 | aktivitas | 1,000 | 0,700 | 0,824 | 10 |
| 9 | waktu_terbaik | 1,000 | 1,000 | 1,000 | 6 |
| 10 | kuliner | 1,000 | 1,000 | 1,000 | 5 |
| 11 | penginapan | 0,875 | 1,000 | 0,933 | 7 |
| 12 | edukasi_mangrove | 1,000 | 1,000 | 1,000 | 5 |
| 13 | terima_kasih_pamit | 1,000 | 1,000 | 1,000 | 5 |
| 14 | fallback | 1,000 | 0,875 | 0,933 | 8 |
| | **Macro average** | **0,935** | **0,941** | **0,934** | **103** |
| | **Weighted average** | **0,927** | **0,922** | **0,920** | **103** |

Dari Tabel 7 terlihat bahwa tujuh intent memiliki precision dan recall sempurna.
Kelemahan utama berada pada `rekomendasi_destinasi` dengan precision 0,667 dan
recall 0,600. Empat dari sepuluh kalimat rekomendasi tidak dikenali sebagai
rekomendasi: dua diprediksi sebagai `lokasi`, satu sebagai `daftar_destinasi`,
dan satu sebagai `penginapan`. Sebaliknya, tiga kalimat `aktivitas` yang
menyebut "snorkeling" diprediksi sebagai `rekomendasi_destinasi`, sehingga
precision intent tersebut turun. Pola serupa terlihat pada `aktivitas` yang
hanya memiliki recall 0,700.

Nilai precision `lokasi`, `daftar_destinasi`, `tiket_jam_buka`, dan `penginapan`
sedikit di bawah 1,000 karena masing-masing menerima satu prediksi keliru.
Sementara itu, recall `fallback` sebesar 0,875 berarti satu pertanyaan di luar
topik tetap diprediksi sebagai intent domain. Dengan demikian, sisa kesalahan
pada pipeline penuh terkonsentrasi pada batas antara `rekomendasi_destinasi`,
`aktivitas`, dan `lokasi`, bukan tersebar merata di semua intent.

Untuk melihat kontribusi tiap tahap secara lebih rinci, Tabel 8 membandingkan
F1-score per intent antar tiga konfigurasi.

**Tabel 8. Perbandingan F1-score per intent pada tiga konfigurasi**

| Intent | F1 (a) Keyword | F1 (b) + Fuzzy | F1 (c) + TF-IDF |
|---|---:|---:|---:|
| sapaan | 1,000 | 1,000 | 1,000 |
| daftar_destinasi | 0,909 | 1,000 | 0,923 |
| rekomendasi_destinasi | 0,706 | 0,632 | 0,632 |
| info_destinasi | 0,952 | 1,000 | 1,000 |
| lokasi | 0,889 | 0,889 | 0,889 |
| transportasi | 0,933 | 1,000 | 1,000 |
| tiket_jam_buka | 0,941 | 0,941 | 0,941 |
| aktivitas | 0,824 | 0,824 | 0,824 |
| waktu_terbaik | 0,909 | 0,909 | 1,000 |
| kuliner | 1,000 | 1,000 | 1,000 |
| penginapan | 0,833 | 0,857 | 0,933 |
| edukasi_mangrove | 0,889 | 1,000 | 1,000 |
| terima_kasih_pamit | 1,000 | 1,000 | 1,000 |
| fallback | 0,538 | 0,778 | 0,933 |
| **Macro F1** | **0,880** | **0,916** | **0,934** |

Tabel 8 memperlihatkan bahwa fuzzy meningkatkan F1 pada `daftar_destinasi`,
`info_destinasi`, `transportasi`, `penginapan`, `edukasi_mangrove`, dan
`fallback`. TF-IDF melengkapi peningkatan pada `waktu_terbaik`, `penginapan`, dan
`fallback`. Sebaliknya, F1 `rekomendasi_destinasi` menurun dari 0,706 pada
konfigurasi (a) menjadi 0,632 pada konfigurasi (b) dan (c). Penurunan ini terjadi
karena fuzzy mulai memetakan kalimat aktivitas yang menyebut "snorkeling" ke
`rekomendasi_destinasi`, sehingga recall rekomendasi tidak bertambah tetapi
precision-nya turun. Pola ini menunjukkan adanya trade-off antara menoleransi
variasi kata dan menjaga batas antar-intent yang berbagi kosakata.

### 4.7.4 Ringkasan Confusion Matrix

Confusion matrix lengkap untuk ketiga konfigurasi tersimpan sebagai
`confusion_matrix_keyword.png`, `confusion_matrix_fuzzy.png`, dan
`confusion_matrix_full.png`. Ringkasan pasangan kesalahan yang muncul ditunjukkan
pada Tabel 9.

**Tabel 9. Ringkasan pasangan kesalahan klasifikasi**

| Konfigurasi | Label sebenarnya → Prediksi | Jumlah | Keterangan |
|---|---|---:|---|
| (a) Keyword | aktivitas → fallback | 2 | Pertanyaan aktivitas memakai kata di luar pola |
| (a) Keyword | rekomendasi_destinasi → fallback | 2 | Parafrasa rekomendasi tidak persis sama dengan pola |
| (a) Keyword | penginapan → fallback | 2 | Kata "nginep"/"hotl" tidak persis sama dengan pola |
| (a) Keyword | rekomendasi_destinasi → lokasi | 2 | Frasa "di mana" mendominasi sinyal lokasi |
| (a) Keyword | aktivitas → rekomendasi_destinasi | 1 | Kata "snorkeling" juga muncul pada pola rekomendasi |
| (a) Keyword | daftar_destinasi → fallback | 1 | Salah ketik "destnasi" |
| (a) Keyword | edukasi_mangrove → fallback | 1 | Salah ketik "mangrov" |
| (a) Keyword | info_destinasi → fallback | 1 | Salah ketik "infoormasi" |
| (a) Keyword | fallback → tiket_jam_buka | 1 | Frasa "harga tiket" pada pertanyaan tiket pesawat |
| (a) Keyword | transportasi → fallback | 1 | Frasa akses tidak cocok dengan pola transportasi |
| (b) Keyword + Fuzzy | aktivitas → rekomendasi_destinasi | 3 | Kemiripan token "snorkeling" |
| (b) Keyword + Fuzzy | rekomendasi_destinasi → lokasi | 2 | Frasa "di mana" mendominasi sinyal lokasi |
| (b) Keyword + Fuzzy | fallback → tiket_jam_buka | 1 | Frasa "harga tiket" pada pertanyaan tiket pesawat |
| (b) Keyword + Fuzzy | penginapan → fallback | 1 | Parafrasa "tempat nginep" belum tertangkap fuzzy |
| (b) Keyword + Fuzzy | rekomendasi_destinasi → fallback | 1 | Pertanyaan waterpark tidak memiliki pola yang cocok |
| (b) Keyword + Fuzzy | rekomendasi_destinasi → penginapan | 1 | Typo "Benann" mirip dengan token penginapan |
| (b) Keyword + Fuzzy | waktu_terbaik → fallback | 1 | Parafrasa "musim ramai" belum tertangkap fuzzy |
| (c) Full | aktivitas → rekomendasi_destinasi | 3 | Kemiripan token "snorkeling" |
| (c) Full | rekomendasi_destinasi → lokasi | 2 | Frasa "di mana" mendominasi sinyal lokasi |
| (c) Full | fallback → tiket_jam_buka | 1 | Frasa "harga tiket" pada pertanyaan tiket pesawat |
| (c) Full | rekomendasi_destinasi → daftar_destinasi | 1 | TF-IDF menangkap kosakata daftar, bukan maksud rekomendasi |
| (c) Full | rekomendasi_destinasi → penginapan | 1 | Typo "Benann" mirip dengan token penginapan |

Pada konfigurasi (a), `fallback` menjadi penampung utama kesalahan, yaitu tujuh
dari 15 kesalahan. Pada konfigurasi (b), jumlah kesalahan turun menjadi 10,
dengan `aktivitas → rekomendasi_destinasi` sebagai pasangan terbanyak. Pada
konfigurasi (c), tersisa 8 kesalahan dan tiga pasangan menyumbang enam dari
delapan kesalahan tersebut.

Dua temuan penting dari confusion matrix adalah sebagai berikut. Pertama,
pasangan `fallback → tiket_jam_buka` konsisten muncul di ketiga konfigurasi.
Penyebabnya adalah kata kunci "harga tiket" pada pertanyaan di luar topik
("Berapa harga tiket pesawat ke Batam?"). Karena tahap keyword dijalankan paling
awal dan langsung menghasilkan prediksi, kesalahan ini tidak dapat dikoreksi oleh
fuzzy maupun TF-IDF. Kedua, pasangan `aktivitas → rekomendasi_destinasi` muncul
pada ketiga konfigurasi karena kalimat seperti "Apakah bisa snorkeling di sana?"
berbagi token "snorkeling" dengan pola rekomendasi. Kedua temuan ini menunjukkan
bahwa pipeline bertahap perlu mekanisme *override* atau skor keyakinan tambahan
agar tahap berikutnya dapat mengoreksi false positive dari tahap sebelumnya.

### 4.7.5 Contoh Kesalahan Klasifikasi dan Analisis Penyebab

Tabel 10 menyajikan delapan kesalahan klasifikasi pada pipeline penuh beserta
prediksi tiap konfigurasi dan penyebabnya. Notasi (a), (b), dan (c) menunjukkan
prediksi pada masing-masing konfigurasi.

**Tabel 10. Contoh kesalahan klasifikasi dan analisis penyebab**

| No | Kalimat uji | Label benar | Prediksi (a) | Prediksi (b) | Prediksi (c) | Analisis penyebab |
|---:|---|---|---|---|---|---|
| 1 | Berapa harga tiket pesawat ke Batam? | fallback | tiket_jam_buka | tiket_jam_buka | tiket_jam_buka | Frasa "harga tiket" persis ada pada pola `tiket_jam_buka`, sehingga keyword langsung memprediksi intent tersebut. Kata "pesawat" tidak dikenali sebagai penanda di luar domain. |
| 2 | Apakah bisa snorkeling di sana? | aktivitas | fallback | rekomendasi_destinasi | rekomendasi_destinasi | `token_set_ratio` menilai kalimat mirip dengan pola "suka snorkeling" (skor 0,867) karena berbagi token "snorkeling". Maksud pengguna adalah menanyakan aktivitas, bukan meminta rekomendasi. |
| 3 | Pulau Abang cocok buat snorkeling gak | aktivitas | rekomendasi_destinasi | rekomendasi_destinasi | rekomendasi_destinasi | Keyword sudah memetakan "cocok" dan "snorkeling" ke pola rekomendasi (skor 0,200). Tidak ada sinyal yang cukup kuat untuk membedakan pertanyaan kelayakan aktivitas dari permintaan rekomendasi. |
| 4 | Pulau mana yang bagus buat lihat ikan nemo | rekomendasi_destinasi | lokasi | lokasi | lokasi | Frasa "pulau mana" cocok dengan pola lokasi (skor 0,143), sedangkan kata "nemo" tidak ada di pola rekomendasi. Keyword menang lebih dulu sehingga fuzzy dan TF-IDF tidak dijalankan. |
| 5 | Bisa snorkeling di White Sands Island | aktivitas | fallback | rekomendasi_destinasi | rekomendasi_destinasi | Fuzzy token-level mencocokkan "snorkeling" dengan pola rekomendasi (skor 0,800). Kata "bisa" tidak cukup membedakan pertanyaan aktivitas dari rekomendasi. |
| 6 | Pulau eksklusif buat honeymoon di mana | rekomendasi_destinasi | lokasi | lokasi | lokasi | Kata "di mana" memicu pola lokasi (skor 0,200), sementara "honeymoon" dan "eksklusif" tidak terdaftar sebagai minat pada pola rekomendasi. |
| 7 | Ada waterpark di Bintan gak | rekomendasi_destinasi | fallback | fallback | daftar_destinasi | Tidak ada pola rekomendasi yang memuat "waterpark". TF-IDF menemukan kemiripan dengan `daftar_destinasi` (skor 0,522) karena kosakata "Bintan", tetapi prediksi tetap salah. |
| 8 | Pulau Benann recommended gak | rekomendasi_destinasi | fallback | penginapan | penginapan | Typo "Benann" mirip dengan token pada pola penginapan (skor 0,815). Nama destinasi yang dimaksud adalah Pulau Benan, tetapi kesamaan permukaan mengarahkan fuzzy ke intent yang salah. |

Contoh 1 merupakan keterbatasan keyword matching dalam mengenali batas domain:
frasa umum seperti "harga tiket" dapat memicu intent yang salah meskipun konteks
kalimatnya di luar topik. Contoh 2, 3, dan 5 menunjukkan ambiguitas kata
"snorkeling" yang dipakai baik untuk menanyakan aktivitas maupun meminta
rekomendasi. Contoh 4 dan 6 memperlihatkan bahwa frasa tanya "di mana" dan "pulau
mana" dapat mendominasi sinyal rekomendasi. Contoh 7 menunjukkan keterbatasan
cakupan pola, sedangkan contoh 8 menunjukkan bahwa toleransi typo dapat
mengarahkan prediksi ke intent yang salah ketika nama destinasi mirip dengan
kosakata intent lain.

### 4.7.6 Kesimpulan Kontribusi Fuzzy dan TF-IDF

Berdasarkan hasil simulasi, kontribusi tiap tahap dapat disimpulkan sebagai
berikut.

1. **Keyword matching** menjadi fondasi dengan akurasi 85,44%. Tahap ini sangat
   efektif untuk kalimat yang memuat pola atau sinonim yang sudah didaftarkan,
   tetapi rapuh terhadap salah ketik dan parafrasa.
2. **Fuzzy matching** meningkatkan akurasi sebesar 4,85 poin persentase menjadi
   90,29%. Peningkatan ini berasal dari lima kalimat yang mengandung salah ketik
   ringan atau variasi kata (`destnasi`, `infoormasi`, `hotl`, `mangrov`, dan
   frasa akses ke Pulau Benan). Dengan demikian, fuzzy terbukti relevan untuk
   data percakapan nyata yang sering tidak mengikuti ejaan baku.
3. **TF-IDF + cosine similarity** meningkatkan akurasi sebesar 1,94 poin
   persentase menjadi 92,23%. Peningkatan ini berasal dari dua kalimat parafrasa
   yang tidak tertangkap keyword maupun fuzzy, yaitu "tempat nginep" dan "musim
   ramai". TF-IDF berperan sebagai jaring pengaman berbasis kemiripan kosakata,
   bukan sebagai pengganti aturan.
4. **Sisa kesalahan** pada pipeline penuh berjumlah delapan kalimat. Tiga
   di antaranya adalah aktivitas yang diprediksi sebagai rekomendasi karena kata
   "snorkeling", dua rekomendasi yang diprediksi sebagai lokasi karena frasa
   "di mana", satu pertanyaan luar topik yang mengandung "harga tiket", satu
   rekomendasi waterpark yang diprediksi sebagai daftar destinasi, dan satu typo
   nama pulau yang diprediksi sebagai penginapan. Kesalahan ini menunjukkan bahwa
   pipeline bertahap masih membutuhkan mekanisme skor keyakinan, aturan prioritas
   konteks, atau deteksi domain untuk mencegah tahap awal mengunci prediksi yang
   salah.

Secara keseluruhan, pipeline keyword + fuzzy + TF-IDF memberikan kinerja terbaik
pada data uji ini dengan akurasi 92,23%, macro F1 0,934, dan weighted F1 0,920.
Hasil ini mendukung penggunaan pendekatan rule-based yang diperkuat fuzzy matching
dan TF-IDF untuk chatbot informasi wisata bahari berbahasa Indonesia.

### 4.7.7 Keterbatasan Simulasi

Beberapa keterbatasan yang perlu dicatat adalah sebagai berikut.

1. Data uji berjumlah 103 kalimat dan disusun oleh penulis, sehingga belum
   mewakili seluruh variasi bahasa pengguna nyata.
2. Knowledge base destinasi bersifat statis; harga tiket, jam buka, dan tarif
   transportasi dapat berubah dan perlu diverifikasi ke sumber resmi.
3. Evaluasi mengukur akurasi pengenalan intent, belum mengukur kepuasan pengguna
   atau kualitas jawaban secara subjektif.
4. Pipeline bertahap belum memiliki mekanisme *override* ketika tahap keyword
   menghasilkan false positive; hal ini menjadi peluang pengembangan berikutnya,
   misalnya dengan skor keyakinan gabungan atau deteksi domain berbasis kosakata.
5. Distribusi kelas tidak sepenuhnya seimbang (5–11 kalimat per intent), sehingga
   nilai precision dan recall per intent perlu dibaca bersama support-nya.
