import { useContext, useEffect, useState } from 'react';
import { AuthContext } from '../../context/AuthContext';
import { Link } from 'react-router-dom';
import api from '../../utils/api';
import StatusBadge from '../../components/StatusBadge';
import { CalendarPlus, ArrowRight } from 'lucide-react';
import { formatDisplayTime } from '../../utils/time';

const CustomerHome = () => {
  const { user } = useContext(AuthContext);
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadReservations = async () => {
      try {
        const response = await api.get('/reservations/my-reservations');
        setReservations(Array.isArray(response.data) ? response.data : []);
      } catch {
        setReservations([]);
      } finally {
        setLoading(false);
      }
    };

    loadReservations();
  }, []);

  const upcoming = reservations.filter((reservation) => ['Confirmed', 'Pending'].includes(reservation.status));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Dashboard</h1>
        <p className="mt-1 text-sm text-slate-600">Welcome back, {user?.name?.split(' ')[0] || 'there'}.</p>
      </div>

      <div className="panel p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm text-slate-500">Ready to dine?</p>
            <p className="mt-1 text-lg font-medium text-slate-900">Book your next table in a few clicks.</p>
          </div>
          <Link to="/customer/book" className="btn-primary">
            <CalendarPlus className="mr-2 h-4 w-4" /> New reservation
          </Link>
        </div>
      </div>

      <div className="panel p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-900">Upcoming reservations</h2>
          <Link to="/customer/reservations" className="text-sm font-medium text-slate-600 hover:text-slate-900">
            View all <ArrowRight className="ml-1 inline h-4 w-4" />
          </Link>
        </div>

        {loading ? (
          <p className="text-sm text-slate-500">Loading...</p>
        ) : upcoming.length === 0 ? (
          <div className="rounded-lg border border-dashed border-slate-200 bg-slate-50 p-6 text-center text-sm text-slate-500">
            No upcoming reservations. <Link to="/customer/book" className="font-medium text-slate-900 underline">Book a table</Link>
          </div>
        ) : (
          <div className="space-y-3">
            {upcoming.slice(0, 3).map((reservation) => (
              <div key={reservation._id} className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-4 py-3">
                <div>
                  <p className="font-medium text-slate-900">{reservation.date} · {formatDisplayTime(reservation.timeSlot)}</p>
                  <p className="text-sm text-slate-500">{reservation.tableId?.tableNumber} · {reservation.guests} guests</p>
                </div>
                <StatusBadge status={reservation.status} />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default CustomerHome;
