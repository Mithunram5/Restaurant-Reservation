const AdminReports = () => {
  const daily = [18, 24, 22, 31, 26, 29, 34];
  const peak = [12, 16, 20, 28, 24, 19, 14];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold text-slate-900">Reports</h1>
        <p className="mt-1 text-sm text-slate-600">Review volume, occupancy, and table usage with a concise analytics view.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="panel p-6">
          <h2 className="text-lg font-semibold text-slate-900">Daily bookings</h2>
          <div className="mt-5 flex items-end gap-2">
            {daily.map((value, index) => (
              <div key={`${value}-${index}`} className="flex-1">
                <div className="rounded-t-xl bg-primary" style={{ height: `${value * 1.6}px` }} />
                <p className="mt-2 text-center text-xs text-slate-500">D{index + 1}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="panel p-6">
          <h2 className="text-lg font-semibold text-slate-900">Peak hours</h2>
          <div className="mt-5 space-y-3">
            {peak.map((value, index) => (
              <div key={`${value}-${index}`}>
                <div className="mb-1 flex items-center justify-between text-sm text-slate-600">
                  <span>{18 + index}:00</span>
                  <span>{value} covers</span>
                </div>
                <div className="h-2 rounded-full bg-slate-100">
                  <div className="h-2 rounded-full bg-success" style={{ width: `${value}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="panel p-6">
          <h2 className="text-lg font-semibold text-slate-900">Most used tables</h2>
          <div className="mt-5 space-y-3">
            {['Table 12', 'Table 3', 'Table 8'].map((table, index) => (
              <div key={table} className="flex items-center justify-between rounded-2xl border border-slate-200 bg-slate-50 px-3 py-3 text-sm">
                <span className="font-semibold text-slate-800">{table}</span>
                <span className="text-slate-500">{8 + index * 2} uses</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminReports;
