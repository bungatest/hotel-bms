# AI Usage Report — Hotel Energy & Utilities Monitoring System (HotelBMS)

- **Proyek:** Hotel Energy & Utilities Monitoring System (IoT SCADA & 3D Digital Twin)
- **Sumber log utama:** Percakapan Antigravity ID `996b1a95-3a01-4362-8cf1-b833ed2a3080` (`transcript.jsonl`, 383 baris saat laporan diperbarui, 16 `user_input` termasuk permintaan laporan ini)
- **Repository:** `hotel_bms` (Git branch `master`, 5 commit tercatat hingga `261bb34`, ditambah perubahan kerja yang belum di-commit)
- **Catatan integritas:** Tidak ada data token, password, maupun data pribadi yang disertakan. Informasi yang tidak tersedia pada log/repo ditandai **`Belum diverifikasi`**.

---

## 1. Ringkasan Proyek & Tools AI yang Digunakan

Proyek ini adalah prototype aplikasi web **IoT SCADA & 3D Digital Twin** berbasis simulasi lokal (tanpa backend) untuk memantau sistem kelistrikan dan utilitas hotel (`MDP`, `SDP`, `Power Meter`, `Generator Set`, `Solar PV`, `Chiller 01`, `Pump 01`, `Pump 02`, `Water Tank`, `Cooling Tower`, dan `HVAC`).

- **Tool AI:** Google Antigravity (AI coding assistant agentic) yang beroperasi langsung pada workspace lokal (`transcript.jsonl`, 16 `user_input` termasuk permintaan laporan ini).
- **Stack dasar (ditetapkan pengguna, U1–U2):** React 19, TypeScript (`strict`), Vite, Tailwind CSS v4, dan React Router.
- **Stack tambahan (diusulkan AI, disetujui pengguna pada U3):** React Three Fiber + `@react-three/drei` (3D), Apache ECharts (grafik), dan Zustand (state management).

---

## 2. Pembagian Peran (AI vs Pengguna)

| Aspek | Dikerjakan AI | Diputuskan / Dikerjakan Pengguna |
|---|---|---|
| **Perancangan & Stack** | Merekomendasikan R3F + drei, Apache ECharts, dan Zustand; memeriksa Node.js (`v22.12.0`) & npm (`10.9.0`) (line 16). | Menetapkan stack wajib, batasan 2 hari, menyetujui rekomendasi stack, serta merevisi tipe `EquipmentStatus`, `AlarmSeverity`, dan `PumpTelemetry` sebelum scaffolding (U1–U3). |
| **Scaffolding & File Hygiene** | Menginisialisasi Vite `react-ts`, memasang dependensi, mengisolasi `postcss.config.js` di `vite.config.ts` (line 85), melaporkan 5 file asing di `src/components/twin/elements/` (line 91). | Menghapus folder asing `src/components/twin/elements/` secara manual (U4) dan memutuskan memakai komponen `twin3d` serta merapikan direktori (U5). |
| **Desain UI/UX & 3D** | Mengimplementasikan tata letak glassmorphism, tipografi `Inter Tight` / `Inter`, aksen `#F26A0F`, dan integrasi `TwinScene` + panel alarm aktif (line 155, 222). | Menetapkan referensi visual, bobot font `400`/`500`, warna aksen, dan menyetujui rencana sebelum implementasi (U7–U8). |
| **Simulasi & Audit Kualitas** | Membangun `simulationThresholds.ts`, `thresholdEvaluator.ts`, unit test Vitest, serta mengeksekusi perbaikan satu kriteria per commit (`61c6123` → `261bb34`) (line 274, 340). | Menyetujui urutan eksekusi commit Tahap 2 (U12) dan menetapkan daftar skenario/parameter wajib untuk 3D & Utilities (U13–U15). |
| **Persentase Kode AI & Waktu Kerja** | **`Belum diverifikasi`** (tidak dicatat di log maupun Git). | **`Belum diverifikasi`** (hanya pengguna yang mengetahui total waktu kerja manual/reviu). |

---

## 3. Ringkasan Tahapan Percakapan `996b1a95-3a01-4362-8cf1-b833ed2a3080`

