import { useMemo, useState } from 'react';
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

  const activeCount = useMemo(
    () => alarms.filter((alarm) => alarm.clearedAt === null).length,
    [alarms],
  );

  return (
    <div className="space-y-5">
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-800 bg-slate-900/70 p-5">
        <div>
          <h2 className="text-xl font-semibold text-white">Alarms</h2>
          <p className="text-sm text-slate-400">
            Alarm aktif: <span className="font-semibold text-red-400">{activeCount}</span>{' '}
            &middot; Total riwayat: {alarms.length}
          </p>
        </div>

        <div className="inline-flex overflow-hidden rounded-lg border border-slate-700 bg-slate-950">
          {(['all', 'active', 'cleared'] as const).map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setFilter(item)}
              className={`px-3 py-1.5 text-xs font-medium capitalize transition ${
                filter === item
                  ? 'bg-sky-600 text-white'
                  : 'text-slate-300 hover:bg-slate-800'
              }`}
            >
              {item}
            </button>
          ))}
        </div>
      </section>

      <section className="overflow-hidden rounded-xl border border-slate-800 bg-slate-900/70">
        {filteredAlarms.length === 0 ? (
          <div className="px-6 py-12 text-center text-sm text-slate-400">
            Tidak ada alarm pada filter ini.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-800 text-left text-sm">
              <thead className="bg-slate-950/60 text-xs uppercase tracking-wide text-slate-400">
                <tr>
                  <th className="px-4 py-3 font-medium">Severity</th>
                  <th className="px-4 py-3 font-medium">Equipment</th>
                  <th className="px-4 py-3 font-medium">Message</th>
                  <th className="px-4 py-3 font-medium">Triggered</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 text-right font-medium">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {filteredAlarms.map((alarm) => {
                  const isActive = alarm.clearedAt === null;
                  return (
                    <tr key={alarm.id} className="hover:bg-slate-800/40">
                      <td className="whitespace-nowrap px-4 py-3">
                        <SeverityBadge severity={alarm.severity} />
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 font-medium text-white">
                        {alarm.equipmentName}
                      </td>
                      <td className="px-4 py-3 text-slate-300">{alarm.message}</td>
                      <td className="whitespace-nowrap px-4 py-3 text-xs text-slate-400">
                        {formatDateTime(alarm.triggeredAt)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-xs">
                        {isActive ? (
                          <span className="font-medium text-red-400">Active</span>
                        ) : (
                          <span className="text-emerald-400">
                            Cleared ({formatDateTime(alarm.clearedAt)})
                          </span>
                        )}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-right">
                        {alarm.acknowledged ? (
                          <span className="text-xs text-slate-400">Acknowledged</span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => acknowledgeAlarm(alarm.id)}
                            className="rounded-md border border-slate-600 bg-slate-800 px-2.5 py-1 text-xs font-medium text-slate-100 transition hover:bg-slate-700"
                          >
                            Acknowledge
                          </button>
                        )}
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
