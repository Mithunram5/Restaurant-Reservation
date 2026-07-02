import { useContext, useEffect, useState } from 'react';
import { AuthContext } from '../../context/AuthContext';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import api from '../../utils/api';
import SkeletonCard from '../../components/SkeletonCard';
import StatusBadge from '../../components/StatusBadge';
import { CalendarPlus, CalendarCheck, CheckCircle2 } from 'lucide-react';

const CustomerHome = () => {
  const { user } = useContext(AuthContext);
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/reservations/my-reservations')
      .then(res => setReservations(res.data))
      .finally(() => setLoading(false));
  }, []);

  const upcoming = reservations.filter(r => r.status === 'Confirmed' && new Date(r.date) >= new Date(new Date().setHours(0,0,0,0)));
  const completed = reservations.filter(r => r.status === 'Completed');

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
      {/* Welcome Card */}
      <div className="bg-indigo-600 text-white rounded-2xl p-8 shadow-lg relative overflow-hidden">
        <div className="relative z-10">
          <h1 className="text-3xl font-bold mb-2">Ready for a great meal, {user?.name}?</h1>
          <p className="text-indigo-100 mb-6 max-w-lg">Book your table now and enjoy a premium dining experience. We're excited to host you!</p>
          <Link to="/customer/book" className="inline-flex items-center gap-2 bg-white text-indigo-600 px-6 py-3 rounded-xl font-bold hover:bg-gray-50 transition-colors shadow-sm">
            <CalendarPlus className="w-5 h-5" /> Quick Book
          </Link>
        </div>
        <div className="absolute -right-20 -bottom-20 w-64 h-64 bg-indigo-500 rounded-full blur-3xl opacity-50"></div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard icon={<CalendarCheck className="text-indigo-500"/>} title="Total Bookings" value={reservations.length} />
        <StatCard icon={<CalendarPlus className="text-emerald-500"/>} title="Upcoming" value={upcoming.length} />
        <StatCard icon={<CheckCircle2 className="text-blue-500"/>} title="Completed" value={completed.length} />
      </div>

      {/* Upcoming List */}
      <div>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-gray-900">Your Upcoming Reservations</h2>
          <Link to="/customer/reservations" className="text-indigo-600 font-medium hover:underline text-sm">View All</Link>
        </div>
        
        {loading ? (
          <div className="space-y-4"><SkeletonCard /><SkeletonCard /></div>
        ) : upcoming.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-100 p-8 text-center shadow-sm">
            <p className="text-gray-500">You have no upcoming reservations.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {upcoming.slice(0, 3).map(res => (
              <div key={res._id} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center justify-between hover:border-indigo-100 transition-colors">
                <div>
                  <div className="flex items-center gap-3 mb-1">
                    <h3 className="font-bold text-lg text-gray-900">{res.date}</h3>
                    <StatusBadge status={res.status} />
                  </div>
                  <p className="text-gray-500 text-sm">{res.timeSlot} • {res.guests} Guests • Table {res.tableId?.tableNumber}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
};

const StatCard = ({ icon, title, value }) => (
  <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4">
    <div className="p-4 bg-gray-50 rounded-xl">{icon}</div>
    <div>
      <p className="text-sm text-gray-500 font-medium">{title}</p>
      <h3 className="text-2xl font-bold text-gray-900">{value}</h3>
    </div>
  </div>
);

export default CustomerHome;
