const StatusBadge = ({ status }) => {
  const cfg = {
    Confirmed:     { bg: 'bg-emerald-50 text-emerald-700 border-emerald-200', dot: 'bg-emerald-500' },
    Pending:       { bg: 'bg-amber-50 text-amber-700 border-amber-200',   dot: 'bg-amber-500' },
    Cancelled:     { bg: 'bg-red-50 text-red-700 border-red-200',         dot: 'bg-red-500' },
    Completed:     { bg: 'bg-blue-50 text-blue-700 border-blue-200',      dot: 'bg-blue-500' },
    'No-Show':     { bg: 'bg-slate-100 text-slate-700 border-slate-200',   dot: 'bg-slate-500' },
    Waiting:       { bg: 'bg-purple-50 text-purple-700 border-purple-200',dot: 'bg-purple-500' },
    Promoted:      { bg: 'bg-teal-50 text-teal-700 border-teal-200',      dot: 'bg-teal-500' },
    Available:     { bg: 'bg-sky-50 text-sky-700 border-sky-200',         dot: 'bg-sky-500' },
    Seated:        { bg: 'bg-indigo-50 text-indigo-700 border-indigo-200',      dot: 'bg-indigo-500' },
    'Check Dropped': { bg: 'bg-orange-50 text-orange-700 border-orange-200', dot: 'bg-orange-500' },
    Paid:          { bg: 'bg-green-50 text-green-700 border-green-200',   dot: 'bg-green-500' },
    Blocked:       { bg: 'bg-gray-100 text-gray-700 border-gray-300',   dot: 'bg-gray-500' },
    Reserved:      { bg: 'bg-fuchsia-50 text-fuchsia-700 border-fuchsia-200',dot: 'bg-fuchsia-500' },
  };
  const s = cfg[status] || cfg['Pending'];
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border shadow-sm ${s.bg}`}>
      <span className={`w-1.5 h-1.5 rounded-full shadow-sm ${s.dot}`} />
      {status}
    </span>
  );
};
export default StatusBadge;
