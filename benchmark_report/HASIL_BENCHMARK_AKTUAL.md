# Hasil Benchmark Aktual Aplikasi Web SIGMA

Dokumen ini berisi seluruh data pengukuran empiris aktual aplikasi web **SIGMA** yang dijalankan secara lokal dalam **mode produksi** (`npm run build && npm run preview`), siap ditempel ke placeholder `[TEMPEL ...]` pada `Laporan_SIGMA_AKA_revisi.docx`.

- **Waktu Pengambilan Data:** `2026-12-23T12:47:38.046Z` (UTC)
- **File CSV Utama:** `benchmark_report/sigma-benchmark-aka.csv` (30 baris data + 1 header)
- **File CSV Kontrol:** `benchmark_report/sigma-benchmark-kontrol.csv` (3 baris data + 1 header)
- **Status Konsistensi:** Seluruh 33 baris pengukuran memiliki `Konsisten = Ya` dan 0 galat konsol/halaman.

---

### 1. Tabel Spesifikasi Lingkungan Uji (Bab 3a)

| Komponen | Spesifikasi Perangkat Uji |
| :--- | :--- |
| Sistem Operasi | Microsoft Windows 11 Home Single Language 26H2 (Build 10.0.26300, 64-bit) |
| Prosesor (CPU) | AMD Ryzen 3 3250U with Radeon Graphics (2 Core, 4 Thread, Base/Max Clock 2,60 GHz / 2600 MHz) |
| Memori (RAM) | 12 GB DDR4 terpasang (8 GB + 4 GB; 9,94 GB *usable*), kecepatan berjalan 2400 MT/s (Configured Clock 2400 MHz) |
| Peramban (Browser) & Engine JS | Google Chrome 159 (Engine V8) — `Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/159.0.0.0 Safari/537.36` |
| Mode Eksekusi Aplikasi | Lokal (`npm run build && npm run preview`, URL `http://localhost:4173/`, viewport `1440×900`) |
| Kondisi Sistem Saat Pengujian | Eksekusi otomatis melalui Playwright (`playwright-core` / Headless Chrome), mode daya *Balanced*, tanpa tab berat lain |

---

### 2. Tabel 5.1 — Hasil Benchmark Best Case (`[100, 100, ..., 100]`; `pureGcd = true`; `earlyExit = false`)

| N | Iteratif Mean (ms) | Rekursif Mean (ms) | Iteratif Median (ms) | Rekursif Median (ms) | Speedup (×) | Ops Modulo (I / R) | Max Depth (I / R) | FPB |
| ---: | ---: | ---: | ---: | ---: | :--- | :---: | :---: | ---: |
| 1 | 0.000040 | 0.000117 | 0.000024 | 0.000110 | 2.94× (Iteratif) | 0 / 0 | 1 / 1 | 100 |
| 10 | 0.000151 | 0.000762 | 0.000122 | 0.000439 | 5.03× (Iteratif) | 9 / 9 | 1 / 6 | 100 |
| 20 | 0.000179 | 0.000871 | 0.000159 | 0.000818 | 4.86× (Iteratif) | 19 / 19 | 1 / 7 | 100 |
| 50 | 0.000407 | 0.003151 | 0.000342 | 0.002979 | 7.74× (Iteratif) | 49 / 49 | 1 / 8 | 100 |
| 100 | 0.000911 | 0.005762 | 0.000781 | 0.005957 | 6.32× (Iteratif) | 99 / 99 | 1 / 9 | 100 |
| 500 | 0.005547 | 0.034870 | 0.003516 | 0.026563 | 6.29× (Iteratif) | 499 / 499 | 1 / 11 | 100 |
| 1.000 | 0.007604 | 0.049479 | 0.006250 | 0.046875 | 6.51× (Iteratif) | 999 / 999 | 1 / 12 | 100 |
| 2.500 | 0.019948 | 0.141458 | 0.014062 | 0.125000 | 7.09× (Iteratif) | 2.499 / 2.499 | 1 / 14 | 100 |
| 5.000 | 0.046250 | 0.265000 | 0.032812 | 0.235937 | 5.73× (Iteratif) | 4.999 / 4.999 | 1 / 15 | 100 |
| 10.000 | 0.062813 | 0.449687 | 0.057812 | 0.435937 | 7.16× (Iteratif) | 9.999 / 9.999 | 1 / 16 | 100 |

