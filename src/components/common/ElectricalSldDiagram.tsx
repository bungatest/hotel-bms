import { EQUIPMENT_STATUS_STYLES } from '../../config/statusStyles';
import { useBmsStore } from '../../store/useBmsStore';

interface ElectricalSldDiagramProps {
  readonly selectedId: string;
  readonly onSelect: (equipmentId: string) => void;
}

export function ElectricalSldDiagram({
  selectedId,
  onSelect,
}: ElectricalSldDiagramProps) {
  const mdp = useBmsStore((state) => state.equipment['mdp-01']);
  const sdp = useBmsStore((state) => state.equipment['sdp-01']);
  const pm = useBmsStore((state) => state.equipment['pm-01']);
  const gen = useBmsStore((state) => state.equipment['gen-01']);
  const pv = useBmsStore((state) => state.equipment['pv-01']);

  const statusColor = (status: string | undefined) => {
    if (status === 'critical') return EQUIPMENT_STATUS_STYLES.critical.hex;
    if (status === 'warning') return EQUIPMENT_STATUS_STYLES.warning.hex;
    if (status === 'offline') return EQUIPMENT_STATUS_STYLES.offline.hex;
    return EQUIPMENT_STATUS_STYLES.normal.hex;
  };

  const isFlowActive = (status: string | undefined) => status !== 'offline';

  const nodeBox = (
    id: string,
    title: string,
    subtitle: string,
    valueText: string,
    status: string | undefined,
    x: number,
    y: number,
    w = 152,
    h = 72,
  ) => {
    const color = statusColor(status);
    const active = selectedId === id;
    return (
      <g
        key={id}
        role="button"
        tabIndex={0}
        aria-label={`Pilih ${title}`}
        onClick={() => onSelect(id)}
        onKeyDown={(event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            onSelect(id);
          }
        }}
        className="cursor-pointer focus:outline-none"
      >
        <rect
          x={x}
          y={y}
          width={w}
          height={h}
          rx="14"
          fill={active ? '#fff7ed' : '#ffffff'}
          stroke={active ? '#F26A0F' : color}
          strokeWidth={active ? 2.6 : 1.8}
        />
        <circle cx={x + 16} cy={y + 20} r="5" fill={color} />
        <text
          x={x + 28}
          y={y + 24}
          fill="#111827"
          fontSize="13"
          fontWeight="600"
        >
          {title}
        </text>
        <text x={x + 14} y={y + 42} fill="#64748b" fontSize="10.5">
          {subtitle}
        </text>
        <text
          x={x + 14}
          y={y + 60}
          fill="#0f172a"
          fontSize="12.5"
          fontWeight="600"
          fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
        >
          {valueText}
        </text>
      </g>
    );
  };

  const mdpKw = (mdp?.latest.raw.power ?? 0).toFixed(0);
  const mdpV = (mdp?.latest.raw.voltageV ?? 398).toFixed(0);
  const sdpPct = (sdp?.latest.raw.currentPct ?? 0).toFixed(0);
  const sdpKw = (sdp?.latest.raw.power ?? 0).toFixed(0);
  const pmKw = (pm?.latest.raw.power ?? 0).toFixed(0);
  const genV = (gen?.latest.raw.voltageV ?? 398).toFixed(0);
  const genKw = (gen?.latest.raw.power ?? 0).toFixed(0);
  const pvKw = (pv?.latest.raw.power ?? 0).toFixed(1);

  return (
    <section className="glass-card p-4 sm:p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-[14px] font-medium text-[#111827]">
            Single Line Diagram (SLD) Interaktif
          </h3>
          <p className="text-[12px] text-[#475569]">
            Visualisasi aliran daya real-time. Klik node untuk inspeksi detail &amp; simulasi.
          </p>
        </div>
        <span className="rounded-full border border-slate-200 bg-white/80 px-2.5 py-0.5 font-mono text-[11px] text-[#475569]">
          380/400V &middot; 50 Hz &middot; 3-Phase
        </span>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-slate-200/80 bg-slate-50/75 p-3">
        <svg
          viewBox="0 0 820 310"
          className="h-auto w-full min-w-[660px]"
          role="img"
          aria-label="Single Line Diagram sistem kelistrikan hotel"
        >
          <style>{`
            @keyframes sldFlow {
              from { stroke-dashoffset: 24; }
              to { stroke-dashoffset: 0; }
            }
            .sld-flow {
              stroke-dasharray: 8 4;
              animation: sldFlow 1.2s linear infinite;
            }
          `}</style>

          {/* Grid PLN Source */}
          <g>
            <rect x="28" y="114" width="112" height="66" rx="14" fill="#0f172a" />
            <text x="84" y="140" textAnchor="middle" fill="#f8fafc" fontSize="12" fontWeight="600">
              PLN / GRID
            </text>
            <text x="84" y="159" textAnchor="middle" fill="#94a3b8" fontSize="10.5">
              20 kV / 400 V
            </text>
          </g>

          {/* Animated flow connectors */}
          <line
            x1="140"
            y1="147"
            x2="210"
            y2="147"
            stroke={isFlowActive(mdp?.status) ? '#F26A0F' : '#94a3b8'}
            strokeWidth="3"
            className={isFlowActive(mdp?.status) ? 'sld-flow' : undefined}
          />
          <line
            x1="286"
            y1="111"
            x2="286"
            y2="82"
            stroke={isFlowActive(pv?.status) ? '#0284c7' : '#94a3b8'}
            strokeWidth="2.5"
            className={isFlowActive(pv?.status) ? 'sld-flow' : undefined}
          />
          <line
            x1="286"
            y1="183"
            x2="286"
            y2="218"
            stroke={isFlowActive(gen?.status) ? '#16a34a' : '#94a3b8'}
            strokeWidth="2.5"
            strokeDasharray="5 5"
          />

          {/* Main Busbar */}
          <line x1="362" y1="147" x2="430" y2="147" stroke="#334155" strokeWidth="3.5" />
          <line x1="430" y1="74" x2="430" y2="230" stroke="#334155" strokeWidth="4" />

          {/* Branches to SDP & Power Meter */}
          <line
            x1="430"
            y1="88"
            x2="510"
            y2="88"
            stroke={isFlowActive(sdp?.status) ? statusColor(sdp?.status) : '#94a3b8'}
            strokeWidth="3"
            className={isFlowActive(sdp?.status) ? 'sld-flow' : undefined}
          />
          <line
            x1="430"
            y1="216"
            x2="510"
            y2="216"
            stroke={isFlowActive(pm?.status) ? statusColor(pm?.status) : '#94a3b8'}
            strokeWidth="3"
            className={isFlowActive(pm?.status) ? 'sld-flow' : undefined}
          />

          {/* Load tails */}
          <line x1="662" y1="88" x2="705" y2="88" stroke="#64748b" strokeWidth="2.2" className="sld-flow" />
          <line x1="662" y1="216" x2="705" y2="216" stroke="#64748b" strokeWidth="2.2" className="sld-flow" />

          <rect x="705" y="56" width="96" height="64" rx="12" fill="#e2e8f0" />
          <text x="753" y="83" textAnchor="middle" fill="#1e293b" fontSize="11" fontWeight="600">
            HVAC &amp;
          </text>
          <text x="753" y="100" textAnchor="middle" fill="#334155" fontSize="10.5">
            Chiller Load
          </text>

          <rect x="705" y="184" width="96" height="64" rx="12" fill="#e2e8f0" />
          <text x="753" y="211" textAnchor="middle" fill="#1e293b" fontSize="11" fontWeight="600">
            Pump &amp;
          </text>
          <text x="753" y="228" textAnchor="middle" fill="#334155" fontSize="10.5">
            Floor Loads
          </text>

          {/* Interactive equipment nodes */}
          {nodeBox('pv-01', 'Solar PV', 'Rooftop Array', `${pvKw} kW`, pv?.status, 210, 12, 152, 70)}
          {nodeBox('mdp-01', 'MDP', 'Main Panel · B1', `${mdpKw} kW · ${mdpV} V`, mdp?.status, 210, 111)}
          {nodeBox('gen-01', 'Generator', 'Standby · B1', `${genKw} kW · ${genV} V`, gen?.status, 210, 218, 152, 70)}
          {nodeBox('sdp-01', 'SDP', 'Sub Panel · B1', `${sdpKw} kW · ${sdpPct}% A`, sdp?.status, 510, 52)}
          {nodeBox('pm-01', 'Power Meter', 'Lobby · GF', `${pmKw} kW · 50 Hz`, pm?.status, 510, 180)}
        </svg>
      </div>
    </section>
  );
}
