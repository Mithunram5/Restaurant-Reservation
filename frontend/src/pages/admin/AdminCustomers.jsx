import { useEffect, useState } from 'react';
import api from '../../utils/api';
import { ShieldCheck, UserRoundCheck, UserX } from 'lucide-react';
import StatusBadge from '../../components/StatusBadge';
import { formatDisplayTime } from '../../utils/time';

const AdminCustomers = () => {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadCustomers = async () => {
    setLoading(true);
    try {
      const response = await api.get('/admin/customers');
      setCustomers(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.error('Failed to load customers', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCustomers();
  }, []);

  const handleRoleToggle = async (customer) => {
    try {
      const nextRole = customer.role === 'admin' ? 'customer' : 'admin';
      await api.patch(`/admin/users/${customer._id}`, { role: nextRole });
      loadCustomers();
    } catch (error) {
      console.error('Failed to update role', error);
    }
  };

  const handleAccessToggle = async (customer) => {
    try {
      await api.patch(`/admin/users/${customer._id}`, { isActive: !customer.isActive });
      loadCustomers();
    } catch (error) {
      console.error('Failed to update access', error);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Customers</h1>
        <p className="mt-1 text-sm text-slate-600">View guest profiles, booking history, and current reservations.</p>
      </div>

      <div className="panel overflow-hidden">
        {loading ? (
          <div className="p-6 text-sm text-slate-500">Loading customers...</div>
        ) : (
          <table className="min-w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3 font-semibold">Customer</th>
                <th className="px-4 py-3 font-semibold">Bookings</th>
                <th className="px-4 py-3 font-semibold">Latest reservation</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {customers.map((customer) => (
                <tr key={customer._id} className="hover:bg-slate-50">
                  <td className="px-4 py-3">
                    <p className="font-medium text-slate-900">{customer.name}</p>
                    <p className="text-xs text-slate-500">{customer.email}</p>
                  </td>
                  <td className="px-4 py-3 text-slate-700">
                    <p>{customer.totalBookings || 0} total</p>
                    <p className="text-xs text-slate-500">{customer.upcomingCount || 0} upcoming</p>
                  </td>
                  <td className="px-4 py-3 text-slate-700">
                    {customer.latestReservation ? (
                      <div>
                        <p>{customer.latestReservation.date} · {formatDisplayTime(customer.latestReservation.timeSlot)}</p>
                        <p className="text-xs text-slate-500">Table {customer.latestReservation.tableId?.tableNumber || 'TBD'} · {customer.latestReservation.guests} guests</p>
                      </div>
                    ) : 'No bookings yet'}
                  </td>
                  <td className="px-4 py-3">
                    {customer.latestReservation ? (
                      <StatusBadge status={customer.latestReservation.status} />
                    ) : (
                      <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">New</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-2">
                      <button onClick={() => handleRoleToggle(customer)} className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100">
                        <ShieldCheck className="h-3.5 w-3.5" /> {customer.role === 'admin' ? 'Demote' : 'Promote'}
                      </button>
                      <button onClick={() => handleAccessToggle(customer)} className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100">
                        {customer.isActive === false ? <UserRoundCheck className="h-3.5 w-3.5" /> : <UserX className="h-3.5 w-3.5" />}
                        {customer.isActive === false ? 'Enable' : 'Restrict'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default AdminCustomers;
