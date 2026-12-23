# AI Usage Report — Hotel Energy & Utilities Monitoring System (HotelBMS)

- **Proyek:** Hotel Energy & Utilities Monitoring System (IoT SCADA & 3D Digital Twin)
- **Repository:** https://github.com/bungatest/hotel-bms (`hotel_bms`, branch `v1`)
- **Live Demo:** https://bungatest.github.io/hotel-bms/
- **Sumber log utama:** Percakapan Antigravity ID `996b1a95-3a01-4362-8cf1-b833ed2a3080` (`transcript.jsonl`, **461 baris**, **19 input pengguna `U1`–`U19`**)
- **Catatan integritas:** Tidak ada token, password, maupun data pribadi yang disertakan. Informasi yang tidak tersedia pada log atau Git ditandai **`Belum diverifikasi`**.

---

## 1. Ringkasan Proyek & Tools AI

Prototype web **IoT SCADA & 3D Digital Twin** untuk memantau sistem kelistrikan dan utilitas hotel (`MDP`, `SDP`, `Power Meter`, `Generator Set`, `Solar PV`, `Chiller 01`, `Pump 01`, `Pump 02`, `Water Tank`, `Cooling Tower`, dan `HVAC`). Seluruh data berasal dari simulasi di frontend (tanpa backend).

- **Stack dasar (ditetapkan pengguna, `U1`–`U2`):** React 19, TypeScript (`strict`), Vite, Tailwind CSS v4, dan React Router.
- **Stack tambahan (diusulkan AI, disetujui pengguna pada `U3`):** React Three Fiber + `@react-three/drei`, Apache ECharts, dan Zustand.

---

## 2. Pembagian Peran

| Pihak | Peran |
|---|---|
| **Claude** *(percakapan eksternal, dicatat pengguna)* | Menyusun dan merapikan prompt, memperkirakan tipografi/pola UI dari gambar referensi, menyarankan diagnosis error console, dan menyunting draf laporan. |
| **Antigravity (`996b1a95-3a01-4362-8cf1-b833ed2a3080`)** | Pemeriksaan lingkungan, scaffolding, implementasi kode, audit kualitas, perbaikan bertahap per commit, reproduksi & perbaikan bug console (`<Html>`), unit test Vitest, verifikasi headless Chromium, serta push/konfigurasi GitHub Pages. |
| **Saya (Pengguna)** | Menetapkan stack dasar, tenggat 2 hari, skenario & parameter wajib, referensi visual, merevisi desain tipe data, menghapus 5 file asing secara manual, menyetujui rencana sebelum eksekusi, serta mengarahkan perbaikan bug console & deployment. |

- **Total waktu kerja manual & persentase kode AI:** **`Belum diverifikasi`** (tidak tercatat di log maupun Git).

---

## 3. Cara Penggunaan Prompt

Prompt disusun bertahap dengan pola: **konteks proyek → tugas → aturan/batasan → kriteria selesai**. Untuk perubahan berisiko, agent diminta melakukan audit terlebih dahulu dan menunggu persetujuan sebelum mengubah kode (mis. `U4`, `U6`–`U7`, `U11`–`U12`).

---

## 4. Tahapan Pengerjaan pada Percakapan `996b1a95-3a01-4362-8cf1-b833ed2a3080`

