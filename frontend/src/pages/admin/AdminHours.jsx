import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../../utils/api';
import SkeletonCard from '../../components/SkeletonCard';
import { toast } from 'sonner';
import { Clock, Calendar, Save } from 'lucide-react';

const AdminHours = () => {
  const [hours, setHours] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({ date: 'default', openTime: '11:00', closeTime: '22:00', isClosed: false });

  const fetchHours = async () => {
    try {
      const res = await api.get('/admin/operating-hours');
      setHours(res.data.sort((a,b) => a.date === 'default' ? -1 : 1));
    } catch (err) {
      toast.error('Failed to load operating hours');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHours();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/admin/operating-hours', formData);
      toast.success('Operating hours saved!');
      fetchHours();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save hours');
    }
  };

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-8 max-w-5xl mx-auto">
      <h1 className="text-3xl font-bold text-gray-900 mb-6">Operating Hours</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Set Hours Form */}
        <div className="lg:col-span-1">
          <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 sticky top-8">
            <h2 className="text-lg font-bold mb-6 flex items-center gap-2"><Clock className="text-indigo-500 w-5 h-5"/> Configure Hours</h2>
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1.5 uppercase tracking-wider">Target Date</label>
                <div className="relative">
                  <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input 
                    type="text" placeholder="'default' or YYYY-MM-DD" required
                    className="w-full pl-11 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-600 outline-none font-medium"
                    value={formData.date} onChange={e => setFormData({...formData, date: e.target.value})}
                  />
                </div>
                <p className="text-xs text-gray-400 mt-1.5 ml-1">Use 'default' for standard hours.</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1.5 uppercase tracking-wider">Opens At</label>
                  <input 
                    type="time" required disabled={formData.isClosed}
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-600 outline-none font-medium disabled:opacity-50"
                    value={formData.openTime} onChange={e => setFormData({...formData, openTime: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1.5 uppercase tracking-wider">Closes At</label>
                  <input 
                    type="time" required disabled={formData.isClosed}
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-600 outline-none font-medium disabled:opacity-50"
                    value={formData.closeTime} onChange={e => setFormData({...formData, closeTime: e.target.value})}
                  />
                </div>
              </div>

              <label className="flex items-center gap-3 p-4 border border-gray-200 rounded-xl cursor-pointer hover:bg-gray-50 transition-colors">
                <input 
                  type="checkbox" className="w-5 h-5 rounded text-indigo-600 focus:ring-indigo-600"
                  checked={formData.isClosed} onChange={e => setFormData({...formData, isClosed: e.target.checked})}
                />
                <span className="font-semibold text-gray-800">Mark as Closed</span>
              </label>

              <button type="submit" className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl transition-colors shadow-sm flex items-center justify-center gap-2">
                <Save className="w-5 h-5" /> Save Configuration
              </button>
            </form>
          </div>
        </div>

        {/* Existing Configurations */}
        <div className="lg:col-span-2">
          <h2 className="text-xl font-bold text-gray-900 mb-6">Active Configurations</h2>
          {loading ? (
            <div className="space-y-4"><SkeletonCard variant="row"/><SkeletonCard variant="row"/></div>
          ) : hours.length === 0 ? (
            <div className="p-12 text-center text-gray-500 bg-white rounded-3xl border border-gray-100">No configurations found.</div>
          ) : (
            <div className="grid gap-4">
              <AnimatePresence>
                {hours.map(h => (
                  <motion.div 
                    key={h._id}
                    initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}
                    className={`p-6 rounded-3xl border shadow-sm flex flex-col sm:flex-row justify-between sm:items-center gap-4 ${h.date === 'default' ? 'bg-indigo-50 border-indigo-100' : 'bg-white border-gray-100'}`}
                  >
                    <div>
                      <div className="flex items-center gap-3 mb-1">
                        <h3 className={`font-bold text-lg ${h.date === 'default' ? 'text-indigo-900' : 'text-gray-900'}`}>
                          {h.date === 'default' ? 'Global Default Hours' : `Specific Date: ${h.date}`}
                        </h3>
                        {h.isClosed && <span className="px-2 py-0.5 rounded-md text-xs font-bold bg-red-100 text-red-700">CLOSED</span>}
                      </div>
                      <p className={`text-sm font-medium ${h.date === 'default' ? 'text-indigo-600' : 'text-gray-500'}`}>
                        {h.isClosed ? 'Restaurant is closed for this period.' : `Open from ${h.openTime} to ${h.closeTime}`}
                      </p>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}
        </div>

      </div>
    </motion.div>
  );
};

export default AdminHours;
