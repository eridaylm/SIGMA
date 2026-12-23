# SIGMA

Dashboard analisis kompleksitas algoritma **Euclidean GCD** untuk menyederhanakan rasio jarak antar titik lokasi pada jaringan jalan OpenStreetMap guna keperluan penskalaan peta. Aplikasi ini membandingkan performa algoritma **Iteratif (*Sequential Fold*)** dan **Rekursif (*Divide & Conquer*)** secara empiris (*running time*, jumlah operasi modulo, kedalaman *call stack*) maupun asimtotik pada berbagai *input size* (`N = 1` hingga `10.000`).

[![React](https://img.shields.io/badge/React-18.3.1-61DAFB?style=flat-square&logo=react&logoColor=0d253d)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9.3-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-6.4.6-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vite.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4.17-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Recharts](https://img.shields.io/badge/Recharts-2.12.7-22B5BF?style=flat-square)](https://recharts.org/)
[![Leaflet](https://img.shields.io/badge/Leaflet-1.9.4-199900?style=flat-square&logo=leaflet&logoColor=white)](https://leafletjs.com/)

🔗 **Live Demo:** [Live Demo (Vercel)](https://sigma-aka.vercel.app/)

---

## Identitas Proyek & Anggota Kelompok

- **Nama Aplikasi / Kelompok:** SIGMA
- **Topik Tugas Besar:** Menyederhanakan rasio jarak antar titik lokasi pada data jaringan jalan dari OpenStreetMap untuk keperluan penskalaan peta
- **Mata Kuliah:** Analisis Kompleksitas Algoritma (AKA) — Semester Ganjil 2026/2027, Telkom University

| No | Nama Lengkap | NIM |
| :-: | :--- | :--- |
| 1 | Barret Fairuz Azizah | `109082530034` |
| 2 | Eridayalma Zahra Yohar | `109082500221` |
| 3 | Hiliyati Aulia | `109082500157` |

---

## Latar Belakang & Studi Kasus

Dalam pemetaan digital dan sistem informasi geografis (GIS), jaringan jalan dari **OpenStreetMap** tersusun atas rangkaian koordinat geografis (`latitude`, `longitude`) yang membentuk segmen atau ruas jalan dengan panjang bervariasi dalam satuan meter. Untuk keperluan **penskalaan peta** yang proporsional dan mudah dibaca, kumpulan jarak antar titik lokasi tersebut perlu disederhanakan ke dalam bentuk rasio bilangan bulat paling sederhana dengan cara membagi setiap ruas jarak menggunakan **Faktor Persekutuan Terbesar (FPB / *Greatest Common Divisor*)** dari seluruh ruas.

Selaras dengan tujuan Tugas Besar mata kuliah **Analisis Kompleksitas Algoritma (AKA)**, aplikasi **SIGMA** dirancang untuk mempraktikkan langsung perbandingan efisiensi dua pendekatan algoritma penyelesaian masalah yang sama:

1. **Pendekatan Iteratif (*Sequential Fold*)** dan **Pendekatan Rekursif (*Divide & Conquer*)** berbasis Algoritma Euclidean.
2. **Evaluasi Empiris:** mengukur *running time* aktual pada berbagai ukuran masukan (*input size* `N = 1, 10, 20, ..., 10.000`) serta mengamati jumlah operasi dasar modulo (`%`) dan kedalaman *call stack*.
3. **Evaluasi Asimtotik:** menghubungkan hasil kurva pengukuran empiris dengan kelas kompleksitas waktu (*big-O*, $\Theta$, $\Omega$) dan kompleksitas ruang pada skenario *Best Case*, *Average Case*, dan *Worst Case*.

---

## Implementasi Algoritma (Iteratif vs Rekursif)

Seluruh logika komputasi, validasi, pembuatan dataset, dan pengukuran berada pada [`src/utils/sigmaAlgorithm.ts`](src/utils/sigmaAlgorithm.ts).

### Alur Pemrosesan Jarak & Penyederhanaan Rasio

1. **Perhitungan Jarak Ruas (`haversine` & `consecutiveDistances`):** jarak lingkaran besar (*great-circle distance*) antar dua koordinat geografis dihitung dalam meter menggunakan rumus Haversine dengan jari-jari bumi `6.371.000` m, lalu dibulatkan ke bilangan bulat terdekat (`Math.round`).
2. **Validasi Masukan (`validate`):** memastikan seluruh elemen jarak merupakan bilangan bulat aman (`Number.isSafeInteger`) dan nonnegatif (`>= 0`). Jika tidak memenuhi, fungsi melempar `RangeError`.
3. **Pencarian FPB (`gcdIterative` / `gcdRecursive`):** mencari FPB dari seluruh elemen array jarak menggunakan metode Iteratif atau Rekursif.
4. **Normalisasi Rasio (`simplify`):** membagi setiap jarak dengan nilai FPB (`distances[i] / gcd`). Sebagai penanganan *edge case*, apabila array kosong atau seluruh jarak bernilai `0` (`gcd === 0`), fungsi mempertahankan panjang array dengan nilai `0` tanpa memicu pembagian dengan nol.

### Perbandingan Implementasi

- **Iteratif (*Sequential Fold* — `gcdOnlyIterative` & `gcdPairIterative`):**
  Melakukan reduksi beruntun dari indeks `0` hingga `N - 1` dengan akumulator skalar `a`. Pada tiap langkah, FPB pasangan `(a, distances[i])` dihitung menggunakan perulangan `while (b !== 0)`. Mendukung opsi `earlyExit` untuk menghentikan perulangan seketika jika `a === 1`.
- **Rekursif (*Divide & Conquer* — `gcdOnlyRecursive`, `divideGcd` & `gcdPairRecursive`):**
  Membagi rentang indeks `[left, right]` menjadi dua sub-masalah di titik tengah `mid = left + Math.floor((right - left) / 2)`, menyelesaikan cabang kiri dan kanan secara rekursif, lalu menggabungkan hasilnya lewat fungsi Euclidean rekursif `gcdPairRecursive(leftVal, rightVal)`. Jika `earlyExit` aktif dan cabang kiri sudah menghasilkan `1`, cabang kanan langsung dilewati.

> **Catatan *Guardrail* Rekursi:** Rekursi linear `gcd(D[i], linearRec(i + 1))` membutuhkan `N` *stack frame* berurutan sehingga berisiko memicu *Maximum call stack size exceeded* di JavaScript pada `N = 10.000`. Dengan pola **Divide & Conquer**, kedalaman *call stack* terjaga secara logaritmik pada `O(log N + log M)` (hanya sekitar 14–29 *frame* saat `N = 10.000`, dengan `M` dibatasi oleh `Number.MAX_SAFE_INTEGER`).

<details>
<summary><strong>Lihat Ringkasan Pseudocode Aktual (Iteratif vs Rekursif)</strong></summary>

```text
// 1. Iteratif (Sequential Fold)
function gcdIterative(D[0..N-1], earlyExit):
  if N = 0 then return simplify(D, 0)
  a ← D[0]
  if earlyExit and a = 1 then return simplify(D, 1)
  for i ← 1 to N - 1 do
    b ← D[i]
    while b ≠ 0 do
      rem ← a mod b
      a ← b
      b ← rem
    if earlyExit and a = 1 then break
  return simplify(D, a)
```

```text
// 2. Rekursif (Divide & Conquer)
function gcdPairRecursive(a, b):
  if b = 0 then return a
  return gcdPairRecursive(b, a mod b)

function divideGcd(D, left, right, earlyExit):
  if left > right then return 0
  if left = right then return D[left]
  mid ← left + ⌊(right - left) / 2⌋
  leftVal ← divideGcd(D, left, mid, earlyExit)
  if earlyExit and leftVal = 1 then return 1
  rightVal ← divideGcd(D, mid + 1, right, earlyExit)
  return gcdPairRecursive(leftVal, rightVal)
```

</details>

### Tabel Perbandingan Kompleksitas

Dengan notasi `N` = jumlah ruas jalan dan `M` = nilai jarak maksimum (meter):

| Pendekatan | Best Case (Time) | Average Case (Time) | Worst Case (Time) | Space Complexity | Karakteristik & Catatan Efisiensi |
| :--- | :---: | :---: | :---: | :---: | :--- |
| **Iteratif** (*Sequential Fold*) | `Ω(N)` | `Θ(N + log M)` | `O(N + log M)` | `O(1)` *(FPB murni; `O(N)` jika termasuk array rasio)* | Hanya memakai variabel skalar tetap (`maxStackDepth = 1`). Pada *Worst Case* Fibonacci `[987, 610, ...]`, FPB langsung jatuh ke `1` pada pasangan pertama sehingga sisa elemen hanya menjalankan `gcd(1, x)` (2 modulo/elemen, atau 0 jika `earlyExit` aktif). |
| **Rekursif** (*Divide & Conquer*) | `Ω(N)` | `Θ(N log M)` / `Θ(N)` | `O(N log M)` | `O(log N + log M)` *(call stack overhead)* | Membentuk pohon reduksi biner dengan `N - 1` simpul penggabungan. Aman dari *stack overflow* pada `N = 10.000`, namun pada *Worst Case* Teorema Lamé setiap pasangan daun `[987, 610]` tetap mengeksekusi rantai pembagian Fibonacci penuh (15 modulo) sebelum digabung ke atas. |

---

## Fitur Utama & Pemenuhan Requirement Tugas Besar

### Pemetaan 5 Requirement Wajib Tugas Besar AKA

| No | Requirement Tugas Besar AKA | Implementasi di SIGMA | Komponen Aktual |
| :-: | :--- | :--- | :--- |
| 1 | **Antarmuka utama** | Navigasi *sticky* dengan tautan seksi, indikator progres *benchmark*, kartu ringkasan KPI (Pemenang & Speedup, Operasi Modulo, Kedalaman Stack Maks, FPB & Validasi), dan *layout* responsif. | [`TopNav.tsx`](src/components/TopNav.tsx), [`HeroKpiStrip.tsx`](src/components/HeroKpiStrip.tsx), [`App.tsx`](src/App.tsx) |
| 2 | **Pemilihan mode algoritma (Iteratif / Rekursif)** | *Segmented control* untuk memilih mode **Keduanya**, **Iteratif**, atau **Rekursif**, disertai pilihan skenario (*Best*, *Average*, *Worst*) serta opsi lanjutan (*Pure GCD*, *Early Exit*, satuan waktu `Auto (µs/ms)`/`ms`, dan *seed* PRNG). | [`ControlPanel.tsx`](src/components/ControlPanel.tsx) |
| 3 | **Penentuan berbagai ukuran masukan (*input size*)** | Input angka `N` (`1–10.000`), *slider* rentang nilai, 5 tombol *preset* cepat (`1`, `100`, `1K`, `5K`, `10K`), tombol **Run Full Benchmark** (10 ukuran: `1` hingga `10.000`), dan tombol **Uji Semua Skenario (B / A / W)**. | [`ControlPanel.tsx`](src/components/ControlPanel.tsx) |
| 4 | **Tabel perbandingan *running time* Iteratif vs Rekursif** | Tabel riwayat pengujian lengkap berisi `N`, skenario, mode, waktu Iteratif & Rekursif, selisih waktu, *badge* pemenang & *speedup*, operasi modulo (`I / R`), kedalaman *stack* (`I / R`), FPB, filter skenario, serta fitur **Export CSV** (`sigma-benchmark-aka.csv`) dan **Hapus**. | [`ResultsTable.tsx`](src/components/ResultsTable.tsx) |
| 5 | **Visualisasi grafik *running time*** | Grafik garis interaktif untuk perbandingan **Iteratif vs Rekursif** maupun **Semua Skenario (Best / Avg / Worst)**, dilengkapi 3 tab metrik (*Waktu Eksekusi*, *Operasi Modulo (%)*, *Panggilan Rekursif*), *toggle* skala sumbu-X (`log` / `linear`), dan *tooltip* mendetail. | [`BenchmarkChart.tsx`](src/components/BenchmarkChart.tsx) |

### Fitur Pendukung Tambahan

- **Peta Studi Kasus Ruas Jalan OpenStreetMap ([`RoadScaleMap.tsx`](src/components/RoadScaleMap.tsx) & [`LeafletFallback.tsx`](src/components/LeafletFallback.tsx)):** Memvisualisasikan contoh penyederhanaan rasio jarak nyata untuk 5 titik (`A–E`) di Purwokerto menggunakan *tile* OpenStreetMap dan rute *live* dari API OSRM (`router.project-osrm.org`, *timeout* 10 detik). Dilengkapi mode *fallback* simulasi offline otomatis serta tampilan cadangan apabila peta Leaflet gagal diinisialisasi.
- **Pratinjau Penyederhanaan Rasio ([`RatioPreview.tsx`](src/components/RatioPreview.tsx)):** Menampilkan 5 ruas jarak awal (m), nilai FPB pembagi, rasio skala akhir, serta indikator verifikasi bahwa keluaran `gcdIterative` identik dengan `gcdRecursive`.
- **Panel Analisis Kompleksitas & Pseudocode ([`ComplexityOverview.tsx`](src/components/ComplexityOverview.tsx)):** Menyajikan tabel kompleksitas asimtotik, catatan analitis fenomena Teorema Lamé, alasan penggunaan *Divide & Conquer* dibanding rekursi linear, dan pseudocode berdampingan.
- **Isolasi Galat ([`ErrorBoundary.tsx`](src/components/ErrorBoundary.tsx)):** Membungkus aplikasi utama ([`main.tsx`](src/main.tsx)) dan komponen peta ([`App.tsx`](src/App.tsx)) agar kesalahan *render* pada satu bagian tidak mematikan seluruh dashboard, disertai tombol *Coba lagi*.
- **Sistem Desain UI ([`DESIGN.md`](DESIGN.md) & [`tailwind.config.js`](tailwind.config.js)):** Menggunakan bahasa visual bersih berbasis *navy ink* (`#0d253d`), aksen *indigo* (`#533afd`) untuk Iteratif, *ruby* (`#ea2261`) untuk Rekursif, serta tipografi Inter dengan *tabular figures* (`tnum`) agar seluruh angka *benchmark* sejajar saat dibandingkan.

---

## Preview Aplikasi

> **Catatan:** Folder `shots/` saat ini dikecualikan melalui `.gitignore` sehingga tidak ikut ter-track di repositori Git. Untuk menampilkan pratinjau visual di GitHub, simpan tangkapan layar aplikasi ke folder yang di-track (misalnya `docs/images/`) lalu ganti *placeholder* di bawah ini.

| Tampilan Utama & Panel Kontrol | Grafik Benchmark & Tabel Hasil | Peta Studi Kasus & Rasio |
| :---: | :---: | :---: |
| *Tambahkan screenshot dashboard utama (`![Dashboard SIGMA](path/to/dashboard.png)`)* | *Tambahkan screenshot grafik & tabel (`![Grafik Benchmark](path/to/benchmark.png)`)* | *Tambahkan screenshot peta Purwokerto (`![Peta Studi Kasus](path/to/map.png)`)* |

---

## Tech Stack

Daftar teknologi dan *library* utama sesuai [`package.json`](package.json):

| Kategori | Teknologi / Library | Versi | Peran dalam Aplikasi |
| :--- | :--- | :---: | :--- |
| **UI Framework** | React & React DOM | `18.3.1` | Membangun antarmuka komponen interaktif dan manajemen *state* |
| **Bahasa** | TypeScript | `5.9.3` | Pengetikan statis (*strict mode*) untuk algoritma, metrik, dan komponen |
| **Build Tool** | Vite | `6.4.6` | *Dev server*, *bundling*, dan *code-splitting* vendor (`react`, `recharts`, `leaflet`) |
| **Visualisasi Grafik** | Recharts | `2.12.7` | Merender grafik garis perbandingan *running time*, operasi modulo, dan panggilan rekursif |
| **Peta Interaktif** | Leaflet | `1.9.4` | Menampilkan *basemap* OpenStreetMap, *polyline* rute, *marker*, dan *tooltip* jarak |
| **Styling** | Tailwind CSS & PostCSS | `3.4.17` / `8.5.6` | Utilitas CSS responsif dan token desain kustom (`ink`, `iter`, `rec`) |

---

## Struktur Proyek

```text
SIGMA/
├── index.html                        # Entry HTML, metadata aplikasi, dan font Inter
├── package.json                      # Metadata proyek, dependensi, dan npm scripts
├── tsconfig.json                     # Konfigurasi TypeScript (strict mode)
├── vite.config.ts                    # Konfigurasi Vite & manualChunks bundling
├── tailwind.config.js                # Token warna (ink, iter, rec) dan konfigurasi Tailwind
├── postcss.config.js                 # Integrasi PostCSS dengan Tailwind CSS
├── DESIGN.md                         # Panduan sistem desain antarmuka
└── src/
    ├── main.tsx                      # Mount React root dengan ErrorBoundary utama
    ├── App.tsx                       # State manajemen benchmark & tata letak dashboard
    ├── index.css                     # Style global, tabular-nums, dan utilitas komponen
    ├── types/
    │   └── benchmark.ts              # Tipe BenchmarkRow, metadata skenario/mode, & formatter
    ├── utils/
    │   └── sigmaAlgorithm.ts         # Inti algoritma Euclidean GCD, generator dataset, & harness benchmark
    └── components/
        ├── TopNav.tsx                # Navbar sticky, navigasi seksi, dan status progres
        ├── HeroKpiStrip.tsx          # Header halaman dan 4 kartu metrik KPI utama
        ├── ControlPanel.tsx          # Panel kontrol mode, skenario, input N, & opsi lanjutan
        ├── BenchmarkChart.tsx        # Grafik kurva kompleksitas (Recharts)
        ├── RatioPreview.tsx          # Pratinjau jarak awal, FPB, dan rasio skala akhir
        ├── ResultsTable.tsx          # Tabel riwayat pengujian, filter skenario, & ekspor CSV
        ├── RoadScaleMap.tsx          # Peta studi kasus Purwokerto (Leaflet + OSRM/OSM)
        ├── LeafletFallback.tsx       # Wrapper container Leaflet ringan dengan UI cadangan
        ├── ComplexityOverview.tsx    # Ringkasan kompleksitas asimtotik, analisis, & pseudocode
        ├── ErrorBoundary.tsx         # Penanganan error render tingkat komponen
        └── Icons.tsx                 # Kumpulan ikon SVG inline
```

---

## Cara Menjalankan Secara Lokal (Getting Started)

### Prasyarat

- **Node.js** (disarankan v18 atau lebih baru)
- **npm** (terpasang bersama Node.js)

### Langkah Instalasi & Eksekusi

1. **Clone repositori:**
   ```bash
   git clone https://github.com/eridaylm/SIGMA.git
   cd SIGMA
   ```

2. **Install seluruh dependensi:**
   ```bash
   npm install
   ```

3. **Jalankan *development server*:**
   ```bash
   npm run dev
   ```
   Buka URL lokal yang ditampilkan Vite di terminal (umumnya `http://localhost:5173`).

4. **Build untuk produksi (termasuk pengecekan tipe TypeScript `tsc --noEmit`):**
   ```bash
   npm run build
   ```

5. **Pratinjau hasil *build* produksi secara lokal:**
   ```bash
   npm run preview
   ```

---

## Catatan Metodologi Benchmark

Agar hasil pengujian *running time* akurat, reprodusibel, dan selaras dengan rubrik penilaian Tugas Besar AKA, [`benchmarkDistances`](src/utils/sigmaAlgorithm.ts) menerapkan metodologi berikut:

- **Resolusi Pengukuran (`performance.now()`):** Seluruh pengukuran waktu menggunakan API *high-resolution timer* browser. Waktu pembentukan dataset (`generateDataset`) dipisahkan sepenuhnya agar tidak mencemari waktu eksekusi algoritma.
- **Variasi *Input Size*:** Mendukung pengujian tunggal pada rentang `N = 1..10.000` serta paket **Full Benchmark** pada 10 titik ukuran masukan: `[1, 10, 20, 50, 100, 500, 1000, 2500, 5000, 10000]`.
- **Tiga Skenario Pengujian:**
  - **Best Case:** Seluruh `N` ruas bernilai sama (`100 m`), menghasilkan tepat 1 operasi modulo per langkah iteratif (`Ω(N)`).
  - **Average Case:** Simulasi *random walk* sepanjang `N + 1` titik di sekitar pusat Purwokerto (`-7.424°, 109.230°`) menggunakan PRNG deterministik **Mulberry32** (`seed` bawaan `20262027`, dapat diacak ulang) yang dikonversi menjadi jarak meter via rumus Haversine.
  - **Worst Case (Teorema Lamé):** Deret pasangan bilangan Fibonacci berurutan `F16 = 987` dan `F15 = 610` berselang-seling (`[987, 610, 987, 610, ...]`) yang memicu jumlah langkah pembagian Euclidean maksimum per pasangan.
- **JIT Warmup & *Adaptive Batching*:** Sebelum pengukuran dimulai, algoritma dipanaskan (64 kali untuk `N <= 200`, 6 kali untuk `N > 200`). Ukuran *batch* digandakan secara adaptif hingga durasi satu *batch* minimal `2.0 ms` (batas maksimum *batch* `8192` untuk `N <= 50`, `1024` untuk `N <= 500`, dan `128` untuk `N > 500`) guna mengatasi keterbatasan presisi timer browser pada *input size* kecil.
- ***Interleaved Sampling* & Statistik:** Sebanyak `15` sampel dijalankan secara berselang-seling antara Iteratif dan Rekursif (untuk menghilangkan bias urutan *cache*/JIT), lalu dihitung nilai **mean** (ditampilkan di tabel & grafik) dan **median** (tersedia di file ekspor CSV). Nilai hasil diakumulasikan ke variabel `sink` untuk mencegah *dead-code elimination* oleh *engine* JavaScript.
- **Isolasi Instrumentasi (`profileAlgorithms`):** Penghitungan operasi modulo (`%`), jumlah pemanggilan rekursif, kedalaman *call stack* maksimum, dan verifikasi konsistensi hasil dilakukan pada fungsi terpisah sehingga tidak menambah *overhead* pada pengukuran *running time*.
- **Mode Pengukuran Fleksibel:** Pengguna dapat mengatur opsi **Pengukuran Murni GCD** (`pureGcd`, aktif secara bawaan agar alokasi array `simplify` tidak menutupi selisih algoritma inti) dan **Optimasi Early Exit** (`earlyExit`, nonaktif secara bawaan agar perilaku penuh kedua algoritma dapat diamati).
