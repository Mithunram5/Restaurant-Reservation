import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import api from '../../utils/api';
import ConfirmDialog from '../../components/ConfirmDialog';
import { Calendar, Clock, Users } from 'lucide-react';

const BookTable = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ date: '', timeSlot: '18:00', guests: 2 });
  const [loading, setLoading] = useState(false);
  const [waitlistPrompt, setWaitlistPrompt] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/reservations', formData);
      toast.success('Reservation confirmed!');
      navigate('/customer/reservations');
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to book table';
      if (msg.toLowerCase().includes('waitlist') || msg.toLowerCase().includes('no available')) {
        setWaitlistPrompt(true);
      } else {
        toast.error(msg);
      }
    } finally {
      setLoading(false);
    }
  };

  const joinWaitlist = async () => {
    try {
      await api.post('/waitlist', formData);
      toast.success('Joined waitlist successfully!');
      navigate('/customer/waitlist');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to join waitlist');
    } finally {
      setWaitlistPrompt(false);
    }
  };

  const today = new Date().toISOString().split('T')[0];

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-2xl mx-auto">
      <div className="bg-white p-8 rounded-3xl shadow-xl shadow-indigo-100/50 border border-gray-100">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Book a Table</h1>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Date</label>
            <div className="relative">
              <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input 
                type="date" required min={today}
                className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-600 focus:border-transparent outline-none transition-all font-medium text-gray-900"
                value={formData.date}
                onChange={(e) => setFormData({...formData, date: e.target.value})}
              />
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Time</label>
              <div className="relative">
                <Clock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <select 
                  className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-600 focus:border-transparent outline-none transition-all font-medium text-gray-900"
                  value={formData.timeSlot}
                  onChange={(e) => setFormData({...formData, timeSlot: e.target.value})}
                >
                  {['11:00','12:00','13:00','14:00','18:00','19:00','20:00','21:00'].map(t => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Guests</label>
              <div className="relative">
                <Users className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input 
                  type="number" min="1" max="20" required
                  className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-600 focus:border-transparent outline-none transition-all font-medium text-gray-900"
                  value={formData.guests}
                  onChange={(e) => setFormData({...formData, guests: parseInt(e.target.value)})}
                />
              </div>
            </div>
          </div>

          <button 
            type="submit" disabled={loading}
            className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl shadow-lg shadow-indigo-600/30 transition-all active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed mt-4"
          >
            {loading ? 'Confirming...' : 'Confirm Booking'}
          </button>
        </form>
      </div>

      <ConfirmDialog 
        isOpen={waitlistPrompt}
        title="No Tables Available"
        message="There are no tables available for this time slot. Would you like to join the waitlist?"
        confirmText="Join Waitlist"
        variant="info"
        onConfirm={joinWaitlist}
        onClose={() => setWaitlistPrompt(false)}
      />
    </motion.div>
  );
};

export default BookTable;