---

### 3. Tabel 5.2 — Hasil Benchmark Average Case (Purwokerto; `seed = 20262027`; `pureGcd = true`; `earlyExit = false`)

| N | Iteratif Mean (ms) | Rekursif Mean (ms) | Iteratif Median (ms) | Rekursif Median (ms) | Speedup (×) | Ops Modulo (I / R) | Max Depth (I / R) | FPB |
| ---: | ---: | ---: | ---: | ---: | :--- | :---: | :---: | ---: |
| 1 | 0.000024 | 0.000020 | 0.000024 | 0.000024 | 1.16× (Rekursif) | 0 / 0 | 1 / 1 | 38 |
| 10 | 0.000111 | 0.000541 | 0.000110 | 0.000574 | 4.89× (Iteratif) | 20 / 24 | 1 / 9 | 1 |
| 20 | 0.000220 | 0.001520 | 0.000183 | 0.001367 | 6.92× (Iteratif) | 40 / 52 | 1 / 11 | 1 |
| 50 | 0.000526 | 0.004294 | 0.000439 | 0.004150 | 8.17× (Iteratif) | 100 / 143 | 1 / 15 | 1 |
| 100 | 0.001048 | 0.008288 | 0.000879 | 0.008496 | 7.91× (Iteratif) | 200 / 283 | 1 / 16 | 1 |
| 500 | 0.004492 | 0.038659 | 0.003516 | 0.037500 | 8.61× (Iteratif) | 1.000 / 1.438 | 1 / 19 | 1 |
| 1.000 | 0.009115 | 0.089323 | 0.007813 | 0.089063 | 9.80× (Iteratif) | 2.000 / 2.848 | 1 / 20 | 1 |
| 2.500 | 0.023698 | 0.217865 | 0.021094 | 0.207813 | 9.19× (Iteratif) | 5.000 / 7.043 | 1 / 22 | 1 |
| 5.000 | 0.039844 | 0.392292 | 0.036719 | 0.371094 | 9.85× (Iteratif) | 10.000 / 14.041 | 1 / 23 | 1 |
| 10.000 | 0.107083 | 0.902917 | 0.078125 | 0.812500 | 8.43× (Iteratif) | 20.000 / 27.976 | 1 / 24 | 1 |

---

### 4. Tabel 5.3 — Hasil Benchmark Worst Case (Fibonacci `[987, 610, ...]`; `pureGcd = true`; `earlyExit = false`)

