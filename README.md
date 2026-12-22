# Hotel Energy & Utilities Monitoring System (BMS)

Aplikasi **IoT SCADA & 3D Digital Twin** berbasis web (simulasi lokal tanpa backend) untuk **JJT Automation**, dibangun menggunakan React 19, TypeScript (`strict`), Vite, Tailwind CSS v4, React Router, Zustand, Apache ECharts, dan React Three Fiber (`@react-three/drei`).

## Arsitektur Sistem

```mermaid
flowchart LR
    subgraph Engine["Simulation Layer (Single Source of Truth)"]
        SE["simulationEngine.ts<br/>(1 global setInterval, 3s)"]
        PS["pumpSimulator.ts<br/>(Random Walk + 6 Fault Scenarios)"]
        TE["thresholdEvaluator.ts<br/>(Thresholds & Hysteresis)"]
        ST["useBmsStore.ts<br/>(Zustand + Ring Buffer 60 pts)"]
    end

    subgraph UI["Presentation Layer"]
        DASH["DashboardPage (/)<br/>KPI + ECharts + 3D Hero"]
        ENG["EnergyPage (/energy)<br/>Interactive SLD + Comparison"]
        UTIL["UtilitiesPage (/utilities)<br/>Chiller, Pump, Tank, CT, HVAC"]
        HIST["HistoryPage (/history)<br/>Daily/Monthly + Export JSON"]
        ALM["AlarmsPage (/alarms)<br/>4 Severities + Ack/Clear"]
        TWIN["TwinPage (/twin)<br/>3D Digital Twin (3 Modes)"]
    end

    SE --> PS --> TE --> ST
    ST --> DASH
    ST --> ENG
    ST --> UTIL
    ST --> HIST
    ST --> ALM
    ST --> TWIN
```

## Fitur Utama

1. **Main SCADA Dashboard (`/`)**: Total Energy (kWh), Real-Time Power Demand (kW), Voltage (V), Current (A), Power Factor, energi harian/bulanan, status seluruh equipment, active alarms, grafik ECharts dinamis, serta **3D Hotel Cutaway** interaktif.
2. **Electrical Monitoring (`/energy`)**: Monitoring MDP, SDP, Power Meter, Generator Set, dan Solar PV lengkap dengan **Single Line Diagram (SLD) interaktif** & animasi aliran daya, serta grafik perbandingan daya (kW).
3. **Utilities Monitoring (`/utilities`)**: Monitoring Chiller 01, Pump 01, Pump 02, Water Tank, Cooling Tower, Generator Set (standby), dan HVAC System yang tersinkronisasi dua arah dengan 3D Digital Twin (`?equipment=<id>`).
4. **Historical Data (`/history`)**: Filter periode waktu (`15m`, `1h`, `24h`, `7d`, `30d`), grafik konsumsi energi harian & bulanan, perbandingan performa equipment, dan tombol **Export Dataset (JSON)** (`hotel-bms-mock-dataset.json`).
5. **Alarms (`/alarms`)**: Daftar alarm aktif & riwayat dengan 4 severity (`Critical`, `Major`, `Minor`, `Warning`), timestamp, link langsung ke equipment, serta aksi **Acknowledge** dan **Clear**.
6. **3D Digital Twin (`/twin`)**: Model hotel orthographic 4 area (`B1`, `GF`, `L4`, `RF`) dengan 3 mode tampilan (**Eksterior**, **Interior Cutaway**, **Kerangka Struktur**), `OrbitControls` (zoom/rotate/pan), pemilihan lantai/area, popup telemetri Radial Gauge dengan garis leader `TelemetryAnchor`, perubahan warna real-time sesuai status (`Normal`, `Warning`, `Critical`, `Offline`), serta penanganan `webglcontextlost` & `ErrorBoundary`.
7. **Simulation Control Panel & 6 Fault Scenarios**:
   - Kontrol global: **Start / Pause**, **Speed (`1x`, `2x`, `4x`)**, **Reset Simulation**.
   - 6 skenario wajib: *High Energy Consumption*, *Chiller High Temperature*, *Water Pump Failure*, *Low Water Tank Level*, *Abnormal Electrical Current*, dan *Equipment Offline*.

## Cara Menjalankan

```bash
npm install
npm run dev
```

## Perintah Verifikasi & Testing

```bash
# Lint & Build (TypeScript strict + Vite)
npm run lint
npm run build

# Unit Test (Vitest)
npm test

# End-to-End Test (Playwright Chromium Headless)
npx playwright test --project=chromium
```

## Struktur Folder

```text
src/
├── app/
│   ├── router.tsx              # Route: /, /energy, /utilities, /history, /alarms, /twin, * (404)
│   └── AppLayout.tsx           # Header glassmorphism, navigasi pill, kontrol simulasi global
├── components/
│   ├── charts/
│   │   ├── TimeSeriesChart.tsx # Wrapper Apache ECharts Line Chart (ResizeObserver + dispose)
│   │   └── BarChart.tsx        # Wrapper Apache ECharts Bar Chart (daily/monthly/comparison)
│   ├── common/
│   │   ├── ActiveAlarmsPanel.tsx
│   │   ├── ElectricalSldDiagram.tsx # SLD interaktif dengan animasi aliran energi
│   │   ├── EquipmentMonitoringView.tsx
│   │   ├── ErrorBoundary.tsx
│   │   ├── PumpFaultControls.tsx
│   │   ├── SimulationControlPanel.tsx
│   │   └── StatusBadge.tsx
│   └── twin/
│       ├── TwinScene.tsx       # Orthographic CameraRig, 3 modes, webglcontextlost handler
│       ├── EquipmentMesh.tsx   # Model 3D industrial (subscribe hanya ke status)
│       ├── EquipmentPopup.tsx  # Telemetri popup + Radial Gauge
│       ├── TelemetryAnchor.tsx # Leader line SVG dari objek 3D ke dock
│       └── building/           # ArchitecturalSky, FloorShell, FacadeWalls, RoofStructure, dll.
├── config/
│   ├── equipmentCatalog.ts     # Registry 11 equipment + koordinat 3D
│   ├── mockDataset.ts          # Dataset harian/bulanan & utilitas ekspor JSON
│   ├── simulationThresholds.ts # Ambang batas, hysteresis, & definisi 6 skenario
│   └── statusStyles.ts         # Warna status & severity alarm
├── pages/
│   ├── DashboardPage.tsx
│   ├── EnergyPage.tsx
│   ├── UtilitiesPage.tsx
│   ├── HistoryPage.tsx
│   ├── AlarmsPage.tsx
│   ├── TwinPage.tsx
│   └── NotFoundPage.tsx
├── simulation/
│   ├── pumpSimulator.ts        # Generator telemetry & 6 skenario fault
│   ├── simulationEngine.ts     # Scheduler tunggal global (3 detik)
│   ├── thresholdEvaluator.ts   # Evaluasi threshold, hysteresis, & rekonsiliasi alarm
│   └── __tests__/              # Unit tests Vitest
├── store/
│   └── useBmsStore.ts          # Zustand Single Source of Truth (ring buffer 60 pts)
└── types/
    └── bms.ts                  # Kontrak TypeScript strict tanpa `any`
```

## Kesiapan Deploy Tanpa Backend

Proyek ini adalah aplikasi frontend statis murni hasil `npm run build` (`dist/`). Seluruh data simulasi, threshold, dan alarm berjalan di sisi klien (in-memory Zustand store) dan siap di-deploy ke platform statis mana pun (Vercel, Netlify, Cloudflare Pages, atau GitHub Pages) dengan SPA fallback ke `index.html`.
