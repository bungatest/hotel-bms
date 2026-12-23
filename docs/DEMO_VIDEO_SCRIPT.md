# Paket Persiapan Demo Video (6–8 Menit)

**Proyek:** Hotel Energy & Utilities Monitoring System (JJT Automation — IoT SCADA & 3D Digital Twin)  
**URL Live Demo:** https://bungatest.github.io/hotel-bms/  
**Target Audiens:** Recruiter / Engineering Manager

---

## 1. Struktur & Storyboard per Menit (± 7 Menit)

| Waktu | Segmen | Fokus Utama | Durasi |
|---|---|---|---|
| **00:00 – 00:55** | **Intro & Arsitektur** | Konteks proyek, Single Source of Truth (Zustand + 1 global scheduler 3 detik), alasan pemilihan R3F + Apache ECharts + Zustand | ~55 dtk |
| **00:55 – 02:00** | **Main SCADA Dashboard (`/`)** | KPI real-time (kWh, kW, V, A, PF, harian/bulanan), status 11 equipment, active alarms, grafik ECharts dinamis | ~65 dtk |
| **02:00 – 03:20** | **Energy & SLD (`/energy`) + Utilities (`/utilities`)** | SLD interaktif + animasi aliran daya, grafik perbandingan daya, parameter utilities & sinkronisasi 3D (`?equipment=<id>`) | ~80 dtk |
| **03:20 – 04:30** | **3D Digital Twin (`/twin`)** | Mode Eksterior → Interior, Orbit/Zoom/Pan, filter lantai (`B1`, `GF`, `L4`, `RF`), klik objek 3D → floating dark-glass telemetry modal + Radial Gauge | ~70 dtk |
| **04:30 – 06:00** | **Skenario Kritis (Simulation Control Panel)** | `Pause` → `Speed 4x` → **Inject `Pump-01 Failure`** & **`Chiller High Temperature`** → bukti konsistensi di Dashboard, Alarm, Utilities & 3D → `Acknowledge` & `Clear` / `Reset` | ~90 dtk |
| **06:00 – 06:50** | **Historical Data (`/history`) & Alarms (`/alarms`)** | Filter periode, grafik harian/bulanan, perbandingan equipment, **Export Dataset (JSON)**, 4 severity alarm | ~50 dtk |
| **06:50 – 07:30** | **Penutup & Technical Wrap-up** | Ringkasan `build`/`lint`/`Vitest`/`Playwright`, *Known Limitations*, rencana pengembangan | ~40 dtk |

---

## 2. Naskah Voice-Over (Siap Dibaca)

> **Tips penyampaian:** Bicara santai, artikulasi jelas, kecepatan sedang. Jangan terburu-buru saat mengklik — beri jeda 1–2 detik setelah pindah halaman agar penonton sempat melihat perubahan visualnya.

### Segmen 1 — Intro & Arsitektur (00:00 – 00:55)

`[AKSI DI LAYAR]` Buka tab **https://bungatest.github.io/hotel-bms/** pada halaman Overview (`/`), diamkan cursor agar tampilan terlihat bersih.

> "Halo, saya Bunga. Dalam 7 menit ke depan saya akan mendemokan **Hotel Energy & Utilities Monitoring System** — sebuah prototype **IoT SCADA dan 3D Digital Twin** yang berjalan penuh di sisi frontend tanpa backend.
>
> Fokus utama arsitektur aplikasi ini ada di satu prinsip: **Single Source of Truth**. Seluruh 11 equipment — mulai dari kelistrikan sampai utilitas — digerakkan oleh satu simulation engine global yang memperbarui **Zustand store** setiap 3 detik. Semua halaman, grafik, daftar alarm, sampai warna objek 3D membaca sumber data yang sama.
>
> Untuk tech stack: saya memilih **React Three Fiber + drei** karena mempermudah geometri 3D deklaratif dan cleanup WebGL; **Apache ECharts** lewat impor modular karena ringan dan punya `ResizeObserver`; serta **Zustand** supaya komponen 3D bisa subscribe hanya ke field `status` tanpa re-render berlebihan saat angka telemetry berubah."