| Tahap | Inti Prompt Pengguna | Hasil AI | Tindakan Pengguna | Bukti |
|---|---|---|---|---|
| **U1–U2** | Periksa direktori kosong dan rancang arsitektur (maks. 2 hari) | Melaporkan direktori kosong, Node `v22.12.0`, npm `10.9.0`, dan usulan stack | Diterima (lanjut ke persetujuan stack) | `transcript.jsonl` baris `0–16` |
| **U3** | Setujui stack (R3F + drei, ECharts, Zustand); revisi tipe status, alarm, dan `PumpTelemetry` | Scaffolding Vite `react-ts`, isolasi PostCSS lokal di `vite.config.ts`, melaporkan 5 file asing di `src/components/twin/elements/` | Diubah (revisi tipe), file asing dihapus manual | baris `17–91` |
| **U4–U5** | Audit awal tanpa mengubah kode, pakai `twin3d`, rapikan direktori | Inisialisasi Git (`61c6123`), menata `src/components/twin/building/`, integrasi `TwinScene` & panel alarm aktif ke Dashboard (`/`) | Diterima | baris `92–157`; commit `61c6123` |
| **U6–U8** | Kembangkan `twin3d` yang ada & terapkan arah visual (`Inter Tight`/`Inter`, bobot 400/500) | Mengajukan rencana (`"setuju"` di `U7`), menerapkan glassmorphism, aksen `#F26A0F`, tipografi minimal `12px` | Diterima | baris `158–222` |
| **U9** | Laporkan `http://localhost:5175/` HTTP 404 | Menemukan salah perintah `vite 5173` (bukan `--port`), restart dengan `npm run dev` (HTTP `200`) | Diterima | baris `223–239` |
| **U10** | Sempurnakan Data Simulation di atas store/engine yang ada | Menambah threshold, hysteresis, 6 skenario fault, dan 13 unit test Vitest (`thresholdEvaluator.test.ts`) | Diterima | baris `240–274` |
| **U11–U12** | Audit kualitas Tahap 1, lalu eksekusi Tahap 2 satu kriteria per commit | Baseline menemukan 7 error ESLint + 1 warning; diperbaiki & di-commit berurutan tanpa mematikan rule | Diterima | baris `275–340`; commit `82e5e0e`, `76bb5ff`, `7310fd9`, `261bb34` |
| **U13** | Verifikasi komponen 3D minimum, interaksi, dan warna status | Menambahkan slot eksplisit `pump-02` & memperjelas label `Basement Pump Room` / `Basement Chiller Room` | Diterima | baris `341–354` |
| **U14–U15** | Audit & perbaikan modul Utilities (`/utilities`) | Memperbaiki `volumeM3` Water Tank = `(levelPct / 100) * 120` m³ (`simulationThresholds.ts`); `U15` tercatat mengulang prompt serupa | **`Belum diverifikasi`** (tidak ada respons terpisah untuk `U15`) | baris `355–376` |
| **U16** | Buat `AI_USAGE_REPORT.md` dari log `996b1a95` | Menyusun laporan awal berdasarkan transcript (`383 baris` saat itu) & Git log | Diterima & disunting pengguna | baris `377–391` |
| **U17** | Perbaiki error console berulang (`unmount root`, `removeChild`) | Mereproduksi error di headless Chromium, menghapus `<Html>` dari `FloorShell.tsx`, verifikasi ulang **0 Console Error & 0 Page Error** | Diterima | baris `392–431` |
| **U18** | Push proyek ke GitHub (`https://github.com/bungatest/hotel-bms.git`) branch `v1` | Memeriksa secret (bersih), verifikasi build/lint, push commit `7b709ed` ke `origin/v1` | Diterima | baris `432–445`; commit `7b709ed` |
| **U19** | Tambahkan `base: '/hotel-bms/'` & workflow GitHub Pages | Memperbarui `vite.config.ts`, `src/app/router.tsx`, dan menambah `.github/workflows/deploy.yml`, push commit `547e9e3` ke `v1` | Diterima | baris `446–460`; commit `547e9e3` |

---

## 5. Keputusan Teknis dan Alasannya

Stack tambahan diusulkan AI dan disetujui pengguna pada `U3`:

- **3D Engine — React Three Fiber + `@react-three/drei`:** Komponen 3D deklaratif dan `OrbitControls` siap pakai, sesuai tenggat 2 hari. `EquipmentMesh` hanya subscribe ke field `status` agar perubahan angka telemetry tanpa perubahan status tidak memicu re-render mesh.
- **Charting — Apache ECharts (`echarts/core`):** Impor modular tree-shaken dengan Canvas renderer, dibungkus dalam `TimeSeriesChart` dengan `ResizeObserver`, `dispose()` saat unmount, dan batas riwayat 60 sampel (`MAX_HISTORY_POINTS`).
- **State Management — Zustand:** Satu *Single Source of Truth* dengan boilerplate kecil, selektor atomik (`261bb34`), dan akses `getState()`/`subscribe()` di luar React untuk `simulationEngine` serta `useFrame`.

