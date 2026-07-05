import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../utils/api';
import StatusBadge from '../../components/StatusBadge';
import { ArrowRight } from 'lucide-react';
import { formatDisplayTime } from '../../utils/time';

const AdminReservations = () => {
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dateFilter, setDateFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  useEffect(() => {
    const loadReservations = async () => {
      setLoading(true);
      try {
        const response = await api.get('/admin/reservations');
        setReservations(Array.isArray(response.data) ? response.data : []);
      } catch (error) {
        console.error('Failed to load reservations', error);
      } finally {
        setLoading(false);
      }
    };

    loadReservations();
  }, []);

  const filteredReservations = useMemo(() => {
    return reservations.filter((reservation) => {
      const matchesDate = !dateFilter || reservation.date === dateFilter;
      const matchesStatus = !statusFilter || reservation.status === statusFilter;
      return matchesDate && matchesStatus;
    });
  }, [reservations, dateFilter, statusFilter]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Reservations</h1>
        <p className="mt-1 text-sm text-slate-600">Manage all guest bookings and update their status.</p>
      </div>

      <div className="panel p-4">
        <div className="grid gap-4 md:grid-cols-2">
          <label className="block">
            <span className="mb-2 block text-sm font-medium text-slate-700">Filter by date</span>
            <input type="date" className="input" value={dateFilter} onChange={(event) => setDateFilter(event.target.value)} />
          </label>
          <label className="block">
            <span className="mb-2 block text-sm font-medium text-slate-700">Filter by status</span>
            <select className="input" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
              <option value="">All statuses</option>
              <option value="Confirmed">Confirmed</option>
              <option value="Pending">Pending</option>
              <option value="Completed">Completed</option>
              <option value="Cancelled">Cancelled</option>
              <option value="No-Show">No-Show</option>
            </select>
          </label>
        </div>
      </div>

      <div className="panel overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-sm text-slate-500">Loading reservations...</div>
        ) : filteredReservations.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">No reservations match your filters.</div>
        ) : (
          <table className="min-w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3 font-semibold">Guest</th>
                <th className="px-4 py-3 font-semibold">Date</th>
                <th className="px-4 py-3 font-semibold">Time</th>
                <th className="px-4 py-3 font-semibold">Guests</th>
                <th className="px-4 py-3 font-semibold">Table</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {filteredReservations.map((reservation) => (
                <tr key={reservation._id} className="hover:bg-slate-50">
                  <td className="px-4 py-3">
                    <p className="font-medium text-slate-900">{reservation.userId?.name || 'Guest'}</p>
                    <p className="text-xs text-slate-500">{reservation.userId?.email}</p>
                  </td>
                  <td className="px-4 py-3 text-slate-700">{reservation.date}</td>
                  <td className="px-4 py-3 text-slate-700">{formatDisplayTime(reservation.timeSlot)}</td>
                  <td className="px-4 py-3 text-slate-700">{reservation.guests}</td>
                  <td className="px-4 py-3 text-slate-700">{reservation.tableId?.tableNumber || '—'}</td>
                  <td className="px-4 py-3"><StatusBadge status={reservation.status} /></td>
                  <td className="px-4 py-3">
                    <Link to={`/admin/reservations/${reservation._id}`} className="inline-flex items-center gap-1 text-sm font-medium text-slate-700 hover:text-slate-900">
                      View <ArrowRight className="h-4 w-4" />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default AdminReservations;
