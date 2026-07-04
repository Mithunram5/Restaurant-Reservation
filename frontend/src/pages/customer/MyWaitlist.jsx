import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import api from '../../utils/api';
import SkeletonCard from '../../components/SkeletonCard';
import StatusBadge from '../../components/StatusBadge';
import ConfirmDialog from '../../components/ConfirmDialog';
import { Clock, Users, Calendar, X, CheckCircle2, ListOrdered } from 'lucide-react';

const MyWaitlist = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cancelId, setCancelId] = useState(null);

  const fetch = async () => {
    try {
      const r = await api.get('/waitlist/my-waitlist');
      setItems(r.data.sort((a,b) => b.createdAt > a.createdAt ? 1 : -1));
    } catch { toast.error('Failed to load waitlist'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetch(); }, []);

  const handleCancel = async () => {
    try {
      await api.delete(`/waitlist/${cancelId}`);
      toast.success('Removed from waitlist');
      fetch();
    } catch { toast.error('Failed to remove'); }
    finally { setCancelId(null); }
  };

  const waiting = items.filter(i => i.status === 'Waiting');
  const promoted = items.filter(i => i.status === 'Promoted');

  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }} className="space-y-10 max-w-4xl mx-auto">
      <div className="border-b border-slate-200 pb-6">
        <h1 className="text-3xl font-bold text-slate-900 font-display">Waitlist Queue</h1>
        <p className="text-slate-500 text-base mt-2">You'll be automatically promoted when a table opens up</p>
      </div>

      {loading ? (
        <div className="space-y-4"><SkeletonCard count={2} /></div>
      ) : items.length === 0 ? (
        <div className="bg-white border border-slate-200 border-dashed rounded-3xl p-16 text-center shadow-sm">
          <div className="w-16 h-16 bg-slate-50 border border-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <ListOrdered className="w-8 h-8 text-slate-400" />
          </div>
          <p className="text-slate-900 font-bold text-xl mb-2 font-display">You're not on any waitlist</p>
          <p className="text-slate-500 text-sm">When all tables are full, you can join a waitlist while booking</p>
        </div>
      ) : (
        <>
          {promoted.length > 0 && (
            <section>
              <h2 className="text-xs font-bold text-teal-600 uppercase tracking-widest mb-4 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4" /> Promoted to Reservation
              </h2>
              <div className="space-y-4">
                {promoted.map(item => (
                  <div key={item._id} className="bg-teal-50 border border-teal-200 rounded-2xl p-6 shadow-sm">
                    <div className="flex items-start gap-5">
                      <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-sm border border-teal-100">
                        <CheckCircle2 className="w-6 h-6 text-teal-600" />
                      </div>
                      <div>
                        <p className="text-teal-900 font-bold text-lg mb-1 font-display">Great news! You got a table 🎉</p>
                        <p className="text-teal-700 font-medium">{item.date} at {item.timeSlot} · {item.guests} guests</p>
                        <p className="text-teal-600/80 text-sm mt-1">Check your reservations for confirmation details.</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {waiting.length > 0 && (
            <section>
              <h2 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4 mt-8">Currently Waiting</h2>
              <AnimatePresence mode="popLayout">
                <div className="space-y-4">
                  {waiting.map((item, idx) => (
                    <motion.div key={item._id} layout initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.97 }}
                      className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm hover:shadow-md transition-all group"
                    >
                      <div className="flex items-center justify-between gap-4">
                        <div className="flex items-center gap-5">
                          <div className="w-14 h-14 bg-slate-50 border border-slate-100 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-inner">
                            <span className="text-slate-400 font-black text-xl">#{idx + 1}</span>
                          </div>
                          <div>
                            <div className="flex items-center gap-3 mb-1.5">
                              <span className="text-slate-900 font-bold text-lg font-display">{item.date}</span>
                              <StatusBadge status={item.status} />
                            </div>
                            <div className="flex items-center gap-4 text-slate-500 text-sm font-medium">
                              <span className="flex items-center gap-1.5"><Clock className="w-4 h-4 text-slate-400" />{item.timeSlot}</span>
                              <span className="flex items-center gap-1.5"><Users className="w-4 h-4 text-slate-400" />{item.guests} guests</span>
                            </div>
                          </div>
                        </div>
                        <button onClick={() => setCancelId(item._id)}
                          className="p-2.5 text-slate-400 hover:text-amber-600 hover:bg-amber-50 border border-transparent hover:border-amber-100 rounded-xl transition-all opacity-0 group-hover:opacity-100 shadow-sm">
                          <X className="w-5 h-5" />
                        </button>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </AnimatePresence>
            </section>
          )}
        </>
      )}

      <ConfirmDialog
        isOpen={!!cancelId} title="Leave Waitlist"
        message="Are you sure you want to remove yourself from this waitlist? You'll lose your current queue position."
        confirmText="Leave Queue" cancelText="Stay" variant="warning"
        onConfirm={handleCancel} onClose={() => setCancelId(null)}
      />
    </motion.div>
  );
};

export default MyWaitlist;
