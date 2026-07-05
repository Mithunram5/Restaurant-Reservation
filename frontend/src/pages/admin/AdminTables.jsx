import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../utils/api';
import { toast } from 'sonner';
import { Plus, Trash2 } from 'lucide-react';
import { formatDisplayTime } from '../../utils/time';

const emptyForm = { tableNumber: '', capacity: 2, zone: 'Main Hall', status: 'Active' };

const AdminTables = () => {
  const [tables, setTables] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [occupancy, setOccupancy] = useState([]);

  const loadTables = async () => {
    try {
      const [tablesResponse, occupancyResponse] = await Promise.all([
        api.get('/tables', { params: { all: 'true' } }),
        api.get('/admin/tables/occupancy'),
      ]);
      setTables(Array.isArray(tablesResponse.data) ? tablesResponse.data : []);
      setOccupancy(Array.isArray(occupancyResponse.data) ? occupancyResponse.data : []);
    } catch (error) {
      console.error('Failed to load tables', error);
    }
  };

  useEffect(() => {
    loadTables();
    const interval = setInterval(loadTables, 30000);
    return () => clearInterval(interval);
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();
    try {
      await api.post('/tables', {
        tableNumber: form.tableNumber.trim(),
        capacity: Number(form.capacity),
        zone: form.zone.trim(),
        status: form.status,
      });
      setForm(emptyForm);
      toast.success('Table added.');
      loadTables();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to add table.');
    }
  };

  const handleStatusChange = async (table, status) => {
    try {
      await api.put(`/tables/${table._id}`, { status });
      loadTables();
    } catch (error) {
      toast.error('Failed to update table status.');
    }
  };

  const handleDelete = async (table) => {
    try {
      await api.delete(`/tables/${table._id}`);
      toast.success('Table removed.');
      loadTables();
    } catch (error) {
      toast.error('Failed to remove table.');
    }
  };

  const getLiveStatus = (tableId) => occupancy.find((entry) => entry._id === tableId);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Tables</h1>
        <p className="mt-1 text-sm text-slate-600">Manage the restaurant&apos;s floor plan.</p>
      </div>

      <div className="panel p-5">
        <form onSubmit={handleSubmit} className="grid gap-4 md:grid-cols-[1fr_1fr_1fr_auto] md:items-end">
          <label className="block">
            <span className="mb-2 block text-xs font-semibold uppercase tracking-wide text-slate-500">Table number</span>
            <input required className="input" placeholder="T11" value={form.tableNumber} onChange={(event) => setForm({ ...form, tableNumber: event.target.value })} />
          </label>
          <label className="block">
            <span className="mb-2 block text-xs font-semibold uppercase tracking-wide text-slate-500">Capacity</span>
            <select className="input" value={form.capacity} onChange={(event) => setForm({ ...form, capacity: Number(event.target.value) })}>
              {[2, 4, 6, 8, 10, 12].map((capacity) => <option key={capacity} value={capacity}>{capacity} seats</option>)}
            </select>
          </label>
          <label className="block">
            <span className="mb-2 block text-xs font-semibold uppercase tracking-wide text-slate-500">Location</span>
            <input className="input" placeholder="Patio" value={form.zone} onChange={(event) => setForm({ ...form, zone: event.target.value })} />
          </label>
          <button type="submit" className="btn-primary whitespace-nowrap">
            <Plus className="mr-2 h-4 w-4" /> Add table
          </button>
        </form>
      </div>

      <div className="panel overflow-hidden">
        <table className="min-w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-4 py-3 font-semibold">Number</th>
              <th className="px-4 py-3 font-semibold">Capacity</th>
              <th className="px-4 py-3 font-semibold">Location</th>
              <th className="px-4 py-3 font-semibold">Status</th>
              <th className="px-4 py-3 font-semibold">Guest</th>
              <th className="px-4 py-3 font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {tables.filter((table) => table.isActive !== false).map((table) => {
              const live = getLiveStatus(table._id);
              const isOccupied = live?.liveStatus === 'Occupied';
              return (
                <tr key={table._id} className={isOccupied ? 'bg-emerald-50/40' : ''}>
                  <td className="px-4 py-3 font-medium text-slate-900">{table.tableNumber}</td>
                  <td className="px-4 py-3 text-slate-700">{table.capacity}</td>
                  <td className="px-4 py-3 text-slate-700">{table.zone}</td>
                  <td className="px-4 py-3">
                    <select
                      className="input py-1.5"
                      value={isOccupied ? 'Occupied' : table.status}
                      disabled={isOccupied}
                      onChange={(event) => handleStatusChange(table, event.target.value)}
                    >
                      <option value="Active">Active</option>
                      <option value="Occupied">Occupied</option>
                      <option value="Reserved">Reserved</option>
                      <option value="Blocked">Blocked</option>
                    </select>
                  </td>
                  <td className="px-4 py-3 text-slate-700">
                    {live?.reservation ? (
                      <div>
                        <p className="font-medium text-slate-900">{live.reservation.customerName}</p>
                        <p className="text-xs text-slate-500">{formatDisplayTime(live.reservation.timeSlot)} · {live.reservation.guests} guests</p>
                      </div>
                    ) : '—'}
                  </td>
                  <td className="px-4 py-3">
                    <button onClick={() => handleDelete(table)} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-red-600" title="Remove table">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminTables;
