import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import api from '../../utils/api';
import { formatDisplayTime, formatReservationDate } from '../../utils/time';
import { CheckCircle2, Loader2 } from 'lucide-react';

const BookTable = () => {
  const navigate = useNavigate();
  const today = new Date().toISOString().split('T')[0];
  const [form, setForm] = useState({ date: today, timeSlot: '', guests: 2, notes: '' });
  const [timeSlots, setTimeSlots] = useState([]);
  const [hoursClosed, setHoursClosed] = useState(false);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [checking, setChecking] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [availability, setAvailability] = useState(null);

  useEffect(() => {
    if (!form.date) {
      setTimeSlots([]);
      return;
    }

    const loadSlots = async () => {
      setLoadingSlots(true);
      setAvailability(null);
      try {
        const response = await api.get('/reservations/time-slots', { params: { date: form.date } });
        setTimeSlots(response.data.slots || []);
        setHoursClosed(Boolean(response.data.isClosed));
        setForm((current) => ({
          ...current,
          timeSlot: response.data.slots?.includes(current.timeSlot) ? current.timeSlot : response.data.slots?.[0] || '',
        }));
      } catch {
        setTimeSlots([]);
        toast.error('Unable to load available times.');
      } finally {
        setLoadingSlots(false);
      }
    };

    loadSlots();
  }, [form.date]);

  const handleCheckAvailability = async (event) => {
    event.preventDefault();
    if (!form.date || !form.timeSlot) {
      toast.error('Please choose a date and time.');
      return;
    }

    setChecking(true);
    setAvailability(null);
    try {
      const response = await api.get('/reservations/availability', {
        params: { date: form.date, timeSlot: form.timeSlot, guests: form.guests },
      });
      setAvailability(response.data);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Unable to check availability.');
    } finally {
      setChecking(false);
    }
  };

  const handleConfirm = async () => {
    setConfirming(true);
    try {
      await api.post('/reservations', form);
      toast.success('Reservation confirmed.');
      navigate('/customer/reservations');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not confirm reservation.');
      setAvailability(null);
    } finally {
      setConfirming(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Book a table</h1>
        <p className="mt-1 text-sm text-slate-600">Tell us when — we&apos;ll find you the right table.</p>
      </div>

      <div className="panel p-6">
        <h2 className="mb-5 text-base font-semibold text-slate-900">Reservation details</h2>
        <form onSubmit={handleCheckAvailability} className="space-y-4">
          <label className="block">
            <span className="mb-2 block text-sm font-medium text-slate-700">Date</span>
            <input
              type="date"
              required
              min={today}
              className="input"
              value={form.date}
              onChange={(event) => setForm({ ...form, date: event.target.value, timeSlot: '' })}
            />
          </label>

          <label className="block">
            <span className="mb-2 block text-sm font-medium text-slate-700">Time</span>
            <select
              className="input"
              value={form.timeSlot}
              onChange={(event) => setForm({ ...form, timeSlot: event.target.value })}
              disabled={loadingSlots || hoursClosed || timeSlots.length === 0}
              required
            >
              {loadingSlots ? <option>Loading times...</option> : null}
              {!loadingSlots && hoursClosed ? <option>Restaurant closed on this date</option> : null}
              {!loadingSlots && !hoursClosed && timeSlots.length === 0 ? <option>No available times left today</option> : null}
              {timeSlots.map((slot) => (
                <option key={slot} value={slot}>{formatDisplayTime(slot)}</option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="mb-2 block text-sm font-medium text-slate-700">Guests</span>
            <select
              className="input"
              value={form.guests}
              onChange={(event) => setForm({ ...form, guests: Number(event.target.value) })}
            >
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((count) => (
                <option key={count} value={count}>{count} {count === 1 ? 'guest' : 'guests'}</option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="mb-2 block text-sm font-medium text-slate-700">Special notes (optional)</span>
            <textarea
              rows="3"
              className="input resize-none"
              placeholder="Allergies, birthday, seating preference..."
              value={form.notes}
              onChange={(event) => setForm({ ...form, notes: event.target.value })}
            />
          </label>

          <button type="submit" disabled={checking || !form.timeSlot} className="btn-primary w-full">
            {checking ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Checking...</> : 'Check availability'}
          </button>
        </form>
      </div>

      {availability ? (
        <div className="panel p-6">
          {availability.available ? (
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-success">
                <CheckCircle2 className="h-5 w-5" />
                <span className="font-semibold text-slate-900">Table available</span>
              </div>
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">
                <p><span className="font-medium text-slate-900">Table:</span> {availability.bestFit?.tableNumber} — {availability.bestFit?.zone}</p>
                <p><span className="font-medium text-slate-900">Capacity:</span> {availability.bestFit?.capacity}</p>
                <p><span className="font-medium text-slate-900">When:</span> {formatReservationDate(form.date, form.timeSlot)}</p>
                <p><span className="font-medium text-slate-900">Guests:</span> {form.guests}</p>
              </div>
              <button onClick={handleConfirm} disabled={confirming} className="btn-primary w-full">
                {confirming ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Confirming...</> : 'Confirm reservation'}
              </button>
            </div>
          ) : (
            <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
              {availability.message || 'No tables available for this time. Please choose another slot.'}
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
};

export default BookTable;
