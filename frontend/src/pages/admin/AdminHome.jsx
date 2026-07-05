import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { ArrowRight, CalendarDays, Users2, TrendingUp, RefreshCw, Clock, Save, Sun, Moon, Ban } from 'lucide-react';
import api from '../../utils/api';
import StatusBadge from '../../components/StatusBadge';
import { formatDisplayTime } from '../../utils/time';

const AdminHome = () => {
  const [kpis, setKpis] = useState({ totalReservations: 0, todaysBookings: 0, cancelled: 0, occupancyPercentage: 0 });
  const [reservations, setReservations] = useState([]);
  const [occupancy, setOccupancy] = useState([]);
  const [hoursForm, setHoursForm] = useState({ date: 'default', openTime: '11:00', closeTime: '22:00', isClosed: false });
  const [loading, setLoading] = useState(true);
  const [savingHours, setSavingHours] = useState(false);

  const loadDashboard = async () => {
    setLoading(true);
    try {
      const [kpiResponse, reservationsResponse, occupancyResponse, hoursResponse] = await Promise.all([
        api.get('/admin/kpis'),
        api.get('/admin/reservations'),
        api.get('/admin/tables/occupancy'),
        api.get('/admin/operating-hours'),
      ]);
      setKpis(kpiResponse.data);
      setReservations(Array.isArray(reservationsResponse.data) ? reservationsResponse.data : []);
      setOccupancy(Array.isArray(occupancyResponse.data) ? occupancyResponse.data : []);

      const defaultHours = (hoursResponse.data || []).find((entry) => entry.date === 'default');
      if (defaultHours) {
        setHoursForm({
          date: defaultHours.date,
          openTime: defaultHours.openTime,
          closeTime: defaultHours.closeTime,
          isClosed: defaultHours.isClosed,
        });
      }
    } catch (error) {
      console.error('Failed to load admin dashboard', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const today = new Date().toISOString().split('T')[0];
  const todayReservations = reservations.filter((reservation) => reservation.date === today && reservation.status !== 'Cancelled');
  const occupiedNow = occupancy.filter((table) => table.liveStatus === 'Occupied');

  const lastSevenDays = useMemo(() => {
    const result = [];
    const now = new Date();
    for (let i = 6; i >= 0; i -= 1) {
      const day = new Date(now);
      day.setDate(now.getDate() - i);
      const key = day.toISOString().split('T')[0];
      const count = reservations.filter((reservation) => reservation.date === key && reservation.status !== 'Cancelled').length;
      result.push({ label: day.toLocaleDateString('en-US', { weekday: 'short' }), value: count });
    }
    return result;
  }, [reservations]);

  const maxTrend = Math.max(...lastSevenDays.map((item) => item.value), 1);

  const saveHours = async (event) => {
    event.preventDefault();
    setSavingHours(true);
    try {
      await api.post('/admin/operating-hours', hoursForm);
      toast.success('Restaurant hours updated.');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to save hours.');
    } finally {
      setSavingHours(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Dashboard</h1>
          <p className="mt-1 text-sm text-slate-600">Today&apos;s service at a glance — bookings, occupancy, and hours.</p>
        </div>
        <button onClick={loadDashboard} className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">
          <RefreshCw className="h-4 w-4" /> Refresh
        </button>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        {[
          { label: 'Total reservations', value: kpis.totalReservations, icon: CalendarDays },
          { label: 'Today', value: kpis.todaysBookings, icon: TrendingUp },
          { label: 'Occupancy', value: `${kpis.occupancyPercentage}%`, icon: Users2 },
          { label: 'Occupied now', value: occupiedNow.length, icon: Clock },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.label} className="panel p-5">
              <div className="flex items-center justify-between">
                <p className="text-sm text-slate-500">{item.label}</p>
                <Icon className="h-4 w-4 text-slate-400" />
              </div>
              <p className="mt-3 text-3xl font-semibold text-slate-900">{loading ? '—' : item.value}</p>
            </div>
          );
        })}
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <div className="panel p-6">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-slate-900">Live floor — occupied tables</h2>
              <p className="text-sm text-slate-500">Guests currently seated or booked for today.</p>
            </div>
            <Link to="/admin/tables" className="text-sm font-medium text-slate-700 hover:text-slate-900">
              Manage tables <ArrowRight className="ml-1 inline h-4 w-4" />
            </Link>
          </div>

          {loading ? (
            <p className="text-sm text-slate-500">Loading floor status...</p>
          ) : occupiedNow.length === 0 ? (
            <div className="rounded-lg border border-dashed border-slate-200 bg-slate-50 p-6 text-center text-sm text-slate-500">
              No occupied tables right now.
            </div>
          ) : (
            <div className="space-y-3">
              {occupiedNow.map((table) => (
                <div key={table._id} className="flex items-center justify-between rounded-lg border border-emerald-200 bg-emerald-50/50 px-4 py-3">
                  <div>
                    <p className="font-medium text-slate-900">{table.tableNumber} · {table.zone}</p>
                    <p className="text-sm text-slate-600">
                      {table.reservation?.customerName} · {formatDisplayTime(table.reservation?.timeSlot)} · {table.reservation?.guests} guests
                    </p>
                  </div>
                  <StatusBadge status="Confirmed" />
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="panel p-6">
          <h2 className="text-lg font-semibold text-slate-900">Restaurant hours</h2>
          <p className="mt-1 text-sm text-slate-500">Booking times are generated from open and close times.</p>

          <form onSubmit={saveHours} className="mt-5 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="mb-2 flex items-center gap-2 text-sm font-medium text-slate-700"><Sun className="h-4 w-4 text-amber-500" /> Opens</span>
                <input type="time" className="input" value={hoursForm.openTime} disabled={hoursForm.isClosed} onChange={(event) => setHoursForm({ ...hoursForm, openTime: event.target.value })} />
              </label>
              <label className="block">
                <span className="mb-2 flex items-center gap-2 text-sm font-medium text-slate-700"><Moon className="h-4 w-4 text-indigo-500" /> Closes</span>
                <input type="time" className="input" value={hoursForm.closeTime} disabled={hoursForm.isClosed} onChange={(event) => setHoursForm({ ...hoursForm, closeTime: event.target.value })} />
              </label>
            </div>

            <button
              type="button"
              onClick={() => setHoursForm((current) => ({ ...current, isClosed: !current.isClosed }))}
              className={`flex w-full items-center justify-between rounded-lg border px-4 py-3 text-sm font-medium ${hoursForm.isClosed ? 'border-red-200 bg-red-50 text-red-700' : 'border-slate-200 bg-slate-50 text-slate-700'}`}
            >
              <span className="flex items-center gap-2"><Ban className="h-4 w-4" /> Closed today</span>
              <span>{hoursForm.isClosed ? 'Yes' : 'No'}</span>
            </button>

            <button type="submit" disabled={savingHours} className="btn-primary w-full">
              <Save className="mr-2 h-4 w-4" /> {savingHours ? 'Saving...' : 'Save hours'}
            </button>
          </form>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <div className="panel p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-900">Today&apos;s reservations</h2>
            <Link to="/admin/reservations" className="text-sm font-medium text-slate-700 hover:text-slate-900">
              View all <ArrowRight className="ml-1 inline h-4 w-4" />
            </Link>
          </div>

          {loading ? (
            <p className="text-sm text-slate-500">Loading...</p>
          ) : todayReservations.length === 0 ? (
            <div className="rounded-lg border border-dashed border-slate-200 bg-slate-50 p-6 text-center text-sm text-slate-500">No reservations for today.</div>
          ) : (
            <div className="space-y-3">
              {todayReservations.slice(0, 5).map((reservation) => (
                <div key={reservation._id} className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-4 py-3">
                  <div>
                    <p className="font-medium text-slate-900">{reservation.userId?.name || 'Guest'}</p>
                    <p className="text-sm text-slate-500">{formatDisplayTime(reservation.timeSlot)} · {reservation.tableId?.tableNumber} · {reservation.guests} guests</p>
                  </div>
                  <StatusBadge status={reservation.status} />
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="panel p-6">
          <h2 className="text-lg font-semibold text-slate-900">7-day trend</h2>
          <div className="mt-5 space-y-3">
            {lastSevenDays.map((item) => (
              <div key={item.label} className="flex items-center gap-3">
                <span className="w-10 text-sm text-slate-600">{item.label}</span>
                <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100">
                  <div className="h-full rounded-full bg-primary" style={{ width: `${(item.value / maxTrend) * 100}%` }} />
                </div>
                <span className="w-8 text-right text-sm font-medium text-slate-900">{item.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminHome;
