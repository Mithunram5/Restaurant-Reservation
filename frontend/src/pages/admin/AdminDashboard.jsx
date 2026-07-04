import React, { useState, useEffect } from 'react';
import api from '../../utils/api';
import { Users, Calendar, CheckSquare, XCircle } from 'lucide-react';

const AdminDashboard = () => {
  const [kpis, setKpis] = useState({
    totalReservations: 0,
    todayBookings: 0,
    availableTables: 0,
    cancelled: 0,
  });

  useEffect(() => {
    const fetchKpis = async () => {
      try {
        const response = await api.get('/admin/kpis');
        if (response.data) {
          setKpis(response.data);
        }
      } catch (error) {
        console.error('Error fetching KPIs', error);
      }
    };
    fetchKpis();
  }, []);

  const stats = [
    { title: 'Total Reservations', value: kpis.totalReservations, icon: Users },
    { title: "Today's Bookings", value: kpis.todayBookings, icon: Calendar },
    { title: 'Available Tables', value: kpis.availableTables, icon: CheckSquare },
    { title: 'Cancelled', value: kpis.cancelled, icon: XCircle },
  ];

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-semibold text-gray-900">Dashboard</h1>
      
      {/* Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, idx) => {
          const Icon = stat.icon;
          return (
            <div key={idx} className="bg-white p-5 border border-gray-200 rounded shadow-sm flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">{stat.title}</p>
                <p className="text-2xl font-semibold text-gray-900 mt-1">{stat.value}</p>
              </div>
              <div className="p-3 bg-gray-50 rounded text-gray-600">
                <Icon size={24} />
              </div>
            </div>
          );
        })}
      </div>

      {/* Charts Area */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
        <div className="bg-white p-5 border border-gray-200 rounded shadow-sm min-h-[300px] flex flex-col">
          <h2 className="text-lg font-medium text-gray-900 mb-4">Reservations by Day</h2>
          <div className="flex-1 bg-gray-50 flex items-center justify-center text-gray-400 text-sm">
            [Chart Placeholder: Reservations over time]
          </div>
        </div>
        <div className="bg-white p-5 border border-gray-200 rounded shadow-sm min-h-[300px] flex flex-col">
          <h2 className="text-lg font-medium text-gray-900 mb-4">Occupancy %</h2>
          <div className="flex-1 bg-gray-50 flex items-center justify-center text-gray-400 text-sm">
            [Chart Placeholder: Occupancy percentage]
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
