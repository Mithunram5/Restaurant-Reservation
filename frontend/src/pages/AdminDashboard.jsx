import { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import api from '../utils/api';
import { toast } from 'sonner';
import { LogOut, Search, Calendar, Users, CheckCircle2, XCircle, Settings, LayoutGrid } from 'lucide-react';

const AdminDashboard = () => {
  const { logout } = useContext(AuthContext);
  const [kpis, setKpis] = useState(null);
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterDate, setFilterDate] = useState('');
  const [filterName, setFilterName] = useState('');
  
  // Operating Hours
  const [opHours, setOpHours] = useState({ date: 'default', openTime: '11:00', closeTime: '22:00', isClosed: false });
  
  // Tables
  const [tables, setTables] = useState([]);
  const [newTable, setNewTable] = useState({ tableNumber: '', capacity: 2 });

  useEffect(() => {
    fetchData();
  }, [filterDate, filterName]);

  const fetchData = async () => {
    try {
      const [resKpis, resBookings, resTables] = await Promise.all([
        api.get('/admin/kpis'),
        api.get(`/admin/reservations?date=${filterDate}&name=${filterName}`),
        api.get('/tables')
      ]);
      setKpis(resKpis.data);
      setReservations(resBookings.data);
      setTables(resTables.data);
    } catch (err) {
      toast.error('Failed to fetch dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (id, status) => {
    try {
      await api.put(`/admin/reservations/${id}`, { status });
      toast.success(`Reservation marked as ${status}`);
      fetchData();
    } catch (err) {
      toast.error('Failed to update status');
    }
  };

  const saveOperatingHours = async (e) => {
    e.preventDefault();
    try {
      await api.post('/admin/operating-hours', opHours);
      toast.success('Operating hours updated!');
    } catch (err) {
      toast.error('Failed to update operating hours');
    }
  };

  const addTable = async (e) => {
    e.preventDefault();
    try {
      await api.post('/tables', newTable);
      toast.success('Table added');
      setNewTable({ tableNumber: '', capacity: 2 });
      fetchData();
    } catch (err) {
      toast.error('Failed to add table');
    }
  };

  const deleteTable = async (id) => {
    if(window.confirm('Are you sure you want to remove this table?')) {
      try {
        await api.delete(`/tables/${id}`);
        toast.success('Table removed');
        fetchData();
      } catch (err) {
        toast.error('Failed to remove table');
      }
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Confirmed': return 'bg-green-100 text-green-800';
      case 'Pending': return 'bg-yellow-100 text-yellow-800';
      case 'Cancelled': return 'bg-red-100 text-red-800';
      case 'Completed': return 'bg-blue-100 text-blue-800';
      case 'No-Show': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-indigo-900 text-white border-b border-indigo-800 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <h1 className="text-xl font-bold flex items-center gap-2">
            <LayoutGrid className="w-6 h-6" /> Admin Portal
          </h1>
          <button onClick={logout} className="p-2 hover:bg-indigo-800 rounded-full transition-colors">
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        
        {/* KPIs */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <KpiCard title="Total Reservations" value={kpis?.totalReservations || 0} icon={<Users className="text-blue-500" />} />
          <KpiCard title="Today's Bookings" value={kpis?.todaysBookings || 0} icon={<Calendar className="text-green-500" />} />
          <KpiCard title="Occupancy %" value={`${kpis?.occupancyPercentage || 0}%`} icon={<CheckCircle2 className="text-purple-500" />} />
          <KpiCard title="Cancellations" value={kpis?.cancelled || 0} icon={<XCircle className="text-red-500" />} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Main List */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
              <div className="flex flex-col sm:flex-row justify-between items-center mb-6 gap-4">
                <h2 className="text-xl font-bold text-gray-900">Reservations</h2>
                <div className="flex items-center gap-3 w-full sm:w-auto">
                  <div className="relative flex-1 sm:w-48">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input 
                      type="text" placeholder="Search customer..."
                      className="w-full pl-9 pr-4 py-2 text-sm bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary outline-none"
                      value={filterName} onChange={(e) => setFilterName(e.target.value)}
                    />
                  </div>
                  <input 
                    type="date" 
                    className="flex-1 sm:w-auto px-4 py-2 text-sm bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary outline-none"
                    value={filterDate} onChange={(e) => setFilterDate(e.target.value)}
                  />
                </div>
              </div>

              {loading ? (
                <div className="space-y-4">
                  {[1, 2, 3].map(i => <div key={i} className="h-20 bg-gray-100 rounded-xl animate-pulse"></div>)}
                </div>
              ) : reservations.length === 0 ? (
                <div className="text-center py-8 text-gray-500">No reservations found.</div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="text-xs text-gray-500 uppercase bg-gray-50">
                      <tr>
                        <th className="px-4 py-3 rounded-tl-lg">Customer & History</th>
                        <th className="px-4 py-3">Date & Time</th>
                        <th className="px-4 py-3">Table/Guests</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="px-4 py-3 rounded-tr-lg">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {reservations.map(res => (
                        <tr key={res._id} className="border-b border-gray-100 hover:bg-gray-50">
                          <td className="px-4 py-3">
                            <div className="font-medium text-gray-900">{res.userId?.name}</div>
                            <div className="text-xs text-gray-500 mt-0.5">
                              Visits: {res.userId?.history?.totalVisits || 0} | No-Shows: {res.userId?.history?.noShows || 0}
                            </div>
                          </td>
                          <td className="px-4 py-3">{res.date} <br/><span className="text-gray-500">at {res.timeSlot}</span></td>
                          <td className="px-4 py-3">T{res.tableId?.tableNumber} <span className="text-gray-500">({res.guests} pax)</span></td>
                          <td className="px-4 py-3">
                            <span className={`px-2 py-1 rounded-full text-xs font-semibold ${getStatusColor(res.status)}`}>
                              {res.status}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <select 
                              className="bg-white border border-gray-200 text-gray-700 text-xs rounded-md focus:ring-primary focus:border-primary block w-full p-1.5"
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
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            
            {/* Operating Hours Settings */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
              <h2 className="text-lg font-bold mb-4 flex items-center gap-2"><Settings className="w-5 h-5 text-gray-500" /> Operating Hours</h2>
              <form onSubmit={saveOperatingHours} className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Date (or 'default')</label>
                  <input type="text" value={opHours.date} onChange={e => setOpHours({...opHours, date: e.target.value})} className="w-full px-3 py-2 text-sm bg-gray-50 border border-gray-200 rounded-lg outline-none" required />
                </div>
                <div className="flex gap-2">
                  <div className="flex-1">
                    <label className="block text-xs font-medium text-gray-700 mb-1">Open</label>
                    <input type="time" value={opHours.openTime} onChange={e => setOpHours({...opHours, openTime: e.target.value})} className="w-full px-3 py-2 text-sm bg-gray-50 border border-gray-200 rounded-lg outline-none" required />
                  </div>
                  <div className="flex-1">
                    <label className="block text-xs font-medium text-gray-700 mb-1">Close</label>
                    <input type="time" value={opHours.closeTime} onChange={e => setOpHours({...opHours, closeTime: e.target.value})} className="w-full px-3 py-2 text-sm bg-gray-50 border border-gray-200 rounded-lg outline-none" required />
                  </div>
                </div>
                <label className="flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={opHours.isClosed} onChange={e => setOpHours({...opHours, isClosed: e.target.checked})} className="rounded text-primary focus:ring-primary" />
                  Mark as Closed
                </label>
                <button type="submit" className="w-full py-2 bg-gray-900 hover:bg-gray-800 text-white text-sm font-medium rounded-lg transition-colors">Save Hours</button>
              </form>
            </div>

            {/* Table Management */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
              <h2 className="text-lg font-bold mb-4">Manage Tables</h2>
              <form onSubmit={addTable} className="flex gap-2 mb-4">
                <input type="text" placeholder="Table #" value={newTable.tableNumber} onChange={e => setNewTable({...newTable, tableNumber: e.target.value})} className="w-1/2 px-3 py-2 text-sm bg-gray-50 border border-gray-200 rounded-lg outline-none" required />
                <input type="number" placeholder="Cap" value={newTable.capacity} onChange={e => setNewTable({...newTable, capacity: parseInt(e.target.value)})} className="w-1/4 px-3 py-2 text-sm bg-gray-50 border border-gray-200 rounded-lg outline-none" required />
                <button type="submit" className="w-1/4 bg-primary text-white text-sm rounded-lg hover:bg-indigo-600 transition-colors">Add</button>
              </form>
              <div className="space-y-2 max-h-48 overflow-y-auto pr-2">
                {tables.map(t => (
                  <div key={t._id} className="flex items-center justify-between p-2 bg-gray-50 rounded-lg text-sm border border-gray-100">
                    <span className="font-medium text-gray-700">T{t.tableNumber} <span className="text-gray-400 font-normal">({t.capacity} pax)</span></span>
                    <button onClick={() => deleteTable(t._id)} className="text-red-500 hover:bg-red-50 p-1 rounded"><Trash2 className="w-4 h-4" /></button>
                  </div>
                ))}
              </div>
            </div>

          </div>
        </div>
      </main>
    </div>
  );
};

const KpiCard = ({ title, value, icon }) => (
  <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4">
    <div className="p-3 bg-gray-50 rounded-xl">{icon}</div>
    <div>
      <p className="text-sm text-gray-500 font-medium">{title}</p>
      <h3 className="text-2xl font-bold text-gray-900">{value}</h3>
    </div>
  </div>
);

export default AdminDashboard;
