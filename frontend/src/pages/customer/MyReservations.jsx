import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import api from '../../utils/api';
import StatusBadge from '../../components/StatusBadge';
import { ArrowRight, CalendarDays, Trash2 } from 'lucide-react';

const MyReservations = () => {
  const navigate = useNavigate();
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadReservations = async () => {
    try {
      const response = await api.get('/reservations/my-reservations');
      if (Array.isArray(response.data)) {
        setReservations(response.data);
      }
    } catch (err) {
      console.error('Failed to load reservations', err);
      setReservations([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReservations();
  }, []);

  const handleCancel = async (reservationId) => {
    if (!window.confirm('Cancel this reservation?')) {
      return;
    }

    try {
      await api.delete(`/reservations/${reservationId}`);
      toast.success('Reservation cancelled.');
      await loadReservations();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Unable to cancel reservation.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-semibold text-slate-900">Reservations</h1>
          <p className="mt-1 text-sm text-slate-600">Track and review each booking in one place.</p>
        </div>
        <Link to="/customer/book" className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800">
          <CalendarDays className="h-4 w-4" /> New booking
        </Link>
      </div>

      <div className="panel overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-sm text-slate-500">Loading reservations...</div>
        ) : reservations.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">You do not have any reservations yet.</div>
        ) : (
          <div className="divide-y divide-slate-200">
            {reservations.map((reservation) => (
              <div key={reservation._id} className="flex flex-col gap-4 p-5 md:flex-row md:items-center md:justify-between">
                <div>
                  <p className="text-sm font-semibold text-slate-900">{reservation.date} • {reservation.timeSlot}</p>
                  <p className="mt-1 text-sm text-slate-500">Table {reservation.tableId?.tableNumber || 'TBD'} • {reservation.guests} guests</p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <StatusBadge status={reservation.status} />
                  <Link to={`/customer/reservations/${reservation._id}`} className="inline-flex items-center gap-1 text-sm font-semibold text-primary">
                    View details <ArrowRight className="h-4 w-4" />
                  </Link>
                  {reservation.status !== 'Cancelled' && (
                    <button type="button" onClick={() => handleCancel(reservation._id)} className="inline-flex items-center gap-1 text-sm font-semibold text-rose-600">
                      <Trash2 className="h-4 w-4" /> Cancel
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default MyReservations;