---

### Segmen 2 — Main SCADA Dashboard `/` (00:55 – 02:00)

`[AKSI DI LAYAR]` Gerakkan kursor perlahan dari **KPI strip** (Total Energy, Demand, Voltage, Current, PF, Energi Bulanan) → **Ringkasan Energi** → **Status Peralatan** → **Grafik ECharts** di bagian bawah.

> "Kita mulai di halaman **Overview Dashboard**. Di bagian atas ada KPI utama yang langsung terbaca: konsumsi energi harian dalam kWh, *real-time power demand* dalam kW, tegangan *line-to-line*, arus MDP, *power factor*, dan total energi bulanan.
>
> Di sisi kiri ada ringkasan beban MDP, produksi Solar PV, dan kontrol cepat untuk `Pump 01`. Di tengah, langsung terlihat model 3D gedung hotel dalam mode *cutaway*. Sementara di sisi kanan ada **Alarm Aktif** dan ringkasan status seluruh 11 equipment: *Normal*, *Warning*, *Critical*, dan *Offline*.
>
> Di bagian bawah, grafik **Apache ECharts** menampilkan tren *power demand*, arus, dan telemetry pompa dari ring buffer maksimal 60 sampel terakhir — jadi performa browser tetap stabil meskipun simulasi berjalan lama."

---

### Segmen 3 — Energy Monitoring & SLD (`/energy`) + Utilities (`/utilities`) (02:00 – 03:20)

`[AKSI DI LAYAR]` Klik menu **Electrical** di navbar atas → arahkan kursor ke aliran garis putus-putus pada **SLD** → klik node **`SDP`** → lalu klik **`MDP`**. Scroll sedikit ke bawah untuk memperlihatkan **Perbandingan Daya (kW)** dan kartu equipment.

> "Masuk ke halaman **Electrical System**. Di sini ada **Single Line Diagram (SLD) interaktif** dari sumber PLN/Grid menuju busbar utama, lalu bercabang ke Solar PV, Generator standby, SDP, dan Power Meter. Aliran energinya divisualisasikan secara real-time. Ketika saya klik node **SDP**, panel detail, grafik tren, dan sorotan pada model 3D di bawah ikut tersinkronisasi lewat query parameter `?equipment=sdp-01`."

`[AKSI DI LAYAR]` Klik menu **Utilities** → klik kartu **`Chiller 01`** lalu **`Water Tank`**. Tunjukkan angka **Water Level (%)** dan **Volume (m³)**.

> "Lanjut ke **Utilities System**. Di sini kita memantau `Chiller 01`, `Pump 01`, `Pump 02`, `Water Tank`, `Cooling Tower`, `Generator Set` standby, dan `HVAC`. Semuanya menggunakan sumber data yang sama. Contohnya pada **Water Tank**, volume dalam meter kubik dihitung langsung dari persentase level dikali kapasitas tangki 120 m³ — bukan angka acak terpisah."

---

### Segmen 4 — 3D Digital Twin (`/twin`) (03:20 – 04:30)

`[AKSI DI LAYAR]` Klik menu **3D Twin** → tampilkan mode **Eksterior** (putar sedikit dengan drag) → klik tombol **Interior** → drag/rotate/zoom/klik kanan pan secukupnya → klik lantai **`B1`** di panel kiri → klik objek **`Pump 01`** atau **`Chiller 01`** sehingga **modal telemetri dark glassmorphism** muncul.

