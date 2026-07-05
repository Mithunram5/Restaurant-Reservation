import { useEffect, useState } from 'react';
import api from '../../utils/api';
import { formatDisplayTime } from '../../utils/time';

const AdminReports = () => {
  const [data, setData] = useState({ dailyBookings: [], peakHours: [], topTables: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadReports = async () => {
      try {
        const response = await api.get('/admin/reports');
        setData(response.data);
      } catch (error) {
        console.error('Failed to load reports', error);
      } finally {
        setLoading(false);
      }
    };

    loadReports();
  }, []);

  const maxDaily = Math.max(...data.dailyBookings.map((item) => item.count), 1);
  const maxPeak = Math.max(...data.peakHours.map((item) => item.count), 1);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Reports</h1>
        <p className="mt-1 text-sm text-slate-600">Real booking data from your reservation history.</p>
      </div>

      {loading ? (
        <div className="panel p-8 text-center text-sm text-slate-500">Loading reports...</div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="panel p-6">
            <h2 className="text-base font-semibold text-slate-900">Daily bookings (7 days)</h2>
            <div className="mt-6 flex items-end gap-2">
              {data.dailyBookings.map((item) => (
                <div key={item.date} className="flex-1">
                  <div
                    className="rounded-t-md bg-primary"
                    style={{ height: `${Math.max(8, (item.count / maxDaily) * 120)}px` }}
                    title={`${item.count} bookings`}
                  />
                  <p className="mt-2 text-center text-xs text-slate-500">{item.label}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="panel p-6">
            <h2 className="text-base font-semibold text-slate-900">Peak hours</h2>
            <div className="mt-5 space-y-3">
              {data.peakHours.length === 0 ? (
                <p className="text-sm text-slate-500">No booking data yet.</p>
              ) : (
                data.peakHours.map((item) => (
                  <div key={item.timeSlot}>
                    <div className="mb-1 flex items-center justify-between text-sm text-slate-600">
                      <span>{formatDisplayTime(item.timeSlot)}</span>
                      <span>{item.count} bookings</span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-100">
                      <div className="h-2 rounded-full bg-success" style={{ width: `${(item.count / maxPeak) * 100}%` }} />
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="panel p-6">
            <h2 className="text-base font-semibold text-slate-900">Most used tables</h2>
            <div className="mt-5 space-y-3">
              {data.topTables.length === 0 ? (
                <p className="text-sm text-slate-500">No table usage data yet.</p>
              ) : (
                data.topTables.map((table) => (
                  <div key={table.tableNumber} className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-3 py-3 text-sm">
                    <div>
                      <span className="font-medium text-slate-900">{table.tableNumber}</span>
                      {table.zone ? <span className="ml-2 text-slate-500">{table.zone}</span> : null}
                    </div>
                    <span className="text-slate-600">{table.count} uses</span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminReports;
