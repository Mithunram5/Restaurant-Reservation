import { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import api from '../utils/api';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'framer-motion';
import { LogOut, Plus, Trash2, Clock, Users, Calendar } from 'lucide-react';

const CustomerDashboard = () => {
  const { user, logout } = useContext(AuthContext);
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({ date: '', timeSlot: '18:00', guests: 2 });
  const [showConfirm, setShowConfirm] = useState(null);

  useEffect(() => {
    fetchReservations();
  }, []);

  const fetchReservations = async () => {
    try {
      const res = await api.get('/reservations/my-reservations');
      setReservations(res.data);
    } catch (err) {
      toast.error('Failed to fetch reservations');
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await api.post('/reservations', formData);
      toast.success('Reservation created successfully!');
      fetchReservations();
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to create reservation';
      toast.error(msg);
      if (msg.includes('Waitlist')) {
        // Optionally prompt to join waitlist
        handleJoinWaitlist();
      }
    }
  };

  const handleJoinWaitlist = async () => {
    if(window.confirm('No tables available. Join the waitlist?')) {
      try {
        await api.post('/waitlist', formData);
        toast.success('Joined waitlist successfully!');
      } catch (err) {
        toast.error(err.response?.data?.message || 'Failed to join waitlist');
      }
    }
  };

  const handleCancel = async (id) => {
    try {
      await api.delete(`/reservations/${id}`);
      toast.success('Reservation cancelled');
      setShowConfirm(null);
      fetchReservations();
    } catch (err) {
      toast.error('Failed to cancel');
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Confirmed': return 'bg-green-100 text-green-800 border-green-200';
      case 'Pending': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'Cancelled': return 'bg-red-100 text-red-800 border-red-200';
      case 'Completed': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'No-Show': return 'bg-gray-100 text-gray-800 border-gray-200';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <nav className="bg-surface border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <h1 className="text-xl font-bold text-gray-900">ReserveTable</h1>
          <div className="flex items-center gap-4">
            <span className="text-gray-600 font-medium">Hello, {user?.name}</span>
            <button 
              onClick={logout}
              className="p-2 text-gray-500 hover:bg-gray-100 rounded-full transition-colors"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col lg:flex-row gap-8">
        
        {/* Reservation Form */}
        <div className="w-full lg:w-1/3">
          <div className="bg-surface p-6 rounded-2xl shadow-sm border border-gray-100 sticky top-24">
            <h2 className="text-lg font-bold mb-6 flex items-center gap-2">
              <Plus className="w-5 h-5 text-primary" /> Book a Table
            </h2>
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input 
                    type="date" 
                    required min={new Date().toISOString().split('T')[0]}
                    className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all"
                    value={formData.date}
                    onChange={(e) => setFormData({...formData, date: e.target.value})}
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Time</label>
                <div className="relative">
                  <Clock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <select 
                    className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all"
                    value={formData.timeSlot}
                    onChange={(e) => setFormData({...formData, timeSlot: e.target.value})}
                  >
                    {['11:00','12:00','13:00','18:00','19:00','20:00','21:00'].map(t => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Guests</label>
                <div className="relative">
                  <Users className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input 
                    type="number" min="1" max="20" required
                    className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all"
                    value={formData.guests}
                    onChange={(e) => setFormData({...formData, guests: parseInt(e.target.value)})}
                  />
                </div>
              </div>
              <button 
                type="submit"
                className="w-full py-2.5 bg-primary hover:bg-indigo-600 text-white font-medium rounded-lg shadow-sm transition-all active:scale-[0.98]"
              >
                Confirm Booking
              </button>
            </form>
          </div>
        </div>

        {/* My Reservations List */}
        <div className="w-full lg:w-2/3">
          <h2 className="text-2xl font-bold mb-6 text-gray-900">My Reservations</h2>
          
          {loading ? (
            <div className="space-y-4">
              {[1, 2, 3].map(i => (
                <div key={i} className="bg-surface p-6 rounded-2xl shadow-sm border border-gray-100 animate-pulse flex justify-between">
                  <div className="space-y-3">
                    <div className="h-5 w-32 bg-gray-200 rounded"></div>
                    <div className="h-4 w-48 bg-gray-200 rounded"></div>
                  </div>
                  <div className="h-8 w-24 bg-gray-200 rounded-full"></div>
                </div>
              ))}
            </div>
          ) : reservations.length === 0 ? (
            <div className="bg-surface rounded-2xl border border-gray-100 p-12 text-center">
              <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
                <Calendar className="w-8 h-8 text-gray-400" />
              </div>
              <h3 className="text-lg font-medium text-gray-900">No reservations yet</h3>
              <p className="text-gray-500 mt-1">Book a table to get started.</p>
            </div>
          ) : (
            <div className="space-y-4">
              <AnimatePresence>
                {reservations.map(res => (
                  <motion.div 
                    key={res._id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="bg-surface p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4 group hover:border-gray-300 transition-colors"
                  >
                    <div>
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="font-semibold text-lg text-gray-900">{res.date}</h3>
                        <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${getStatusColor(res.status)}`}>
                          {res.status}
                        </span>
                      </div>
                      <div className="flex items-center gap-4 text-sm text-gray-500">
                        <span className="flex items-center gap-1"><Clock className="w-4 h-4" /> {res.timeSlot}</span>
                        <span className="flex items-center gap-1"><Users className="w-4 h-4" /> {res.guests} Guests</span>
                        <span className="font-medium text-gray-700">Table {res.tableId?.tableNumber}</span>
                      </div>
                    </div>
                    
                    {res.status !== 'Cancelled' && res.status !== 'Completed' && (
                      <div className="relative">
                        {showConfirm === res._id ? (
                          <div className="flex items-center gap-2">
                            <button 
                              onClick={() => setShowConfirm(null)}
                              className="px-3 py-1.5 text-sm text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                            >
                              Back
                            </button>
                            <button 
                              onClick={() => handleCancel(res._id)}
                              className="px-3 py-1.5 text-sm text-white bg-red-500 hover:bg-red-600 rounded-lg transition-colors shadow-sm"
                            >
                              Confirm
                            </button>
                          </div>
                        ) : (
                          <button 
                            onClick={() => setShowConfirm(res._id)}
                            className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                            title="Cancel Reservation"
                          >
                            <Trash2 className="w-5 h-5" />
                          </button>
                        )}
                      </div>
                    )}
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default CustomerDashboard;