> "Sekarang kita buka halaman **3D Digital Twin**. Di mode **Eksterior**, kita melihat fasad utuh gedung hotel dengan pencahayaan dan bayangan lembut. Saat saya pindah ke mode **Interior**, gedung terbuka menjadi *cutaway* 4 area: **Rooftop (`RF`)**, **Guestrooms (`L4`)**, **Ground (`GF`)**, dan **Basement (`B1`)**.
>
> Interaksinya lengkap: drag untuk putar, scroll untuk zoom, dan klik kanan untuk pan. Saya bisa fokus ke lantai **B1** tempat ruang elektrikal, pompa, dan chiller berada. Saat saya klik satu objek equipment, muncul **floating telemetry modal** bergaya *dark glassmorphism* SCADA yang terhubung garis *leader* langsung ke objeknya.
>
> Modal ini sengaja hanya muncul satu per waktu agar scene tidak penuh, dilengkapi **Radial Gauge** yang warnanya berubah mengikuti status, dan memakai selektor atomik Zustand (`useEquipmentState`) supaya update telemetry tiap 3 detik hanya me-render ulang modal yang terbuka — bukan seluruh canvas 3D."

---

### Segmen 5 — Skenario Kritis & Simulation Control Panel (04:30 – 06:00)

`[AKSI DI LAYAR]` Klik **Overview** (`/`) → scroll sedikit ke **Simulation Control Panel**. Klik **Pause**, lalu ubah kecepatan ke **4x** dan klik **Start**. Setelah itu, biarkan skenario **`Water Pump Failure`** pada **`Pump 01`** terpilih → klik **Inject**.

> "Untuk menguji skenario operasional kritis, di **Simulation Control Panel** kita punya kontrol **Start/Pause**, kecepatan **1x, 2x, 4x**, dan **Reset** — plus **6 skenario Manual Fault Injection** wajib.
>
> Sekarang saya coba injeksi **`Water Pump Failure`** pada **`Pump 01`**. Begitu diklik, tanpa menunggu tick berikutnya, status **`Pump 01`** langsung berubah menjadi **Critical** merah: nilai flow, tekanan, dan frekuensi turun ke nol, **Alarm Aktif** langsung bertambah di kanan, dan indikator pompa di model 3D ikut berubah merah."

`[AKSI DI LAYAR]` Ubah dropdown skenario ke **`Chiller High Temperature`** (`Chiller 01`) → klik **Inject**. Buka **3D Twin** atau klik **`Chiller 01`** di scene 3D untuk memperlihatkan warna mesh merah + badge `CRITICAL` + Radial Gauge merah.

> "Saya tambahkan skenario kedua: **`Chiller High Temperature`**. Suhu air keluar naik di atas ambang kritis 11 derajat Celsius — warna mesh 3D, badge status pada modal telemetri, dan warna Radial Gauge semuanya ikut berubah merah secara konsisten."

`[AKSI DI LAYAR]` Klik menu **Alarms** (`/alarms`) → klik **Acknowledge** pada alarm `Pump 01` → klik **Clear** → perlihatkan status berubah menjadi `Cleared`.

> "Di halaman **Alarms**, operator bisa melakukan **Acknowledge** untuk menandai alarm sudah dilihat, lalu **Clear** untuk memulihkan equipment kembali normal. Seluruh perubahan langsung tersinkronisasi balik ke Dashboard dan 3D Twin."

---

### Segmen 6 — Historical Data (`/history`) & Alarms (`/alarms`) (06:00 – 06:50)

`[AKSI DI LAYAR]` Klik menu **History** (`/history`) → ganti filter periode dari **`1 Jam`** ke **`30 Hari`** → ganti dropdown equipment ke **`MDP`** → scroll ke grafik **Konsumsi Energi Harian & Bulanan** → klik tombol **Export Dataset (JSON)** (tunjukkan file terunduh).

> "Terakhir, di halaman **Historical Trends**, tersedia filter periode waktu untuk mengecek tren telemetry, grafik perbandingan konsumsi energi harian dan bulanan terhadap produksi Solar PV, serta perbandingan daya antar equipment.
>
> Saya juga menyediakan tombol **Export Dataset (JSON)** sehingga data harian, bulanan, dan snapshot telemetry seluruh equipment bisa langsung diunduh untuk keperluan audit atau analisis lanjutan."

---

