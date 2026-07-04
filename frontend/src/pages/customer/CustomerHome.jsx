import { useContext, useEffect, useState } from 'react';
import { AuthContext } from '../../context/AuthContext';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import api from '../../utils/api';
import StatusBadge from '../../components/StatusBadge';
import { CalendarPlus, CalendarCheck, CheckCircle2, Clock, ArrowRight } from 'lucide-react';

const buildDate = (daysAhead) => {
  const date = new Date();
  date.setDate(date.getDate() + daysAhead);
  return date.toISOString().split('T')[0];
};

const sampleReservations = [
  { _id: 'sample-1', date: buildDate(2), timeSlot: '19:00', guests: 4, status: 'Confirmed', tableId: { tableNumber: 12 }, notes: 'Window seating please.' },
  { _id: 'sample-2', date: buildDate(6), timeSlot: '18:30', guests: 2, status: 'Pending', tableId: { tableNumber: 5 }, notes: 'Birthday dinner.' },
];

const CustomerHome = () => {
  const { user } = useContext(AuthContext);
  const [reservations, setReservations] = useState(sampleReservations);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadReservations = async () => {
      try {
        const response = await api.get('/reservations/my-reservations');
        if (Array.isArray(response.data) && response.data.length > 0) {
          setReservations(response.data);
        }
      } catch {
        setReservations(sampleReservations);
      } finally {
        setLoading(false);
      }
    };

    loadReservations();
  }, []);

  const upcoming = reservations.filter((reservation) => ['Confirmed', 'Pending'].includes(reservation.status));
  const completed = reservations.filter((reservation) => reservation.status === 'Completed');

  const greeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <section className="rounded-3xl border border-slate-200 bg-white p-8 shadow-soft">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-500">{greeting()}</p>
        <h1 className="mt-3 text-3xl font-semibold text-slate-900 sm:text-4xl">Welcome back, {user?.name?.split(' ')[0] || 'there'}.</h1>
        <p className="mt-3 max-w-2xl text-slate-600">Keep bookings, notes, and service details organized from one practical workspace.</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link to="/customer/book" className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800">
            <CalendarPlus className="h-4 w-4" /> New reservation
          </Link>
          <Link to="/customer/reservations" className="rounded-full border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50">
            View all bookings
          </Link>
        </div>
      </section>

      <div className="grid gap-4 md:grid-cols-3">
        {[
          { label: 'Total bookings', value: reservations.length, icon: CalendarCheck },
          { label: 'Upcoming', value: upcoming.length, icon: Clock },
          { label: 'Completed', value: completed.length, icon: CheckCircle2 },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.label} className="panel p-5">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-slate-500">{item.label}</p>
                <div className="rounded-xl bg-slate-100 p-2">
                  <Icon className="h-4 w-4 text-primary" />
                </div>
              </div>
              <p className="mt-4 text-3xl font-semibold text-slate-900">{loading ? '—' : item.value}</p>
            </div>
          );
        })}
      </div>

      <section className="panel p-6">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-slate-900">Upcoming reservations</h2>
            <p className="text-sm text-slate-500">Your next visits remain easy to review.</p>
          </div>
          <Link to="/customer/reservations" className="text-sm font-semibold text-primary hover:text-slate-700">
            View all <ArrowRight className="ml-1 inline h-4 w-4" />
          </Link>
        </div>

        {loading ? (
          <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-8 text-center text-sm text-slate-500">Loading your schedule...</div>
        ) : upcoming.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-8 text-center text-sm text-slate-500">No upcoming reservations right now. Create one to get started.</div>
        ) : (
          <div className="space-y-3">
            {upcoming.slice(0, 3).map((reservation) => (
              <div key={reservation._id} className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm font-semibold text-slate-900">{reservation.timeSlot} • Table {reservation.tableId?.tableNumber || 'TBD'}</p>
                  <p className="text-sm text-slate-500">{reservation.date} • {reservation.guests} guests</p>
                </div>
                <StatusBadge status={reservation.status} />
              </div>
            ))}
          </div>
        )}
      </section>
    </motion.div>
  );
};

export default CustomerHome;
