import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { SeverityBadge } from '../components/common/StatusBadge';
import { useBmsStore } from '../store/useBmsStore';

type AlarmFilter = 'all' | 'active' | 'cleared';

function formatDateTime(timestamp: number): string {
  return new Date(timestamp).toLocaleString('id-ID', {
    hour12: false,
  });
}

export function AlarmsPage() {
  const alarms = useBmsStore((state) => state.alarms);
  const acknowledgeAlarm = useBmsStore((state) => state.acknowledgeAlarm);
  const clearScenario = useBmsStore((state) => state.clearScenario);
  const [filter, setFilter] = useState<AlarmFilter>('all');

  const filteredAlarms = useMemo(() => {
    if (filter === 'active') {
      return alarms.filter((alarm) => alarm.clearedAt === null);
    }
    if (filter === 'cleared') {
      return alarms.filter((alarm) => alarm.clearedAt !== null);
    }
    return alarms;
  }, [alarms, filter]);

  const activeAlarms = useMemo(
    () => alarms.filter((alarm) => alarm.clearedAt === null),
    [alarms],
  );
  const activeCount = activeAlarms.length;

  const severityCounts = useMemo(() => {
    const counts = { critical: 0, major: 0, minor: 0, warning: 0 };
    for (const alarm of activeAlarms) {
      counts[alarm.severity] += 1;
    }
    return counts;
  }, [activeAlarms]);

  return (
    <div className="space-y-4">
      <section className="glass-card flex flex-wrap items-center justify-between gap-4 p-5">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Alarms</h2>
          <p className="text-sm text-slate-500">
            Alarm aktif:{' '}
            <span className="font-bold text-red-600">{activeCount}</span> &middot;
            Total riwayat: {alarms.length}
          </p>
        </div>

        <div className="inline-flex overflow-hidden rounded-full border border-slate-200 bg-white/80 p-0.5">
          {(['all', 'active', 'cleared'] as const).map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setFilter(item)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold capitalize transition ${
                filter === item
                  ? 'bg-orange-500 text-white shadow-sm'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {item}
            </button>
          ))}
        </div>
      </section>

      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="glass-card border-red-200/80 p-3.5">
          <div className="text-[11px] font-medium uppercase tracking-wide text-red-700">
            Critical
          </div>
          <div className="mt-1 font-mono text-2xl font-medium text-red-900">
            {severityCounts.critical}
          </div>
        </div>
        <div className="glass-card border-orange-200/80 p-3.5">
          <div className="text-[11px] font-medium uppercase tracking-wide text-orange-700">
            Major
          </div>
          <div className="mt-1 font-mono text-2xl font-medium text-orange-900">
            {severityCounts.major}
          </div>
        </div>
        <div className="glass-card border-yellow-200/80 p-3.5">
          <div className="text-[11px] font-medium uppercase tracking-wide text-yellow-700">
            Minor
          </div>
          <div className="mt-1 font-mono text-2xl font-medium text-yellow-900">
            {severityCounts.minor}
          </div>
        </div>
        <div className="glass-card border-amber-200/80 p-3.5">
          <div className="text-[11px] font-medium uppercase tracking-wide text-amber-700">
            Warning
          </div>
          <div className="mt-1 font-mono text-2xl font-medium text-amber-900">
            {severityCounts.warning}
          </div>
        </div>
      </section>

      <section className="glass-card overflow-hidden">
        {filteredAlarms.length === 0 ? (
          <div className="px-6 py-12 text-center text-sm text-slate-500">
            Tidak ada alarm pada filter ini.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200/80 text-left text-sm">
              <thead className="bg-slate-50/80 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-4 py-3 font-semibold">Severity</th>
                  <th className="px-4 py-3 font-semibold">Equipment</th>
                  <th className="px-4 py-3 font-semibold">Message</th>
                  <th className="px-4 py-3 font-semibold">Triggered</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 text-right font-semibold">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredAlarms.map((alarm) => {
                  const isActive = alarm.clearedAt === null;
                  const target =
                    alarm.group === 'electrical'
                      ? `/energy?equipment=${alarm.equipmentId}`
                      : `/utilities?equipment=${alarm.equipmentId}`;
                  return (
                    <tr key={alarm.id} className="hover:bg-orange-50/40">
                      <td className="whitespace-nowrap px-4 py-3">
                        <SeverityBadge severity={alarm.severity} />
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 font-semibold text-slate-900">
                        <Link to={target} className="hover:text-orange-600 hover:underline">
                          {alarm.equipmentName}
                        </Link>
                      </td>
                      <td className="px-4 py-3 text-slate-700">{alarm.message}</td>
                      <td className="whitespace-nowrap px-4 py-3 text-xs text-slate-500">
                        {formatDateTime(alarm.triggeredAt)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-xs">
                        {isActive ? (
                          <span className="font-semibold text-red-600">Active</span>
                        ) : (
                          <span className="text-emerald-700">
                            Cleared ({formatDateTime(alarm.clearedAt)})
                          </span>
                        )}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          {alarm.acknowledged ? (
                            <span className="text-xs text-slate-400">Ack</span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => acknowledgeAlarm(alarm.id)}
                              className="rounded-full border border-slate-300 bg-white px-3 py-1 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                            >
                              Acknowledge
                            </button>
                          )}
                          {isActive && (
                            <button
                              type="button"
                              onClick={() => clearScenario(alarm.equipmentId)}
                              className="rounded-full border border-emerald-300 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-100"
                            >
                              Clear
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
