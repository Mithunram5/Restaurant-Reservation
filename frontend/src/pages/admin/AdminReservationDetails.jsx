import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { toast } from 'sonner';
import api from '../../utils/api';
import StatusBadge from '../../components/StatusBadge';
import { ArrowLeft, CalendarDays, MessageSquareText, Users } from 'lucide-react';
import { formatDisplayTime } from '../../utils/time';

const AdminReservationDetails = () => {
  const { id } = useParams();
  const [reservation, setReservation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const loadReservation = async () => {
      try {
        const response = await api.get(`/admin/reservations/${id}`);
        setReservation(response.data);
      } catch {
        toast.error('Reservation not found.');
      } finally {
        setLoading(false);
      }
    };

    if (id) loadReservation();
  }, [id]);

  const updateStatus = async (status) => {
    if (!reservation) return;
    setSaving(true);
    try {
      const response = await api.put(`/admin/reservations/${reservation._id}`, { status });
      setReservation(response.data);
      toast.success(`Marked as ${status}`);
    } catch {
      toast.error('Unable to update status.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="panel p-8 text-sm text-slate-500">Loading...</div>;
  if (!reservation) return <div className="panel p-8 text-sm text-slate-500">Reservation not found.</div>;

  return (
    <div className="space-y-6">
      <Link to="/admin/reservations" className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900">
        <ArrowLeft className="h-4 w-4" /> Back to reservations
      </Link>

      <div className="panel p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-5">
          <div>
            <h1 className="text-xl font-semibold text-slate-900">{reservation.userId?.name || 'Guest'}</h1>
            <p className="text-sm text-slate-500">{reservation.userId?.email}</p>
          </div>
          <StatusBadge status={reservation.status} />
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
            <div className="flex items-center gap-2 text-sm font-medium text-slate-700"><CalendarDays className="h-4 w-4" /> When</div>
            <p className="mt-2 text-sm text-slate-600">{reservation.date} at {formatDisplayTime(reservation.timeSlot)}</p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
            <div className="flex items-center gap-2 text-sm font-medium text-slate-700"><Users className="h-4 w-4" /> Party</div>
            <p className="mt-2 text-sm text-slate-600">{reservation.guests} guests · Table {reservation.tableId?.tableNumber || 'TBD'}</p>
          </div>
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 md:col-span-2">
            <div className="flex items-center gap-2 text-sm font-medium text-slate-700"><MessageSquareText className="h-4 w-4" /> Notes</div>
            <p className="mt-2 text-sm text-slate-600">{reservation.notes || 'No special notes.'}</p>
          </div>
        </div>

        <div className="mt-6">
          <p className="text-sm font-medium text-slate-700">Update status</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {['Confirmed', 'Completed', 'Cancelled', 'No-Show'].map((status) => (
              <button
                key={status}
                type="button"
                disabled={saving}
                onClick={() => updateStatus(status)}
                className={`rounded-lg px-3 py-2 text-sm font-medium transition ${reservation.status === status ? 'bg-primary text-white' : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50'}`}
              >
                {status}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminReservationDetails;
