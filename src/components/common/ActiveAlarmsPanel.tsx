import { Link } from 'react-router-dom';
import { useBmsStore } from '../../store/useBmsStore';
import { SeverityBadge } from './StatusBadge';

function formatTime(timestamp: number): string {
  return new Date(timestamp).toLocaleTimeString('id-ID', {
    hour12: false,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

export function ActiveAlarmsPanel() {
  const alarms = useBmsStore((state) => state.alarms);
  const acknowledgeAlarm = useBmsStore((state) => state.acknowledgeAlarm);
  const activeAlarms = alarms.filter((alarm) => alarm.clearedAt === null);
  const hasAlarms = activeAlarms.length > 0;

  return (
    <section className={hasAlarms ? 'glass-card-alarm p-4' : 'glass-card p-4'}>
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <h3 className="text-[14px] font-medium text-[#111827]">
            Alarm Aktif
          </h3>
          {hasAlarms && (
            <span className="rounded-full bg-red-600 px-2 py-0.5 text-[12px] font-medium leading-none text-white">
              {activeAlarms.length}
            </span>
          )}
        </div>
        <Link
          to="/alarms"
          aria-label="Buka halaman alarm"
          className="grid h-7 w-7 place-items-center rounded-full border border-slate-200 bg-white/80 text-[13px] text-[#334155] transition hover:border-[#F26A0F] hover:text-[#F26A0F]"
        >
          ↗
        </Link>
      </div>

      {!hasAlarms ? (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/80 px-3 py-4 text-center text-[12px] font-normal text-emerald-900">
          ✓ Semua peralatan normal. Tidak ada alarm aktif.
        </div>
      ) : (
        <ul className="space-y-2.5">
          {activeAlarms.slice(0, 4).map((alarm) => (
            <li
              key={alarm.id}
              className={`rounded-2xl border p-3 text-[12px] ${
                alarm.severity === 'critical'
                  ? 'border-red-300 bg-white/90'
                  : 'border-amber-300 bg-white/90'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <SeverityBadge severity={alarm.severity} />
                  <span className="font-medium text-[#111827]">
                    {alarm.equipmentName}
                  </span>
                </div>
                <span className="text-[12px] text-[#475569]">
                  {formatTime(alarm.triggeredAt)}
                </span>
              </div>
              <p className="mt-1.5 text-[#334155]">{alarm.message}</p>
              <div className="mt-2 flex items-center justify-between gap-2">
                <Link
                  to={
                    alarm.group === 'electrical'
                      ? `/energy?equipment=${alarm.equipmentId}`
                      : `/utilities?equipment=${alarm.equipmentId}`
                  }
                  className="text-[12px] font-medium text-[#1d4ed8] hover:underline"
                >
                  Detail Monitoring ↗
                </Link>
                {alarm.acknowledged ? (
                  <span className="text-[12px] text-[#475569]">Sudah diakui</span>
                ) : (
                  <button
                    type="button"
                    onClick={() => acknowledgeAlarm(alarm.id)}
                    className="rounded-full border border-slate-300 bg-white px-3 py-1 text-[12px] font-medium text-[#111827] transition hover:bg-slate-50"
                  >
                    Acknowledge
                  </button>
                )}
              </div>
            </li>
          ))}
          {activeAlarms.length > 4 && (
            <li className="pt-0.5 text-center">
              <Link
                to="/alarms"
                className="text-[12px] font-medium text-[#c2410c] hover:underline"
              >
                +{activeAlarms.length - 4} alarm lainnya &rarr;
              </Link>
            </li>
          )}
        </ul>
      )}
    </section>
  );
}