*Catatan:* Dampak performa dari pilihan ini **`Belum diverifikasi`** dengan profiler formal.

---

## 6. Kendala, Kesalahan AI, dan Cara Memperbaikinya

1. **Konflik PostCSS Tailwind v3 vs v4 (baris `85`):** Vite membaca `postcss.config.js` di folder induk pengguna sehingga build CSS gagal. *Perbaikan:* mengisolasi `css.postcss.plugins = []` di `vite.config.ts` tanpa mengubah file di luar proyek.
2. **Salah perintah dev server `vite 5173` (baris `223–231`):** Menyebabkan Vite menganggap `5173` sebagai root directory dan mengembalikan HTTP 404. *Perbaikan:* dijalankan ulang dengan `npm run dev` (HTTP `200`).
3. **7 Error ESLint & 1 Warning pasca-integrasi 3D (baris `282`, commit `76bb5ff`):** Pelanggaran `react-hooks/immutability` (`EquipmentMesh.tsx`, `TwinScene.tsx`) dan `react-refresh/only-export-components` (`HotelArchitecture.tsx`). *Perbaikan:* diselesaikan tanpa menonaktifkan aturan ESLint.
4. **Celah `pump-02` & volume `Water Tank` (baris `354`, `375`):** Ditemukan saat verifikasi ulang. *Perbaikan:* ditambahkan slot eksplisit `pump-02` di `TwinScene.tsx` dan perhitungan volume `level × 120 m³`.
5. **Error Console `unmount root` & `removeChild` (baris `392–431`):** Direproduksi di headless Chromium dan bersumber dari `<Html>` `@react-three/drei` pada `FloorShell.tsx`. *Perbaikan:* menghapus `<Html>` dari `FloorShell.tsx`; verifikasi ulang menunjukkan **0 Console Error & 0 Page Error**.

---

## 7. Verifikasi yang Benar-Benar Dijalankan di `996b1a95`

| Verifikasi | Hasil | Bukti |
|---|---|---|
| **`npm run build` (`tsc && vite build`)** | **Lolos** | baris `155, 157, 274, 282, 340, 431, 456` |
| **`npm run lint` (`eslint .`)** | Gagal di baseline (7 error, 1 warning) → **Lolos** setelah `76bb5ff` | baris `282, 340, 431` |
| **`npm test` (Vitest)** | **13 / 13 tes lulus** (`thresholdEvaluator.test.ts`) | baris `274, 282, 338` |
| **Verifikasi headless Chromium (bug console `U17`)** | **0 Console Error & 0 Page Error** setelah `<Html>` dihapus dari `FloorShell.tsx` | baris `429, 431` |
| **Push GitHub & GitHub Pages (`U18`–`U19`)** | Berhasil ke branch `v1` (`7b709ed`, `547e9e3`), tanpa force push | baris `445, 458, 460` |
| **Uji manual visual penuh oleh pengguna** | **`Belum diverifikasi`** di log `996b1a95` | — |

---

## 8. Hal yang Belum Selesai (pada Akhir `996b1a95`) & Pelajaran

- **Catatan akhir `996b1a95`:** Respons terpisah untuk `U15` tidak tercatat karena percakapan langsung berlanjut ke `U16` (pembuatan laporan). Fitur tambahan di luar percakapan `996b1a95` (seperti penyempurnaan lanjutan di percakapan lain) sengaja tidak dicampur di laporan ini agar tetap sesuai sumber log ID `996b1a95-3a01-4362-8cf1-b833ed2a3080`.
- **Pelajaran yang didapat:**
  1. Memisahkan store, threshold evaluator, dan scheduler membuat audit dan pengujian unit jauh lebih terstruktur.
  2. Commit baseline sebelum refactor besar dan commit per kriteria (`61c6123` → `547e9e3`) memudahkan pelacakan & pemulihan.
  3. Reproduksi error browser menggunakan headless Chromium mempercepat penemuan akar masalah DOM/React (`<Html>` di `FloorShell.tsx`).
