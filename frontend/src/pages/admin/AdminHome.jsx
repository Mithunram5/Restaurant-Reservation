import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import api from '../../utils/api';
import SkeletonCard from '../../components/SkeletonCard';
import StatusBadge from '../../components/StatusBadge';
import { toast } from 'sonner';
import { Users, Calendar, CheckCircle2, XCircle } from 'lucide-react';

const AdminHome = () => {
  const [kpis, setKpis] = useState(null);
  const [recent, setRecent] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      const [kpiRes, recentRes] = await Promise.all([
        api.get('/admin/kpis'),
        api.get('/admin/reservations')
      ]);
      setKpis(kpiRes.data);
      setRecent(recentRes.data.slice(0, 5));
    } catch (err) {
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const updateStatus = async (id, status) => {
    try {
      await api.put(`/admin/reservations/${id}`, { status });
      toast.success(`Marked as ${status}`);
      fetchData();
    } catch (err) {
      toast.error('Failed to update status');
    }
  };

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-6">Admin Overview</h1>
      
      {/* KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {loading ? (
          <><SkeletonCard variant="kpi" /><SkeletonCard variant="kpi" /><SkeletonCard variant="kpi" /><SkeletonCard variant="kpi" /></>
        ) : (
          <>
            <KpiCard icon={<Users className="text-blue-500 w-8 h-8" />} title="Total Reservations" value={kpis?.totalReservations || 0} />
            <KpiCard icon={<Calendar className="text-green-500 w-8 h-8" />} title="Today's Bookings" value={kpis?.todaysBookings || 0} />
            <KpiCard icon={<CheckCircle2 className="text-purple-500 w-8 h-8" />} title="Occupancy" value={`${kpis?.occupancyPercentage || 0}%`} />
            <KpiCard icon={<XCircle className="text-red-500 w-8 h-8" />} title="Cancellations" value={kpis?.cancelled || 0} />
          </>
        )}
      </div>

      {/* Recent Reservations */}
      <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-6 border-b border-gray-100">
          <h2 className="text-xl font-bold text-gray-900">Recent Reservations</h2>
        </div>
        
        {loading ? (
          <div className="p-6 space-y-4"><SkeletonCard variant="row" /><SkeletonCard variant="row" /></div>
        ) : recent.length === 0 ? (
          <div className="p-12 text-center text-gray-500">No reservations found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-gray-500 uppercase bg-gray-50">
                <tr>
                  <th className="px-6 py-4">Customer</th>
                  <th className="px-6 py-4">Date & Time</th>
                  <th className="px-6 py-4">Table</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Quick Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {recent.map(res => (
                  <tr key={res._id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-bold text-gray-900">{res.userId?.name}</div>
                      <div className="text-xs text-gray-500 font-medium">Visits: {res.userId?.history?.totalVisits || 0} | No-Shows: {res.userId?.history?.noShows || 0}</div>
                    </td>
                    <td className="px-6 py-4 font-medium text-gray-700">{res.date} <br/><span className="text-gray-400">{res.timeSlot}</span></td>
                    <td className="px-6 py-4 font-bold text-indigo-600">T{res.tableId?.tableNumber} <span className="text-gray-400 font-medium">({res.guests} pax)</span></td>
                    <td className="px-6 py-4"><StatusBadge status={res.status} /></td>
                    <td className="px-6 py-4">
                      <select 
                        className="bg-white border border-gray-200 text-gray-700 text-xs font-semibold rounded-lg focus:ring-2 focus:ring-indigo-600 p-2 outline-none cursor-pointer"
                        value={res.status}
                        onChange={(e) => updateStatus(res._id, e.target.value)}
                      >
                        <option value="Confirmed">Confirmed</option>
                        <option value="Completed">Completed</option>
                        <option value="Cancelled">Cancelled</option>
                        <option value="No-Show">No-Show</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </motion.div>
  );
};

const KpiCard = ({ title, value, icon }) => (
  <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 flex items-center justify-between">
    <div>
      <p className="text-sm text-gray-500 font-semibold mb-1">{title}</p>
      <h3 className="text-3xl font-black text-gray-900">{value}</h3>
    </div>
    <div className="p-4 bg-gray-50 rounded-2xl">{icon}</div>
  </div>
);

export default AdminHome;
