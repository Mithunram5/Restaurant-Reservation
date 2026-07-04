import { useEffect, useState } from 'react';
import api from '../../utils/api';
import { ShieldCheck, UserRoundCheck, UserX } from 'lucide-react';

const AdminCustomers = () => {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadCustomers = async () => {
    setLoading(true);
    try {
      const response = await api.get('/admin/users');
      setCustomers(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.error('Failed to load users', error);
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
        <h1 className="text-3xl font-semibold text-slate-900">Customers</h1>
        <p className="mt-1 text-sm text-slate-600">Manage guest access, admin permissions, and account restrictions from one place.</p>
      </div>

      <div className="panel overflow-hidden">
        {loading ? (
          <div className="p-6 text-sm text-slate-500">Loading guest accounts...</div>
        ) : (
          <table className="min-w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th className="px-4 py-3 font-semibold">Guest</th>
                <th className="px-4 py-3 font-semibold">Role</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {customers.map((customer) => (
                <tr key={customer._id} className="hover:bg-slate-50">
                  <td className="px-4 py-3">
                    <p className="font-semibold text-slate-900">{customer.name}</p>
                    <p className="text-xs text-slate-500">{customer.email}</p>
                  </td>
                  <td className="px-4 py-3 text-slate-700">{customer.role === 'admin' ? 'Administrator' : 'Customer'}</td>
                  <td className="px-4 py-3">
                    <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${customer.isActive === false ? 'bg-red-50 text-red-700' : 'bg-emerald-50 text-emerald-700'}`}>
                      {customer.isActive === false ? 'Restricted' : 'Active'}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-2">
                      <button onClick={() => handleRoleToggle(customer)} className="inline-flex items-center gap-1 rounded-full border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100">
                        <ShieldCheck className="h-4 w-4" /> {customer.role === 'admin' ? 'Demote' : 'Promote'}
                      </button>
                      <button onClick={() => handleAccessToggle(customer)} className="inline-flex items-center gap-1 rounded-full border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100">
                        {customer.isActive === false ? <UserRoundCheck className="h-4 w-4" /> : <UserX className="h-4 w-4" />} {customer.isActive === false ? 'Enable' : 'Restrict'}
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
