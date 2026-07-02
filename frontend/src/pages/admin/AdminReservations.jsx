import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import api from '../../utils/api';
import SkeletonCard from '../../components/SkeletonCard';
import StatusBadge from '../../components/StatusBadge';
import { toast } from 'sonner';
import { Search, XCircle } from 'lucide-react';

const AdminReservations = () => {
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterDate, setFilterDate] = useState('');
  const [filterName, setFilterName] = useState('');

  const fetchReservations = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/admin/reservations?date=${filterDate}&name=${filterName}`);
      setReservations(res.data);
    } catch (err) {
      toast.error('Failed to load reservations');
    } finally {
      setLoading(false);
    }
  };

  // Debounced fetch
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchReservations();
    }, 300);
    return () => clearTimeout(timer);
  }, [filterDate, filterName]);

  const updateStatus = async (id, status) => {
    try {
      await api.put(`/admin/reservations/${id}`, { status });
      toast.success(`Status updated to ${status}`);
      fetchReservations();
    } catch (err) {
      toast.error('Failed to update status');
    }
  };

  const clearFilters = () => {
    setFilterDate('');
    setFilterName('');
  };

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <h1 className="text-3xl font-bold text-gray-900 mb-6">Manage Reservations</h1>
      
      {/* Filter Bar */}
      <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex flex-col md:flex-row gap-4 items-center">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input 
            type="text" placeholder="Search by customer name..."
            className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-600 outline-none transition-all"
            value={filterName} onChange={(e) => setFilterName(e.target.value)}
          />
        </div>
        <div className="flex-1 w-full flex gap-4">
          <input 
            type="date" 
            className="flex-1 px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-600 outline-none transition-all"
            value={filterDate} onChange={(e) => setFilterDate(e.target.value)}
          />
          <button 
            onClick={clearFilters}
            className="px-6 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold rounded-xl transition-colors flex items-center gap-2"
          >
            <XCircle className="w-5 h-5" /> Clear
          </button>
        </div>
      </div>

      {/* Results Table */}
      <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
        {loading ? (
          <div className="p-6 space-y-4"><SkeletonCard variant="row" /><SkeletonCard variant="row" /><SkeletonCard variant="row" /></div>
        ) : reservations.length === 0 ? (
          <div className="p-16 text-center text-gray-500 font-medium">No reservations match your filters.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-gray-500 uppercase bg-gray-50">
                <tr>
                  <th className="px-6 py-4">Customer Info</th>
                  <th className="px-6 py-4">Booking Time</th>
                  <th className="px-6 py-4">Details</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {reservations.map(res => (
                  <tr key={res._id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-bold text-gray-900">{res.userId?.name}</div>
                      <div className="text-gray-500">{res.userId?.email}</div>
                      <div className="text-xs mt-1 px-2 py-0.5 bg-indigo-50 text-indigo-700 inline-block rounded-md font-semibold">
                        Visits: {res.userId?.history?.totalVisits || 0} • No-Shows: {res.userId?.history?.noShows || 0}
                      </div>
                    </td>
                    <td className="px-6 py-4 font-bold text-gray-800">{res.date} <br/><span className="text-gray-500 font-medium text-xs">{res.timeSlot}</span></td>
                    <td className="px-6 py-4 font-bold text-indigo-600">Table {res.tableId?.tableNumber} <br/><span className="text-gray-500 font-medium text-xs">{res.guests} Guests</span></td>
                    <td className="px-6 py-4"><StatusBadge status={res.status} /></td>
                    <td className="px-6 py-4">
                      <select 
                        className="bg-white border border-gray-200 text-gray-700 text-sm font-semibold rounded-lg focus:ring-2 focus:ring-indigo-600 p-2 outline-none cursor-pointer"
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

export default AdminReservations;
