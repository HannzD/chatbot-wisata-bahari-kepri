# Folder foto destinasi

Letakkan foto milik sendiri (atau foto berlisensi yang boleh dipakai) di folder
ini dengan nama sesuai `id` destinasi:

```
public/foto/pulau_penyengat.jpg
public/foto/pantai_trikora.jpg
public/foto/lagoi_bay.jpg
public/foto/bintan_mangrove.jpg
public/foto/jembatan_barelang.jpg
public/foto/pulau_ranoh.jpg
public/foto/pantai_melur.jpg
public/foto/pulau_abang.jpg
public/foto/pulau_benan.jpg
public/foto/white_sands_island.jpg
public/foto/treasure_bay_bintan.jpg
```

Format yang didukung: `.jpg`, `.jpeg`, `.png`, `.webp`, `.avif`.

Setelah menambah foto, jalankan:

```bash
python scripts/export_data.py
```

Script akan menulis field `foto` di `src/data/destinations.json`. Bila foto
belum ada, kartu destinasi otomatis memakai pola SVG, bukan gambar rusak.

Jangan menautkan gambar langsung dari internet. Pastikan hak pakai foto dan
cantumkan kredit di laporan/video bila diperlukan.
