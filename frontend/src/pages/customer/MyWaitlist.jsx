import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import api from '../../utils/api';
import SkeletonCard from '../../components/SkeletonCard';
import StatusBadge from '../../components/StatusBadge';
import ConfirmDialog from '../../components/ConfirmDialog';
import { Clock, Trash2 } from 'lucide-react';

const MyWaitlist = () => {
  const [waitlist, setWaitlist] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cancelId, setCancelId] = useState(null);

  const fetchWaitlist = async () => {
    try {
      const res = await api.get('/waitlist/my-waitlist');
      setWaitlist(res.data.sort((a,b) => new Date(b.date) - new Date(a.date)));
    } catch (err) {
      toast.error('Failed to load waitlist');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWaitlist();
  }, []);

  const handleCancel = async () => {
    if (!cancelId) return;
    try {
      await api.delete(`/waitlist/${cancelId}`);
      toast.success('Removed from waitlist');
      fetchWaitlist();
    } catch (err) {
      toast.error('Failed to cancel');
    } finally {
      setCancelId(null);
    }
  };

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Waitlist Entries</h1>
      
      {loading ? (
        <div className="space-y-4"><SkeletonCard /><SkeletonCard /></div>
      ) : waitlist.length === 0 ? (
        <div className="bg-white rounded-3xl border border-gray-100 p-16 text-center shadow-sm max-w-2xl mx-auto mt-12">
          <div className="w-20 h-20 bg-purple-50 text-purple-500 rounded-full flex items-center justify-center mx-auto mb-6">
            <Clock className="w-10 h-10" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Your waitlist is empty</h2>
          <p className="text-gray-500">You are not currently waiting for any tables.</p>
        </div>
      ) : (
        <div className="grid gap-4">
          <AnimatePresence>
            {waitlist.map(entry => (
              <motion.div 
                key={entry._id}
                initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
                className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 hover:shadow-md transition-shadow"
              >
                <div>
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="font-bold text-lg text-gray-900">{entry.date}</h3>
                    <StatusBadge status={entry.status} />
                  </div>
                  <div className="text-gray-500 text-sm font-medium">
                    {entry.timeSlot} • {entry.guests} Guests
                  </div>
                  {entry.status === 'Promoted' && (
                    <p className="text-teal-600 text-xs mt-2 font-bold">Good news! A table opened up and you were promoted to a Confirmed reservation.</p>
                  )}
                </div>
                
                {entry.status === 'Waiting' && (
                  <button 
                    onClick={() => setCancelId(entry._id)}
                    className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-red-600 bg-red-50 hover:bg-red-100 rounded-lg transition-colors w-full sm:w-auto justify-center"
                  >
                    <Trash2 className="w-4 h-4" /> Leave Queue
                  </button>
                )}
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      <ConfirmDialog 
        isOpen={!!cancelId}
        title="Leave Waitlist"
        message="Are you sure you want to leave the waitlist for this slot?"
        confirmText="Yes, Leave"
        variant="danger"
        onConfirm={handleCancel}
        onClose={() => setCancelId(null)}
      />
    </motion.div>
  );
};

export default MyWaitlist;
