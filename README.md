# CabaiPintar 🌶️

Aplikasi web pendamping budidaya cabai untuk pengguna rumahan maupun pekebun kecil. Semua fitur berjalan di browser dan data tersimpan otomatis di perangkat pengguna (localStorage), jadi tidak perlu akun, database, atau server backend.

## Fitur

- **Beranda** — rekomendasi perawatan sesuai fase tanaman, potensi panen, tugas hari ini, dan progres tanaman.
- **Kebun Saya** — tambah, edit, dan hapus bedeng/polybag. Umur, fase (Persemaian, Vegetatif, Generatif, Panen), dan estimasi panen dihitung otomatis dari tanggal tanam.
- **Jadwal Perawatan** — kelola jadwal penyiraman, pemupukan, pemeriksaan hama, dan perawatan lain. Tugas bisa dicentang dan difilter.
- **Panduan & Deteksi** — panduan perawatan, tahapan budidaya, dan alat bantu deteksi dini masalah daun dari foto.
- **Hitung Keuntungan** — simulasi produksi, omzet, biaya, laba bersih, margin, R/C ratio, BEP harga, dan BEP produksi.
- **Catatan Panen** — catat berat, harga, grade, dan pemasukan dari setiap panen.
- **Rencana Usaha** — pilih target pasar, ikuti checklist kesiapan, dan lihat proyeksi usaha.

### Tentang Deteksi Daun

Deteksi masalah daun adalah **skrining awal berbasis analisis warna foto di browser**, bukan model AI/machine learning dan bukan diagnosis laboratorium. Alat ini memperkirakan kemungkinan bercak daun, daun menguning, daun sehat, atau foto yang belum jelas, lalu memberi saran penanganan umum. Hasil tetap perlu dikonfirmasi ke penyuluh pertanian.

## Teknologi

- React 19 + TypeScript
- Vite 6
- CSS murni (tanpa framework UI)
- Lucide Icons
- Font Plus Jakarta Sans (dimuat lokal lewat `@fontsource-variable/plus-jakarta-sans`)

## Menjalankan di Lokal

Butuh Node.js 20 atau lebih baru.

```bash
npm install
npm run dev
```

Buka `http://localhost:3001`.

Build produksi:

```bash
npm run build
npm run preview
```

Hasil build ada di folder `dist/`.

## Deploy ke Vercel lewat GitHub

1. Buat repository baru di GitHub, lalu unggah isi proyek ini (tanpa folder `node_modules` dan `dist`; keduanya sudah ada di `.gitignore`).
2. Buka [vercel.com/new](https://vercel.com/new) dan pilih **Import Git Repository**.
3. Pilih repository CabaiPintar.
4. Vercel biasanya akan mendeteksi **Vite** secara otomatis. Jika perlu, isi:
   - Framework Preset: `Vite`
   - Build Command: `npm run build`
   - Output Directory: `dist`
   - Install Command: `npm install`
5. Klik **Deploy**. Tidak ada environment variable yang dibutuhkan.

Setelah deploy, setiap push ke branch utama akan membuat deployment baru otomatis.

## Struktur Proyek

```
public/
  favicon.svg
  images/            # foto lokal (lihat Kredit Gambar)
src/
  App.tsx            # state aplikasi, navigasi, penyimpanan localStorage
  data.ts            # data awal dan konten panduan
  types.ts           # tipe TypeScript
  styles.css         # token desain, layout, komponen umum
  pages.css          # gaya tiap halaman dan media query
  lib/
    garden.ts        # fase tanaman, tanggal, format, kalkulasi keuangan
    detect.ts        # analisis warna foto daun (skrining awal)
  components/        # Logo, Modal, PageHead
  pages/             # Home, Garden, Schedule, Guide, Profit, Harvest, Plan
```

## Kredit Gambar

Semua gambar disimpan lokal di `public/images/`.

| File | Sumber | Kreator | Lisensi |
| --- | --- | --- | --- |
| `hero-alt.jpg` | [Pexels](https://www.pexels.com/photo/a-person-picking-red-chili-on-plant-8289875/) | Oleg Prachuk | Pexels License |
| `harvest.jpg` | [Pexels](https://www.pexels.com/photo/abundant-fresh-red-chili-peppers-harvest-35129825/) | Shree Clips | Pexels License |
| `crate.jpg` | [Pexels](https://www.pexels.com/photo/chili-plants-in-crates-5781232/) | Anna Khomutova | Pexels License |
| `seedlings.jpg` | [Pexels](https://www.pexels.com/photo/saplings-in-plastic-bags-of-dirt-15956182/) | Juairia Islam Shefa | Pexels License |
| `leaf-spot.jpg` | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Bacterial_leaf_spot_symptoms.jpg) | Netty4299 | CC0 |
| `leaf-curl.jpg` | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Yellow_curl_leaf_disease_Pj_IMG_3162.jpg) | Kembangraps | CC0 |

Lisensi Pexels: https://www.pexels.com/license/