| N | Iteratif Mean (ms) | Rekursif Mean (ms) | Iteratif Median (ms) | Rekursif Median (ms) | Speedup (×) | Ops Modulo (I / R) | Max Depth (I / R) | FPB |
| ---: | ---: | ---: | ---: | ---: | :--- | :---: | :---: | ---: |
| 1 | 0.000023 | 0.000017 | 0.000012 | 0.000012 | 1.33× (Rekursif) | 0 / 0 | 1 / 1 | 987 |
| 10 | 0.000167 | 0.001038 | 0.000159 | 0.001025 | 6.22× (Iteratif) | 30 / 65 | 1 / 20 | 1 |
| 20 | 0.000254 | 0.002536 | 0.000220 | 0.002185 | 9.99× (Iteratif) | 50 / 131 | 1 / 21 | 1 |
| 50 | 0.000542 | 0.006790 | 0.000537 | 0.006274 | 12.53× (Iteratif) | 110 / 306 | 1 / 22 | 1 |
| 100 | 0.001094 | 0.015436 | 0.001074 | 0.014355 | 14.11× (Iteratif) | 210 / 613 | 1 / 23 | 1 |
| 500 | 0.005781 | 0.097266 | 0.004297 | 0.092969 | 16.82× (Iteratif) | 1.010 / 3.805 | 1 / 25 | 1 |
| 1.000 | 0.011250 | 0.152552 | 0.007813 | 0.150781 | 13.56× (Iteratif) | 2.010 / 7.611 | 1 / 26 | 1 |
| 2.500 | 0.023281 | 0.366198 | 0.021094 | 0.358594 | 15.73× (Iteratif) | 5.010 / 16.775 | 1 / 28 | 1 |
| 5.000 | 0.042187 | 0.638646 | 0.039063 | 0.617188 | 15.14× (Iteratif) | 10.010 / 33.551 | 1 / 29 | 1 |
| 10.000 | 0.107292 | 1.293750 | 0.075000 | 1.165625 | 12.06× (Iteratif) | 20.010 / 67.103 | 1 / 30 | 1 |

---

### 5. Tabel 5.4 — Skenario Ekstrem dan Kontrol Opsi Lanjutan (`N = 10.000`, Worst Case)

| Konfigurasi Uji | Iteratif Mean (ms) | Rekursif Mean (ms) | Speedup (×) | Ops Modulo (I / R) | Panggilan Rekursif | Konsisten |
| :--- | ---: | ---: | :--- | :---: | ---: | :---: |
| Konfigurasi 1: Pure GCD = Aktif (`true`), Early Exit = Nonaktif (`false`) | 0.077917 | 1.252500 | 16.07× (Iteratif) | 20.010 / 67.103 | 97.101 | Ya |
| Konfigurasi 2: Pure GCD = Nonaktif (`false`), Early Exit = Nonaktif (`false`) | 0.186667 | 1.741250 | 9.33× (Iteratif) | 20.010 / 67.103 | 97.101 | Ya |
| Konfigurasi 3: Pure GCD = Aktif (`true`), Early Exit = Aktif (`true`) | 0.000208 | 0.002760 | 13.25× (Iteratif) | 14 / 14 | 31 | Ya |

> **Catatan Transparansi Pengukuran:** Pada `Konfigurasi 3` (`earlyExit = true`), waktu eksekusi tunggal sangat kecil sehingga `Iteratif Median (ms)` di CSV tercatat `0.000000` akibat batas resolusi timer browser meski dengan `batchSize = 128`. Nilai **Mean** tetap terukur sebesar `0.000208 ms` (Iteratif) dan `0.002760 ms` (Rekursif).

---

### 6. Pemetaan File Gambar (Gambar 5.1, 5.2, 5.3)