### Segmen 7 — Penutup & Technical Wrap-up (06:50 – 07:30)

`[AKSI DI LAYAR]` Kembali ke halaman **Overview** (`/`) dalam keadaan bersih (klik **Reset** dulu jika masih ada alarm).

> "Secara teknis, seluruh codebase ditulis dalam **TypeScript strict mode** tanpa `any`, lolos `npm run lint` dan `npm run build`, serta sudah diverifikasi dengan **16 unit test Vitest** untuk logika threshold, hysteresis, ring buffer, dan skenario fault, ditambah **3 E2E test Playwright headless Chromium** termasuk pengecekan responsif dari `360px` sampai `1920px`.
>
> Keterbatasan saat ini adalah seluruh data masih bersifat simulasi *in-memory* tanpa backend/database persisten. Untuk pengembangan berikutnya, arsitektur ini siap disambungkan ke broker **MQTT atau WebSocket** nyata, backend time-series database seperti **InfluxDB/TimescaleDB**, serta sistem autentikasi berbasis role.
>
> Terima kasih sudah menonton — link GitHub repo dan live demo ada di deskripsi."

---

## 3. Daftar Teks Overlay / Lower-Third (Siap Copas)

| Segmen | Title Card / Lower-Third | Sub-teks Singkat |
|---|---|---|
| **00:00** | `HotelBMS — IoT SCADA & 3D Digital Twin` | `React 19 · TypeScript · R3F · ECharts · Zustand` |
| **00:55** | `01 / Main SCADA Dashboard` | `Real-Time KPI · ECharts Ring Buffer (60 pts)` |
| **02:00** | `02 / Electrical SLD & Utilities` | `Interactive Power Flow · 2-Way 3D Sync` |
| **03:20** | `03 / 3D Digital Twin` | `Orthographic Cutaway · Atomic Modal Telemetry` |
| **04:30** | `04 / Manual Fault Injection` | `6 Mandatory Scenarios · Instant Alarm Sync` |
| **06:00** | `05 / Historical Data & Alarms` | `4 Severities · Ack/Clear · Export JSON` |
| **06:50** | `Quality & Next Steps` | `Lint PASS · Build PASS · 16 Unit & 3 E2E PASS` |

---

## 4. Checklist Persiapan Sebelum Rekam

- [ ] **Resolusi layar:** `1920×1080` (16:9), aktifkan *Do Not Disturb* agar tidak ada notifikasi masuk.
- [ ] **Browser:** Chrome/Edge jendela *Incognito* atau tutup bookmark bar (`Ctrl+Shift+B`), **zoom browser 100%** (`Ctrl+0`).
- [ ] **Tab yang perlu dibuka:** cukup 1 tab utama **`https://bungatest.github.io/hotel-bms/`** (opsional: siapkan tab GitHub repo `https://github.com/bungatest/hotel-bms` di belakang untuk penutup).
- [ ] **Pre-flight 3D:** Sebelum tekan *Record*, pastikan WebGL sudah selesai render di `/` dan `/twin` (hindari *first-load hitch*).
- [ ] **Audio:** Tes mikrofon 5 detik; gunakan headset/mic eksternal bila ada.
- [ ] **Urutan klik mulus (tanpa jeda):**
  1. Start di `/` → klik KPI → tunjuk chart.
  2. Navbar `Electrical` → klik `SDP` → `MDP` di SLD.
  3. Navbar `Utilities` → klik `Chiller 01` → `Water Tank`.
  4. Navbar `3D Twin` → `Eksterior` (putar dikit) → `Interior` → klik `B1` → klik `Pump 01`.
  5. Navbar `Overview` → scroll ke `Simulation Control Panel` → `Pause` → `4x` → `Start` → Inject `Pump 01 Failure` → Inject `Chiller High Temperature`.
  6. Navbar `Alarms` → `Acknowledge` → `Clear`.
  7. Navbar `History` → ubah periode → klik `Export Dataset (JSON)`.
  8. Navbar `Overview` → klik `Reset` → closing.
