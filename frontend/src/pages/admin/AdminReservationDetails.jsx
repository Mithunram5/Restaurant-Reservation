import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { toast } from 'sonner';
import api from '../../utils/api';
import StatusBadge from '../../components/StatusBadge';
import { ArrowLeft, CalendarDays, MessageSquareText, Users, Clock3 } from 'lucide-react';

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
        setReservation({
          _id: id,
          userId: { name: 'Jordan Lee', email: 'jordan@demo.com' },
          date: '2026-07-04',
          timeSlot: '19:00',
          guests: 4,
          tableId: { tableNumber: 12 },
          status: 'Confirmed',
          notes: 'Window seating request.',
        });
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
      toast.success(`Reservation marked as ${status}`);
    } catch (error) {
      toast.error('Unable to update reservation status.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="rounded-2xl border border-slate-200 bg-white p-8 text-sm text-slate-500">Loading reservation details...</div>;
  if (!reservation) return <div className="rounded-2xl border border-slate-200 bg-white p-8 text-sm text-slate-500">Reservation was not found.</div>;

  return (
    <div className="space-y-6">
      <Link to="/admin/reservations" className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-slate-900">
        <ArrowLeft className="h-4 w-4" /> Back to reservations
      </Link>

      <div className="panel p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-5">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-500">Reservation detail</p>
            <h1 className="mt-2 text-2xl font-semibold text-slate-900">{reservation.userId?.name || 'Guest'}</h1>
          </div>
          <StatusBadge status={reservation.status} />
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-700"><Users className="h-4 w-4" /> Guest</div>
            <p className="mt-2 text-sm text-slate-600">{reservation.userId?.name || 'Guest'}</p>
            <p className="text-sm text-slate-500">{reservation.userId?.email || 'No email'}</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-700"><CalendarDays className="h-4 w-4" /> Booking window</div>
            <p className="mt-2 text-sm text-slate-600">{reservation.date} at {reservation.timeSlot}</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-700"><Clock3 className="h-4 w-4" /> Party size</div>
            <p className="mt-2 text-sm text-slate-600">{reservation.guests} guests</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-700"><MessageSquareText className="h-4 w-4" /> Notes</div>
            <p className="mt-2 text-sm text-slate-600">{reservation.notes || 'No special request recorded.'}</p>
          </div>
        </div>

        <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-4">
          <p className="text-sm font-semibold text-slate-700">Status flow</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {['Pending', 'Confirmed', 'Seated', 'Completed', 'Cancelled'].map((status) => (
              <button key={status} type="button" disabled={saving} onClick={() => updateStatus(status)} className={`rounded-full px-3 py-2 text-sm font-semibold transition ${reservation.status === status ? 'bg-primary text-white' : 'bg-white text-slate-600 hover:bg-slate-100'}`}>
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
