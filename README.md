# Hotel Energy & Utilities Monitoring System (BMS)

Aplikasi frontend IoT SCADA & 3D Digital Twin berbasis simulasi (tanpa backend) menggunakan React, TypeScript strict, Vite, Tailwind CSS, React Router, Zustand, Apache ECharts, dan React Three Fiber + drei.

## Cara Menjalankan

```bash
npm install
npm run dev
```

Perintah verifikasi:

```bash
npm run build
npm run lint
```

## Struktur Folder

```text
src/
├── main.tsx                    # Entry point React + RouterProvider
├── index.css                   # Import Tailwind CSS
├── app/
│   ├── router.tsx              # Route: /, /energy, /utilities, /history, /alarms, /twin
│   └── AppLayout.tsx           # Navigasi, kontrol Start/Pause, Speed, Reset Sim, badge alarm
├── types/
│   └── bms.ts                  # Kontrak TypeScript strict (Equipment, PumpTelemetry, Alarm)
├── config/
│   ├── equipmentCatalog.ts     # Registry metadata equipment (tahap awal: pump-01)
│   └── statusStyles.ts         # Warna status (normal, warning, critical, offline) & severity alarm
├── simulation/
│   ├── pumpSimulator.ts        # Generator telemetry & aturan fault Pump-01
│   └── simulationEngine.ts     # Scheduler tunggal global (1 timer aktif) + cleanup
├── store/
│   └── useBmsStore.ts          # Zustand Single Source of Truth (ring buffer maks. 60 titik)
├── components/
│   ├── charts/
│   │   └── TimeSeriesChart.tsx # Wrapper Apache ECharts (modular import, ResizeObserver, dispose)
│   ├── twin/
│   │   ├── TwinScene.tsx       # Canvas 3D, lighting, OrbitControls, Grid
│   │   └── EquipmentMesh.tsx   # Primitive mesh 3D (subscribe hanya ke status equipment)
│   └── common/
│       ├── StatusBadge.tsx     # Badge status equipment & severity alarm
│       └── PumpFaultControls.tsx # Kontrol Inject Failure & Reset Fault
└── pages/
    ├── DashboardPage.tsx       # KPI numeric, grafik real-time, kontrol fault Pump-01
    ├── TwinPage.tsx            # Tampilan 3D Digital Twin & legenda status
    ├── AlarmsPage.tsx          # Daftar alarm aktif/cleared & acknowledge
    └── PlaceholderPage.tsx     # Placeholder untuk /energy, /utilities, /history
```

## Keputusan Teknis

- **3D Engine — React Three Fiber + `@react-three/drei`**: dipilih untuk mempercepat pembuatan primitive geometry, pencahayaan, `OrbitControls`, serta auto-dispose resource saat unmount. `EquipmentMesh` hanya berlangganan field `status` milik equipment-nya agar perubahan angka telemetry tanpa perubahan status tidak memicu re-render mesh.
- **Chart — Apache ECharts**: digunakan langsung melalui modul tree-shaken (`echarts/core`) di dalam satu wrapper tipis `<TimeSeriesChart />` berbasis Canvas renderer dengan `ResizeObserver` dan `dispose()` saat unmount. Riwayat titik data dibatasi 60 sampel (`MAX_HISTORY_POINTS`).
- **State Management — Zustand**: berfungsi sebagai Single Source of Truth dengan boilerplate minimal, selektor atomik untuk membatasi re-render, dan akses `getState()`/`subscribe()` di luar React untuk `simulationEngine` serta `useFrame` di 3D Twin.
- **Simulation Engine**: berjalan di luar `<Canvas>` di level `AppLayout` dengan **maksimal satu timer `setInterval` aktif**. Mendukung `isRunning` (Start/Pause), `speedMultiplier` (`0.5x`, `1x`, `2x`, `4x`), dan `resetSimulation()`.

## Alasan Teknis Pemilihan Stack

Arsitektur frontend ini mengombinasikan **React Three Fiber + drei**, **Apache ECharts**, dan **Zustand** karena memberikan keseimbangan praktis antara kecepatan pengembangan dan disiplin performa untuk simulasi real-time berbasis browser. Zustand menjadi satu *Single Source of Truth* yang memungkinkan `simulationEngine` berjalan di luar `<Canvas>` dengan satu timer global serta mendukung selektor atomik sehingga `EquipmentMesh` hanya berlangganan perubahan `status` dan bukan seluruh objek telemetry. Apache ECharts (diimpor secara modular via `echarts/core` dengan Canvas renderer) digunakan dalam wrapper reusable `<TimeSeriesChart />` dengan batas riwayat 60 titik, `ResizeObserver`, dan `dispose()` saat unmount untuk menjaga siklus hidup grafik tetap bersih. React Three Fiber + drei menyederhanakan deklarasi primitive geometry 3D, `OrbitControls`, dan cleanup resource WebGL tanpa menulis jembatan imperatif Three.js secara manual. Seluruh kode ditulis dalam mode TypeScript `strict` (termasuk `noUncheckedIndexedAccess`), tanpa `any`, dan diverifikasi terhadap `npm run build` serta `npm run lint`.