| Tahap | Inti Prompt Pengguna | Hasil AI | Tindakan Pengguna | Bukti |
|---|---|---|---|---|
| **U1–U2** | Perancangan & cek kondisi awal direktori kosong (durasi maks. 2 hari) | Melaporkan direktori kosong, Node `v22.12.0`, npm `10.9.0`, dan usulan stack | Diterima (lanjut ke persetujuan stack) | Transcript lines `0, 11, 16` |
| **U3** | Menyetujui R3F + drei, ECharts, Zustand; revisi tipe status/alarm & `PumpTelemetry` | Scaffolding Vite `react-ts`, isolasi PostCSS lokal, melapor 5 file asing di `twin/elements/` | Diubah (revisi tipe), lalu file asing dihapus manual | Transcript lines `17, 85, 91` |
| **U4** | Audit awal tanpa mengubah kode setelah hapus `twin/elements/` | Memetakan struktur `src/`, melaporkan `.git` belum ada, menjalankan audit awal | Diterima (lanjut penataan folder) | Transcript lines `92, 120` |
| **U5** | Memakai `twin3d` & menata ulang direktori | Inisialisasi Git (`61c6123`), menata `src/components/twin/building/`, integrasi `TwinScene` ke Dashboard | Diterima | Transcript lines `121, 155`; commit `61c6123` |
| **U6–U7** | Kembangkan `twin3d` yang sudah ada (jangan buat ulang dari nol) | Membaca struktur, mengajukan rencana; pengguna menjawab `"setuju"` | Diterima | Transcript lines `158, 162` |
| **U8** | Spesifikasi tipografi (`Inter Tight`/`Inter`, bobot 400/500) & palet | Menerapkan glassmorphism, tipografi neo-grotesque, aksen `#F26A0F`, panel alarm aktif | Diterima | Transcript lines `208, 222` |
| **U9** | Laporan error `http://localhost:5175/` HTTP 404 | Menemukan salah perintah `vite 5173` (bukan `--port`), restart dengan `npm run dev` (HTTP `200`) | Diterima (bug runtime teratasi) | Transcript lines `223, 231, 235, 239` |
| **U10** | Sempurnakan Data Simulation di atas store/engine yang ada | Menambah threshold, hysteresis, 6 skenario fault, dan 13 unit test Vitest | Diterima | Transcript lines `240, 274`; `src/simulation/__tests__/thresholdEvaluator.test.ts` |
| **U11–U12** | Audit kualitas Tahap 1 → eksekusi Tahap 2 satu kriteria per commit | Baseline menemukan 7 error ESLint + 1 warning; diperbaiki & di-commit berurutan tanpa mematikan rule | Diterima (eksekusi sesuai urutan pengguna) | Transcript lines `275, 282, 283, 340`; commit `82e5e0e`, `76bb5ff`, `7310fd9`, `261bb34` |
| **U13** | Verifikasi komponen 3D minimum, interaksi, dan warna status | Memastikan komponen minimum + menambah slot eksplisit `pump-02` & label ruangan Basement | Diterima | Transcript lines `341, 354`; `src/components/twin/TwinScene.tsx` |
| **U14–U15** | Audit & perbaikan modul Utilities (`/utilities`) | Memperbaiki perhitungan `volume (m³)` Water Tank dari `level × kapasitas` (`120 m³`); U15 mengulang prompt serupa di baris akhir `376` | **`Belum diverifikasi`** (akhir log berhenti pada U15) | Transcript lines `355, 375, 376` |

---

## 4. Keputusan Teknis dan Alasannya

Berdasarkan `README.md` dan transcript `996b1a95`:

1. **3D Engine — React Three Fiber + `@react-three/drei`**
   - *Alasan:* Mempercepat pembuatan primitive geometry, pencahayaan, `OrbitControls`, serta auto-dispose resource saat unmount.
   - *Penerapan:* `EquipmentMesh.tsx` hanya berlangganan field `status` agar perubahan angka telemetry tanpa perubahan status tidak memicu re-render mesh.
2. **Charting — Apache ECharts (`echarts/core`)**
   - *Alasan:* Impor modular tree-shaken dengan Canvas renderer, `ResizeObserver`, dan `dispose()` saat unmount menjaga performa serta siklus hidup grafik.
   - *Penerapan:* Dibungkus dalam komponen reusable `TimeSeriesChart.tsx` (batas ring buffer 60 sampel, `MAX_HISTORY_POINTS`).
3. **State Management — Zustand**
   - *Alasan:* Satu *Single Source of Truth* dengan boilerplate minimal, selektor atomik untuk membatasi re-render, serta akses `getState()`/`subscribe()` di luar React untuk `simulationEngine` dan `useFrame`.
   - *Penerapan:* `useBmsStore.ts` + commit `261bb34` (`perf(store): narrow Zustand selector in SimulationControlPanel to activeScenario`).

