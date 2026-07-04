import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../utils/api';
import StatusBadge from '../../components/StatusBadge';
import { ArrowRight, Search } from 'lucide-react';

const sampleReservations = [
  { _id: '1', userId: { name: 'Jordan Lee', email: 'jordan@demo.com' }, date: '2026-07-04', timeSlot: '19:00', guests: 4, tableId: { tableNumber: 12 }, status: 'Confirmed' },
  { _id: '2', userId: { name: 'Alex Rivera', email: 'alex@demo.com' }, date: '2026-07-05', timeSlot: '18:30', guests: 2, tableId: { tableNumber: 3 }, status: 'Pending' },
  { _id: '3', userId: { name: 'Mina Chen', email: 'mina@demo.com' }, date: '2026-07-05', timeSlot: '20:00', guests: 6, tableId: { tableNumber: 8 }, status: 'Seated' },
];

const AdminReservations = () => {
  const [reservations, setReservations] = useState(sampleReservations);
  const [dateFilter, setDateFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [guestFilter, setGuestFilter] = useState('');

  useEffect(() => {
    const loadReservations = async () => {
      try {
        const response = await api.get('/admin/reservations');
        if (Array.isArray(response.data)) {
          setReservations(response.data);
        }
      } catch {
        setReservations(sampleReservations);
      }
    };

    loadReservations();
  }, []);

  const filteredReservations = useMemo(() => {
    return reservations.filter((reservation) => {
      const matchesDate = !dateFilter || reservation.date === dateFilter;
      const matchesStatus = !statusFilter || reservation.status === statusFilter;
      const matchesGuests = !guestFilter || reservation.guests.toString() === guestFilter;
      return matchesDate && matchesStatus && matchesGuests;
    });
  }, [reservations, dateFilter, statusFilter, guestFilter]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold text-slate-900">Reservations</h1>
        <p className="mt-1 text-sm text-slate-600">Filter by date, status, or party size to manage the floor plan quickly.</p>
      </div>

      <div className="panel p-4">
        <div className="grid gap-4 md:grid-cols-3">
          <label className="block text-sm text-slate-600">
            <span className="mb-2 block font-semibold text-slate-700">Date</span>
            <input type="date" className="input" value={dateFilter} onChange={(event) => setDateFilter(event.target.value)} />
          </label>
          <label className="block text-sm text-slate-600">
            <span className="mb-2 block font-semibold text-slate-700">Status</span>
            <select className="input" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
              <option value="">All statuses</option>
              <option value="Pending">Pending</option>
              <option value="Confirmed">Confirmed</option>
              <option value="Seated">Seated</option>
              <option value="Completed">Completed</option>
              <option value="Cancelled">Cancelled</option>
            </select>
          </label>
          <label className="block text-sm text-slate-600">
            <span className="mb-2 block font-semibold text-slate-700">Guests</span>
            <input type="number" min="1" className="input" value={guestFilter} onChange={(event) => setGuestFilter(event.target.value)} placeholder="Any" />
          </label>
        </div>
      </div>

      <div className="panel overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-600">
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
                    <p className="font-semibold text-slate-900">{reservation.userId?.name || 'Guest'}</p>
                    <p className="text-xs text-slate-500">{reservation.userId?.email || 'No email'}</p>
                  </td>
                  <td className="px-4 py-3 text-slate-700">{reservation.date}</td>
                  <td className="px-4 py-3 text-slate-700">{reservation.timeSlot}</td>
                  <td className="px-4 py-3 text-slate-700">{reservation.guests}</td>
                  <td className="px-4 py-3 text-slate-700">Table {reservation.tableId?.tableNumber || 'TBD'}</td>
                  <td className="px-4 py-3"><StatusBadge status={reservation.status} /></td>
                  <td className="px-4 py-3">
                    <Link to={`/admin/reservations/${reservation._id}`} className="inline-flex items-center gap-1 text-sm font-semibold text-primary">
                      <Search className="h-4 w-4" /> Open <ArrowRight className="h-4 w-4" />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminReservations;