| Nama File (`benchmark_report/`) | Dimensi (px) | Ukuran (KB) | Target Laporan | Keterangan |
| :--- | :---: | ---: | :--- | :--- |
| `gambar_5_1_semua_waktu_linear.png` | 846 × 929 | 57.5 | Gambar 5.1 | Grafik perbandingan Waktu Eksekusi (Semua Skenario: Best, Average, Worst — Skala X Linear) |
| `gambar_5_1_semua_waktu_log.png` | 846 × 929 | 51.5 | Gambar 5.1 | Grafik perbandingan Waktu Eksekusi (Semua Skenario: Best, Average, Worst — Skala X Logaritmik) |
| `gambar_5_1_ivr_worst_linear.png` | 846 × 929 | 41.6 | Gambar 5.1 | Grafik perbandingan Iteratif vs Rekursif (Worst Case — Waktu Eksekusi, Skala X Linear) |
| `gambar_5_1_ivr_worst_log.png` | 846 × 929 | 41.5 | Gambar 5.1 | Grafik perbandingan Iteratif vs Rekursif (Worst Case — Waktu Eksekusi, Skala X Logaritmik) |
| `grafik_running_time_sigma.png` | 4500 × 1350 (300 DPI) | 472.1 | Gambar 5.1 (Pelengkap 300 DPI) | Grafik 3 subplot berdampingan (Best, Average, Worst Case; `#533afd` Iteratif vs `#ea2261` Rekursif; 300 DPI) |
| `gambar_5_2_modulo_linear.png` | 846 × 929 | 57.6 | Gambar 5.2 | Grafik Operasi Modulo (%) Semua Skenario (Skala X Linear) |
| `gambar_5_2_modulo_log.png` | 846 × 929 | 51.8 | Gambar 5.2 | Grafik Operasi Modulo (%) Semua Skenario (Skala X Logaritmik) |
| `gambar_5_3a_dashboard_utama.png` | 1440 × 900 | 134.9 | Gambar 5.3a | Antarmuka utama dashboard SIGMA (TopNav, 4 KPI, Panel Kontrol, dan Grafik Semua Skenario Log) |
| `gambar_5_3b_riwayat_pengujian.png` | 1216 × 506 | 96.8 | Gambar 5.3b | Section Riwayat Pengujian (filter skenario, tombol Export CSV & Hapus, dan tabel data hasil uji) |
| `gambar_5_3c_peta_purwokerto.png` | 1216 × 630 | 658.2 | Gambar 5.3c | Peta Studi Kasus Ruas Jalan Purwokerto (OSRM Live Route, 18/18 tile OSM termuat) |

> **Catatan Tahap 5 (Grafik 300 DPI):** Pada perangkat uji ini tidak terpasang interpreter Python/`pandas`/`matplotlib`. Oleh karena itu, skrip Python siap pakai disediakan di `benchmark_report/generate_grafik_300dpi.py`, sedangkan file gambar `benchmark_report/grafik_running_time_sigma.png` dirender langsung dari data CSV aktual menggunakan SVG presisi tinggi di Headless Chrome pada resolusi `4500 × 1350 px` (15 × 4,5 inci, metadata PNG `pHYs = 300 DPI`).

---

### 7. Paragraf Siap Tempel untuk Bab 4a dan Pembaruan Bab 5a

#### Paragraf Pengisi Placeholder `[TEMPEL DATA BENCHMARK AKTUAL]` (Bab 4a)

Berdasarkan hasil pengujian empiris terhadap build produksi aplikasi web SIGMA (`N = 1` hingga `N = 10.000`, rata-rata 15 sampel dengan *JIT warmup* dan *adaptive batching*, serta opsi `pureGcd = true` dan `earlyExit = false`), pendekatan **Iteratif (*Sequential Fold*)** secara konsisten lebih cepat dibandingkan pendekatan **Rekursif (*Divide & Conquer*)** pada ukuran masukan menengah hingga besar. Pada ukuran input maksimum `N = 10.000`, waktu eksekusi rata-rata (*mean*) tercatat sebagai berikut:

- **Best Case (`[100, 100, ..., 100]`, FPB = 100):** Iteratif membutuhkan **0.062813 ms** sedangkan Rekursif membutuhkan **0.449687 ms** (*speedup* **7.16×** lebih cepat Iteratif), meskipun keduanya mengeksekusi jumlah operasi modulo yang identik (**9.999 / 9.999**). Selisih ini terutama berasal dari *overhead* **39.997** pemanggilan fungsi rekursif dan kedalaman *call stack* maksimum **16 frame** pada metode *Divide & Conquer*, berbanding **1 frame** pada Iteratif.
- **Average Case (Simulasi Purwokerto, `seed = 20262027`, FPB = 1):** Iteratif membutuhkan **0.107083 ms** sedangkan Rekursif membutuhkan **0.902917 ms** (*speedup* **8.43×** lebih cepat Iteratif). Iteratif mengeksekusi **20.000** operasi modulo (*max depth* **1 frame**), sedangkan Rekursif mengeksekusi **27.976** operasi modulo dengan **57.974** pemanggilan fungsi (*max depth* **24 frame**).
- **Worst Case (Pasangan Fibonacci `[987, 610, ...]`, FPB = 1):** Iteratif membutuhkan **0.107292 ms** sedangkan Rekursif membutuhkan **1.293750 ms** (*speedup* **12.06×** lebih cepat Iteratif). Pada skenario ini terlihat jelas perbedaan pertumbuhan operasi dasar: Iteratif hanya menjalankan **20.010** operasi modulo (*max depth* **1 frame**), sedangkan Rekursif menjalankan **67.103** operasi modulo dengan **97.101** pemanggilan fungsi (*max depth* **30 frame**).

