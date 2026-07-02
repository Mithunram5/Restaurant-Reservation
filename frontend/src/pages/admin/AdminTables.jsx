import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../../utils/api';
import SkeletonCard from '../../components/SkeletonCard';
import ConfirmDialog from '../../components/ConfirmDialog';
import { toast } from 'sonner';
import { Armchair, Users, Trash2, Plus } from 'lucide-react';

const AdminTables = () => {
  const [tables, setTables] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newTable, setNewTable] = useState({ tableNumber: '', capacity: 2 });
  const [deleteId, setDeleteId] = useState(null);

  const fetchTables = async () => {
    try {
      const res = await api.get('/tables');
      setTables(res.data);
    } catch (err) {
      toast.error('Failed to load tables');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTables();
  }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    try {
      await api.post('/tables', newTable);
      toast.success('Table added successfully');
      setNewTable({ tableNumber: '', capacity: 2 });
      fetchTables();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add table');
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await api.delete(`/tables/${deleteId}`);
      toast.success('Table removed');
      fetchTables();
    } catch (err) {
      toast.error('Failed to remove table');
    } finally {
      setDeleteId(null);
    }
  };

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-6">Restaurant Layout</h1>
      
      {/* Add Table Form */}
      <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 max-w-3xl">
        <h2 className="text-lg font-bold mb-4 flex items-center gap-2"><Plus className="text-indigo-500 w-5 h-5"/> Add New Table</h2>
        <form onSubmit={handleAdd} className="flex flex-col sm:flex-row gap-4 items-end">
          <div className="flex-1 w-full">
            <label className="block text-xs font-semibold text-gray-700 mb-1.5 uppercase tracking-wider">Table Label</label>
            <input 
              type="text" placeholder="e.g. 10 or Window-A" required
              className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-600 outline-none"
              value={newTable.tableNumber} onChange={e => setNewTable({...newTable, tableNumber: e.target.value})}
            />
          </div>
          <div className="flex-1 w-full">
            <label className="block text-xs font-semibold text-gray-700 mb-1.5 uppercase tracking-wider">Seating Capacity</label>
            <div className="relative">
              <Users className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input 
                type="number" min="1" max="20" required
                className="w-full pl-11 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-600 outline-none"
                value={newTable.capacity} onChange={e => setNewTable({...newTable, capacity: parseInt(e.target.value)})}
              />
            </div>
          </div>
          <button type="submit" className="w-full sm:w-auto px-8 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl transition-colors shadow-sm whitespace-nowrap">
            Save Table
          </button>
        </form>
      </div>

      {/* Tables Grid */}
      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          <SkeletonCard variant="kpi"/><SkeletonCard variant="kpi"/>
        </div>
      ) : tables.length === 0 ? (
        <div className="p-12 text-center text-gray-500 bg-white rounded-3xl border border-gray-100">No tables configured. Add one above!</div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
          <AnimatePresence>
            {tables.map(t => (
              <motion.div 
                key={t._id}
                initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }}
                className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 flex flex-col items-center relative group hover:border-indigo-200 hover:shadow-md transition-all"
              >
                <div className="w-16 h-16 bg-indigo-50 rounded-full flex items-center justify-center mb-4 text-indigo-500 group-hover:scale-110 transition-transform">
                  <Armchair className="w-8 h-8" />
                </div>
                <h3 className="font-bold text-xl text-gray-900 mb-1">T{t.tableNumber}</h3>
                <p className="text-gray-500 text-sm font-medium flex items-center gap-1.5"><Users className="w-4 h-4"/> {t.capacity} Seats</p>
                
                <button 
                  onClick={() => setDeleteId(t._id)}
                  className="absolute top-3 right-3 p-2 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      <ConfirmDialog 
        isOpen={!!deleteId}
        title="Remove Table"
        message="Are you sure you want to remove this table? Existing reservations might be affected."
        confirmText="Yes, Remove"
        variant="danger"
        onConfirm={handleDelete}
        onClose={() => setDeleteId(null)}
      />
    </motion.div>
  );
};

export default AdminTables;
