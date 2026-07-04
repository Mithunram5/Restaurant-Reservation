import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowRight, CalendarDays, Clock3, Users2, TrendingUp, RefreshCw, BarChart3 } from 'lucide-react';
import api from '../../utils/api';
import StatusBadge from '../../components/StatusBadge';

const AdminHome = () => {
  const [kpis, setKpis] = useState({ totalReservations: 0, todaysBookings: 0, cancelled: 0, occupancyPercentage: 0 });
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadDashboard = async () => {
      setLoading(true);
      try {
        const [kpiResponse, reservationsResponse] = await Promise.all([
          api.get('/admin/kpis'),
          api.get('/admin/reservations'),
        ]);
        setKpis(kpiResponse.data);
        setReservations(Array.isArray(reservationsResponse.data) ? reservationsResponse.data : []);
      } catch (error) {
        console.error('Failed to load admin dashboard', error);
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, []);

  const today = new Date().toISOString().split('T')[0];
  const todayReservations = reservations.filter((reservation) => reservation.date === today);

  const lastSevenDays = useMemo(() => {
    const result = [];
    const now = new Date();
    for (let i = 6; i >= 0; i -= 1) {
      const day = new Date(now);
      day.setDate(now.getDate() - i);
      const key = day.toISOString().split('T')[0];
      const count = reservations.filter((reservation) => reservation.date === key).length;
      result.push({ label: day.toLocaleDateString('en-US', { weekday: 'short' }), value: count });
    }
    return result;
  }, [reservations]);

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-semibold text-slate-900">Operations dashboard</h1>
          <p className="mt-1 text-sm text-slate-600">A clear view of today’s bookings, service pace, and guest demand.</p>
        </div>
        <button onClick={() => window.location.reload()} className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">
          <RefreshCw className="h-4 w-4" /> Refresh
        </button>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        {[
          { label: 'Reservations', value: kpis.totalReservations, icon: CalendarDays },
          { label: 'Today confirmed', value: kpis.todaysBookings, icon: TrendingUp },
          { label: 'Occupancy', value: `${kpis.occupancyPercentage}%`, icon: Users2 },
          { label: 'Cancelled', value: kpis.cancelled, icon: Clock3 },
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

      <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <div className="panel p-6">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="text-xl font-semibold text-slate-900">Reservation momentum</h2>
              <p className="text-sm text-slate-500">Real customer demand and the next service window.</p>
            </div>
            <Link to="/admin/reservations" className="text-sm font-semibold text-primary hover:text-slate-700">
              View all <ArrowRight className="ml-1 inline h-4 w-4" />
            </Link>
          </div>

          {loading ? (
            <div className="text-sm text-slate-500">Loading reservations...</div>
          ) : todayReservations.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-8 text-center text-sm text-slate-500">No confirmed reservations for today yet.</div>
          ) : (
            <div className="space-y-3">
              {todayReservations.slice(0, 4).map((reservation) => (
                <div key={reservation._id} className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{reservation.userId?.name || reservation.userId?.email || 'Guest'}</p>
                    <p className="text-sm text-slate-500">{reservation.timeSlot} • Table {reservation.tableId?.tableNumber || 'TBD'} • {reservation.guests} guests</p>
                  </div>
                  <StatusBadge status={reservation.status} />
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="panel p-6">
          <h2 className="text-xl font-semibold text-slate-900">7-day booking trend</h2>
          <div className="mt-6 space-y-3">
            {lastSevenDays.map((item) => (
              <div key={item.label} className="flex items-center gap-3">
                <span className="w-12 text-sm text-slate-600">{item.label}</span>
                <div className="h-3 flex-1 overflow-hidden rounded-full bg-slate-100">
                  <div className="h-full rounded-full bg-primary" style={{ width: `${Math.min(100, item.value * 10)}%` }} />
                </div>
                <span className="w-10 text-right text-sm font-semibold text-slate-900">{item.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="panel p-6">
        <div className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.2em] text-slate-500">
          <BarChart3 className="h-4 w-4 text-primary" /> Weekly signal
        </div>
        <p className="mt-3 text-sm text-slate-600">The dashboard aggregates the last seven days of booking volume to help operations plan staff and inventory.</p>
      </div>
    </motion.div>
  );
};

export default AdminHome;