---

## 5. Kesalahan / Keterbatasan AI & Cara Memperbaikinya

1. **Konflik PostCSS Tailwind v3 vs v4 (line 85):** Vite membaca `C:\Users\Bunga Alyssa\postcss.config.js` di folder induk pengguna sehingga build CSS gagal. *Perbaikan:* AI mengisolasi `css.postcss.plugins = []` di `vite.config.ts` lokal tanpa mengubah file luar proyek.
2. **Salah Argumen Dev Server `vite 5173` (line 223–231):** Menyebabkan Vite menganggap `5173` sebagai root directory dan memunculkan HTTP 404 pada `localhost:5175`. *Perbaikan:* AI menjalankan ulang dengan `npm run dev` dan memverifikasi HTTP `200`.
3. **7 Error ESLint `react-hooks/immutability` & 1 Warning `fast-refresh` (line 282, commit `76bb5ff`):** Kode awal hasil integrasi 3D melanggar lint strict React Hooks. *Perbaikan:* Diperbaiki langsung tanpa menonaktifkan aturan ESLint (`76bb5ff fix(lint): resolve react-hooks immutability, fast-refresh warning, and type assertion`).
4. **Celah Water Tank Volume & Slot `pump-02` (line 354, 375):** Awalnya `pump-02` belum punya slot penempatan eksplisit dan `Water Tank` belum menghitung volume (`m³`) dari `level × kapasitas`. *Perbaikan:* Ditambahkan slot eksplisit `pump-02` di `TwinScene.tsx` dan `waterTankCapacityM3: 120` di `simulationThresholds.ts`.
5. **Pengakhiran Log pada U15 (line 376):** Transkrip percakapan `996b1a95` berakhir tepat pada input pengguna baris 376 tanpa respons AI lanjutan di file tersebut. *Status:* **`Belum diverifikasi`** apakah dilanjutkan di percakapan lain (seperti percakapan audit/perbaikan lanjutan setelahnya).

---

## 6. Verifikasi yang Benar-Benar Dijalankan

| Tahap Verifikasi | Bukti dari Transcript `996b1a95` | Catatan |
|---|---|---|
| **Build (`npm run build` / `tsc && vite build`)** | Tercatat lolos pada lines `155, 157, 274, 282, 340` | Diverifikasi pula lolos kembali pada sesi lanjutan. |
| **Lint (`npm run lint`)** | Gagal 7 error / 1 warning pada baseline (line `282`), lalu **lolos** setelah commit `76bb5ff`–`261bb34` (line `340`) | Tidak ada lint rule yang dinonaktifkan pada percakapan tersebut. |
| **Unit Test (`npm test` / Vitest)** | **13 / 13 tes lulus** pada `thresholdEvaluator.test.ts` (lines `274, 282, 338`) | Saat ini di working tree juga terdapat tambahan `bmsStore.test.ts` dari sesi lanjutan. |
| **Uji HTTP Dev Server** | `npm run dev` mengembalikan **HTTP `200`** di `http://localhost:5175/` (line `231`) | Beberapa restart sistem sempat menghentikan dev server (lines `235, 239`). |
| **Uji Manual Visual & Rekam Demo** | **`Belum diverifikasi`** di transcript `996b1a95` | Memerlukan konfirmasi langsung dari pengguna. |

---

## 7. Hal yang Belum Selesai (di Akhir Percakapan `996b1a95`) & Pelajaran

- **Belum selesai pada akhir `996b1a95`:** Respons terhadap prompt U15 (baris 376) belum tercatat selesai di log; selain itu, perubahan pada working tree saat ini (`HistoryPage.tsx`, `ElectricalSldDiagram.tsx`, `BarChart.tsx`, `EquipmentTelemetryModal.tsx`, `mockDataset.ts`, `src/simulation/__tests__/bmsStore.test.ts`, `e2e/bms.spec.ts`) **belum di-commit** ke Git (`git status`).
- **Pelajaran yang didapat:**
  1. Memisahkan store (`useBmsStore`), evaluator (`thresholdEvaluator`), dan scheduler (`simulationEngine`) membuat audit dan penambahan unit test menjadi cepat dan terukur.
  2. Selalu buat *baseline commit* sebelum refactor besar dan commit per kriteria (`61c6123` → `261bb34`) agar mudah rollback.
  3. Waspadai file konfigurasi di folder induk Windows (seperti `postcss.config.js`) dan pastikan flag CLI dev server benar (`--port`, bukan argumen posisional).
