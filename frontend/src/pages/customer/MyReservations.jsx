import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import api from '../../utils/api';
import StatusBadge from '../../components/StatusBadge';
import { CalendarPlus, Trash2 } from 'lucide-react';
import { formatDisplayTime } from '../../utils/time';

const MyReservations = () => {
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);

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

  useEffect(() => {
    loadReservations();
  }, []);

  const handleCancel = async (reservationId) => {
    if (!window.confirm('Cancel this reservation?')) return;

    try {
      await api.delete(`/reservations/${reservationId}`);
      toast.success('Reservation cancelled.');
      loadReservations();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Unable to cancel.');
    }
  };

  const canCancel = (status) => ['Confirmed', 'Pending'].includes(status);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">My reservations</h1>
          <p className="mt-1 text-sm text-slate-600">View and manage your bookings.</p>
        </div>
        <Link to="/customer/book" className="btn-primary">
          <CalendarPlus className="mr-2 h-4 w-4" /> New reservation
        </Link>
      </div>

      <div className="panel overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-sm text-slate-500">Loading...</div>
        ) : reservations.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">No reservations yet.</div>
        ) : (
          <div className="divide-y divide-slate-200">
            {reservations.map((reservation) => (
              <div key={reservation._id} className="flex flex-col gap-3 p-5 md:flex-row md:items-center md:justify-between">
                <div>
                  <p className="font-medium text-slate-900">{reservation.date} · {formatDisplayTime(reservation.timeSlot)}</p>
                  <p className="mt-1 text-sm text-slate-500">{reservation.tableId?.tableNumber} · {reservation.guests} guests</p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <StatusBadge status={reservation.status} />
                  {canCancel(reservation.status) && (
                    <button type="button" onClick={() => handleCancel(reservation._id)} className="inline-flex items-center gap-1 text-sm font-medium text-red-600 hover:text-red-700">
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