Hasil eksperimen kontrol opsi lanjutan pada `N = 10.000` (*Worst Case*, Tabel 5.4) semakin memperjelas karakteristik kedua algoritma. Pada **Konfigurasi 1** (`pureGcd = true`, `earlyExit = false`), *speedup* mencapai **16.07×** (**0.077917 ms** Iteratif vs **1.252500 ms** Rekursif). Ketika **Konfigurasi 2** mengaktifkan alokasi array rasio (`pureGcd = false`, `earlyExit = false`), *overhead* `simplify()` yang sama-sama berorde $O(N)$ meningkatkan waktu kedua metode menjadi **0.186667 ms** vs **1.741250 ms** sehingga *speedup* relatif menyempit menjadi **9.33×**. Sementara itu, pada **Konfigurasi 3** (`pureGcd = true`, `earlyExit = true`), penghentian dini saat `gcd === 1` memangkas waktu eksekusi secara drastis menjadi **0.000208 ms** (Iteratif) vs **0.002760 ms** (Rekursif, *speedup* **13.25×**), menurunkan operasi modulo menjadi hanya **14 / 14**, dan memangkas panggilan rekursif dari **97.101** menjadi hanya **31 panggilan**.

Secara keseluruhan, tren empiris ini selaras sepenuhnya dengan analisis kompleksitas asimtotik teoretis: pendekatan Iteratif (*Sequential Fold*) memenuhi batas $O(N + \log M)$ dengan ruang tambahan $O(1)$ karena FPB pada *Worst Case* Fibonacci langsung turun ke `1` setelah pasangan pertama sehingga sisa elemen hanya memproses `gcd(1, x)`. Sebaliknya, pendekatan Rekursif (*Divide & Conquer*) menunjukkan perilaku $O(N \log M)$ dengan ruang *call stack* $O(\log N + \log M)$ karena setiap pasangan daun `(987, 610)` tetap mengeksekusi rantai pembagian Fibonacci penuh sesuai Teorema Lamé sebelum hasilnya digabungkan ke simpul induk. Pada ukuran ekstrem kecil `N = 1`, kedua algoritma hanya melakukan 0 operasi modulo sehingga selisih waktu berada pada orde puluhan nanodetik (*noise* pengukuran timer).

#### Pembaruan Poin ke-2 Bab 5a (Kesimpulan)

2. **Konfirmasi Empiris Iteratif vs Rekursif:** Pengujian empiris pada build produksi SIGMA (`pureGcd = true`, `earlyExit = false`) mengonfirmasi bahwa algoritma **Iteratif (*Sequential Fold*)** lebih unggul dibandingkan **Rekursif (*Divide & Conquer*)** pada `N = 10.000` di seluruh skenario uji, yaitu sebesar **7.16×** pada *Best Case* (**0.062813 ms** vs **0.449687 ms**), **8.43×** pada *Average Case* (**0.107083 ms** vs **0.902917 ms**), dan **12.06×** pada *Worst Case* (**0.107292 ms** vs **1.293750 ms**), dengan tingkat konsistensi keluaran FPB dan rasio sebesar **100%** (`33/33` pengujian `Konsisten = Ya`).
