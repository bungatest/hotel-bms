# Dokumentasi Proyek — Hotel Energy & Utilities Monitoring System (HotelBMS)

Prototype **IoT SCADA & 3D Digital Twin** berbasis web (simulasi lokal tanpa backend) untuk memantau sistem kelistrikan dan utilitas gedung hotel secara real-time.

---

## 1. Tautan Deliverables Utama

| No. | Deliverable | Tautan |
|---:|---|---|
| 1 | **Source Code (GitHub Repository)** | https://github.com/bungatest/hotel-bms |
| 2 | **Live Demo / Deployment** | https://bungatest.github.io/hotel-bms/ |
| 3 | **Demo Video (5–10 menit)** | https://drive.google.com/drive/folders/19UuWvkgwEfGBy-2erGyYInOjHAIloW10?usp=sharing |
| 4 | **AI Usage Report** | [docs/AI_USAGE_REPORT.md](./AI_USAGE_REPORT.md) |
| 5 | **Mock Dataset** | [src/config/mockDataset.ts](../src/config/mockDataset.ts) *(atau tombol **Export Dataset (JSON)** pada halaman `/history`)* |

---

## 2. Diagram Arsitektur Aplikasi

```mermaid
flowchart LR
    subgraph Engine["Simulation Layer (Single Source of Truth)"]
        SE["simulationEngine.ts<br/>(1 global setInterval, 3 detik)"]
        PS["pumpSimulator.ts<br/>(Random Walk + 6 Fault Scenarios)"]
        TE["thresholdEvaluator.ts<br/>(Thresholds & Hysteresis)"]
        ST["useBmsStore.ts<br/>(Zustand + Ring Buffer 60 pts)"]
    end

    subgraph UI["Presentation Layer (React 19 + TypeScript Strict)"]
        DASH["DashboardPage (/)<br/>KPI + ECharts + 3D Hero"]
        ENG["EnergyPage (/energy)<br/>Interactive SLD + Comparison"]
        UTIL["UtilitiesPage (/utilities)<br/>Chiller, Pump, Tank, CT, HVAC"]
        HIST["HistoryPage (/history)<br/>Daily/Monthly + Export JSON"]
        ALM["AlarmsPage (/alarms)<br/>4 Severities + Ack/Clear"]
        TWIN["TwinPage (/twin)<br/>3D Digital Twin (Eksterior/Interior)"]
    end

    SE --> PS --> TE --> ST
    ST --> DASH
    ST --> ENG
    ST --> UTIL
    ST --> HIST
    ST --> ALM
    ST --> TWIN
```

---

## 3. Dokumentasi Teknis Singkat

### Tech Stack
- **Frontend & Build:** React 19, TypeScript (`strict`), Vite, React Router
- **Styling:** Tailwind CSS v4 (desain glassmorphism terang, aksen `#F26A0F`)
- **State Management:** Zustand (Single Source of Truth, selektor atomik untuk membatasi re-render)
- **3D Digital Twin:** React Three Fiber + `@react-three/drei` (kamera Orthographic, `OrbitControls`, cutaway `FloorShell`, modal telemetri dark glassmorphism `EquipmentTelemetryModal` dengan Radial Gauge & leader line `TelemetryAnchor`)
- **Visualisasi Data:** Apache ECharts (`echarts/core` modular import, Canvas renderer, `ResizeObserver`, `dispose()` saat unmount)
- **Pengujian:** Vitest (unit test) & Playwright Chromium Headless (E2E & responsive check)

### Daftar Modul / Route
- **`/` (Overview Dashboard):** Ringkasan Total Energy (kWh), Real-Time Power Demand (kW), Voltage (V), Current (A), Power Factor, energi harian/bulanan, status seluruh equipment, active alarms, grafik ECharts, dan **3D Hotel Cutaway**.
- **`/energy` (Electrical System):** Monitoring `MDP`, `SDP`, `Power Meter`, `Generator Set`, dan `Solar PV`, dilengkapi **Single Line Diagram (SLD) interaktif** dengan animasi aliran daya dan grafik perbandingan daya (kW).
- **`/utilities` (Utilities System):** Monitoring `Chiller 01`, `Pump 01`, `Pump 02`, `Water Tank`, `Cooling Tower`, `Generator Set` (standby), dan `HVAC` yang tersinkronisasi dua arah dengan model 3D (`?equipment=<id>`).
- **`/history` (Historical Trends):** Filter periode waktu (`15m`, `1h`, `24h`, `7d`, `30d`), grafik konsumsi energi harian & bulanan, perbandingan performa equipment, dan **Export Dataset (JSON)**.
- **`/alarms` (Alarms):** Daftar alarm aktif & riwayat dengan 4 severity (`Critical`, `Major`, `Minor`, `Warning`), timestamp, tautan ke equipment, serta aksi **Acknowledge** & **Clear**.
- **`/twin` (3D Digital Twin):** Visualisasi gedung 4 lantai/area (`B1`, `GF`, `L4`, `RF`) dengan mode **Eksterior** dan **Interior**, perubahan warna real-time sesuai status (`Normal`, `Warning`, `Critical`, `Offline`), serta fallback `ErrorBoundary` & `webglcontextlost`.

### Engine Simulasi & 6 Skenario Fault Wajib
- Scheduler tunggal (`simulationEngine.ts`) berjalan di luar `<Canvas>` setiap **3 detik**, mendukung kontrol **Start/Pause**, **Speed (`1x`, `2x`, `4x`)**, dan **Reset Simulation**.
- Riwayat tiap equipment dibatasi **60 sampel** (`MAX_HISTORY_POINTS` ring buffer).
- Evaluasi status memakai **threshold & hysteresis** (`simulationThresholds.ts`, `thresholdEvaluator.ts`).
- 6 skenario *Manual Fault Injection*:
  1. `High Energy Consumption`
  2. `Chiller High Temperature`
  3. `Water Pump Failure`
  4. `Low Water Tank Level`
  5. `Abnormal Electrical Current`
  6. `Equipment Offline`

### Perintah Pengembangan & Pengujian
```bash
npm install
npm run dev          # Jalankan dev server lokal
npm run lint         # Verifikasi ESLint
npm run build        # Type-check strict & build produksi (dist/)
npm test             # Unit test Vitest (src/)
npx playwright test --project=chromium  # E2E headless Chromium
```
