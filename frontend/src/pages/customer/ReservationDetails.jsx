import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import api from '../../utils/api';
import StatusBadge from '../../components/StatusBadge';
import { ArrowLeft, CalendarDays, Clock3, Users, MessageSquareText, Trash2 } from 'lucide-react';

const ReservationDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [reservation, setReservation] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadReservation = async () => {
      try {
        const response = await api.get('/reservations/my-reservations');
        const found = response.data.find((item) => item._id === id);
        setReservation(found || null);
      } catch {
        setReservation(null);
      } finally {
        setLoading(false);
      }
    };

    loadReservation();
  }, [id]);

  const handleCancel = async () => {
    if (!window.confirm('Cancel this reservation?')) {
      return;
    }

    try {
      await api.delete(`/reservations/${id}`);
      toast.success('Reservation cancelled.');
      navigate('/customer/reservations');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Unable to cancel reservation.');
    }
  };

  if (loading) {
    return <div className="rounded-2xl border border-slate-200 bg-white p-8 text-sm text-slate-500">Loading reservation details...</div>;
  }

  if (!reservation) {
    return <div className="rounded-2xl border border-slate-200 bg-white p-8 text-sm text-slate-500">Reservation was not found.</div>;
  }

  return (
    <div className="space-y-6">
      <Link to="/customer/reservations" className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-slate-900">
        <ArrowLeft className="h-4 w-4" /> Back to reservations
      </Link>

      <div className="panel p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-5">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-500">Reservation overview</p>
            <h1 className="mt-2 text-2xl font-semibold text-slate-900">{reservation.date}</h1>
          </div>
          <div className="flex items-center gap-3">
            <StatusBadge status={reservation.status} />
            {reservation.status !== 'Cancelled' && (
              <button type="button" onClick={handleCancel} className="inline-flex items-center gap-2 rounded-full border border-rose-200 bg-rose-50 px-3 py-2 text-sm font-semibold text-rose-700">
                <Trash2 className="h-4 w-4" /> Cancel
              </button>
            )}
          </div>
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-700">
              <CalendarDays className="h-4 w-4" /> Date and time
            </div>
            <p className="mt-2 text-sm text-slate-600">{reservation.date} at {reservation.timeSlot}</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-700">
              <Users className="h-4 w-4" /> Party size
            </div>
            <p className="mt-2 text-sm text-slate-600">{reservation.guests} guests</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-700">
              <Clock3 className="h-4 w-4" /> Table
            </div>
            <p className="mt-2 text-sm text-slate-600">Table {reservation.tableId?.tableNumber || 'TBD'}</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-700">
              <MessageSquareText className="h-4 w-4" /> Notes
            </div>
            <p className="mt-2 text-sm text-slate-600">{reservation.notes || 'No special notes were added.'}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReservationDetails;
