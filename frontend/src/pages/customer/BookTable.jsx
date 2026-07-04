import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import api from '../../utils/api';
import ConfirmDialog from '../../components/ConfirmDialog';
import { Calendar, Clock, Users, ArrowRight, Loader2, MessageSquareText, Sparkles } from 'lucide-react';

const timeSlots = ['11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00', '20:00', '21:00'];

const getAvailableTimeSlots = (selectedDate) => {
  const today = new Date().toISOString().split('T')[0];
  if (selectedDate !== today) return timeSlots;

  const currentHour = new Date().getHours();
  return timeSlots.filter((slot) => {
    const [hour] = slot.split(':').map(Number);
    return hour > currentHour;
  });
};

const BookTable = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({ date: '', timeSlot: '', guests: 2, notes: '' });
  const [loading, setLoading] = useState(false);
  const [waitlistDialog, setWaitlistDialog] = useState(false);
  const [availability, setAvailability] = useState(null);
  const [checkingAvailability, setCheckingAvailability] = useState(false);

  const today = new Date().toISOString().split('T')[0];
  const availableTimeSlots = getAvailableTimeSlots(form.date);
  const hasAvailableSlots = availableTimeSlots.length > 0;

  useEffect(() => {
    if (!form.date) {
      setForm((current) => ({ ...current, timeSlot: '' }));
      return;
    }

    if (!availableTimeSlots.includes(form.timeSlot)) {
      setForm((current) => ({ ...current, timeSlot: availableTimeSlots[0] || '' }));
    }
  }, [form.date, availableTimeSlots]);

  useEffect(() => {
    if (!form.date || !form.timeSlot || !form.guests) {
      setAvailability(null);
      return;
    }

    const controller = new AbortController();
    const checkAvailability = async () => {
      setCheckingAvailability(true);
      try {
        const response = await api.get('/reservations/availability', {
          params: { date: form.date, timeSlot: form.timeSlot, guests: form.guests },
          signal: controller.signal,
        });
        setAvailability(response.data);
      } catch (error) {
        if (!controller.signal.aborted) {
          setAvailability({ available: false, message: 'Unable to check availability right now.' });
        }
      } finally {
        setCheckingAvailability(false);
      }
    };

    checkAvailability();
    return () => controller.abort();
  }, [form.date, form.timeSlot, form.guests]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!form.date || !form.timeSlot) {
      toast.error('Please choose a date and an available time slot.');
      return;
    }

    setLoading(true);

    try {
      await api.post('/reservations', form);
      toast.success('Reservation created. We look forward to welcoming you.');
      navigate('/customer/reservations');
    } catch (error) {
      const message = error.response?.data?.message || 'Could not create a reservation right now.';
      if (message.toLowerCase().includes('waitlist') || message.toLowerCase().includes('no available')) {
        setWaitlistDialog(true);
      } else {
        toast.error(message);
      }
    } finally {
      setLoading(false);
    }
  };

  const joinWaitlist = async () => {
    setWaitlistDialog(false);
    try {
      await api.post('/waitlist', form);
      toast.success("You're on the waitlist. We'll reach out if a table opens up.");
      navigate('/customer/reservations');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Unable to join the waitlist.');
    }
  };

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mx-auto max-w-3xl">
      <div className="mb-6 flex items-center gap-2 text-primary">
        <Sparkles className="h-5 w-5" />
        <p className="text-sm font-semibold uppercase tracking-[0.2em]">Easy booking flow</p>
      </div>
      <div className="mb-6">
        <h1 className="text-3xl font-semibold text-slate-900">Create a reservation</h1>
        <p className="mt-2 text-sm text-slate-600">Choose your preferred date and time, then send the request in one step.</p>
      </div>

      <div className="panel p-6 sm:p-8">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            <label className="block">
              <span className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700">
                <Calendar className="h-4 w-4" /> Date
              </span>
              <input type="date" required min={today} className="input" value={form.date} onChange={(event) => setForm({ ...form, date: event.target.value })} />
            </label>

            <label className="block">
              <span className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700">
                <Users className="h-4 w-4" /> Party size
              </span>
              <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-2">
                <button type="button" onClick={() => setForm((current) => ({ ...current, guests: Math.max(1, current.guests - 1) }))} className="h-10 w-10 rounded-lg bg-white text-xl font-semibold text-slate-700">−</button>
                <span className="flex-1 text-center text-lg font-semibold text-slate-900">{form.guests}</span>
                <button type="button" onClick={() => setForm((current) => ({ ...current, guests: Math.min(12, current.guests + 1) }))} className="h-10 w-10 rounded-lg bg-white text-xl font-semibold text-slate-700">+</button>
              </div>
            </label>
          </div>

          <div>
            <span className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700">
              <Clock className="h-4 w-4" /> Preferred time
            </span>
            {form.date && !hasAvailableSlots ? (
              <div className="rounded-2xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-700">No available time slots remain for today. Please choose another date.</div>
            ) : (
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
                {availableTimeSlots.map((slot) => (
                  <button key={slot} type="button" onClick={() => setForm((current) => ({ ...current, timeSlot: slot }))} className={`rounded-xl border px-3 py-2 text-sm font-medium transition ${form.timeSlot === slot ? 'border-primary bg-primary text-white' : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'}`}>
                    {slot}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
            {checkingAvailability ? (
              <p className="font-medium text-slate-900">Checking availability…</p>
            ) : availability ? (
              <div className="space-y-2">
                <p className="font-semibold text-slate-900">Availability</p>
                <p>{availability.message}</p>
                {availability.available ? (
                  <p className="text-sm text-slate-700">Best fit: Table {availability.bestFit?.tableNumber} for {availability.bestFit?.capacity} guests.</p>
                ) : (
                  <p className="text-sm text-amber-700">If no table is available, you can join the waitlist after submitting.</p>
                )}
              </div>
            ) : (
              <p className="font-medium text-slate-900">Select date, time, and party size to see live availability.</p>
            )}
          </div>

          <label className="block">
            <span className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700">
              <MessageSquareText className="h-4 w-4" /> Notes
            </span>
            <textarea rows="4" className="input resize-none" placeholder="Any seating preferences or special requests?" value={form.notes} onChange={(event) => setForm({ ...form, notes: event.target.value })} />
          </label>

          {form.date ? (
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
              <p className="font-semibold text-slate-900">Request summary</p>
              <p className="mt-1">{new Date(form.date).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })} at {form.timeSlot || '—'} for {form.guests} guests.</p>
            </div>
          ) : null}

          <button type="submit" disabled={loading || !form.date || !form.timeSlot} className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-70">
            {loading ? <><Loader2 className="h-4 w-4 animate-spin" /> Creating reservation...</> : <>Request reservation <ArrowRight className="h-4 w-4" /></>}
          </button>
        </form>
      </div>

      <ConfirmDialog
        isOpen={waitlistDialog}
        title="No tables available"
        message={`We could not secure a table for ${form.date} at ${form.timeSlot}. Join the waitlist and we’ll notify you if a spot opens up.`}
        confirmText="Join waitlist"
        cancelText="Try another time"
        variant="info"
        onConfirm={joinWaitlist}
        onClose={() => setWaitlistDialog(false)}
      />
    </motion.div>
  );
};

export default BookTable;
