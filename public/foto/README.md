# Folder foto destinasi

Status: **11 foto destinasi sudah terpasang** dan dipakai oleh kartu di bagian
Destinasi. Nama berkas mengikuti `id` destinasi:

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

## Mengganti atau menambah foto

1. Letakkan foto dengan nama sesuai `id` destinasi di folder ini.
2. Jalankan:

   ```bash
   python scripts/export_data.py
   ```

3. Script akan menulis field `foto` di `src/data/destinations.json`. Bila foto
   belum ada, kartu destinasi otomatis memakai pola SVG, bukan gambar rusak.

## Ketentuan foto

- Orientasi landscape, ideal 16:9, minimal 1200 × 675 px.
- Ukuran berkas ideal di bawah 300 KB.
- Objek utama di tengah karena kartu memakai `object-cover`.
- Gunakan foto milik sendiri atau foto berlisensi yang boleh dipakai.
- Jangan menautkan gambar langsung dari internet.
- **Kredit/sumber foto belum dicatat di repositori.** Lengkapi kredit di laporan
  atau video sebelum publikasi bila foto berasal dari pihak ketiga.
