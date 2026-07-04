import { useEffect, useState } from 'react';
import api from '../../utils/api';
import { Plus, PencilLine, Ban, CheckCircle2 } from 'lucide-react';

const emptyForm = { tableNumber: '', capacity: 2, zone: 'Main Dining', status: 'Available' };

const AdminTables = () => {
  const [tables, setTables] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);

  const loadTables = async () => {
    try {
      const response = await api.get('/tables');
      setTables(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.error('Failed to load tables', error);
    }
  };

  useEffect(() => {
    loadTables();
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();
    try {
      const payload = {
        tableNumber: form.tableNumber.trim(),
        capacity: Number(form.capacity),
        zone: form.zone.trim(),
        status: form.status,
      };

      if (editingId) {
        await api.put(`/tables/${editingId}`, payload);
      } else {
        await api.post('/tables', payload);
      }

      setForm(emptyForm);
      setEditingId(null);
      loadTables();
    } catch (error) {
      console.error('Failed to save table', error);
    }
  };

  const handleEdit = (table) => {
    setEditingId(table._id);
    setForm({ tableNumber: table.tableNumber, capacity: table.capacity, zone: table.zone, status: table.status });
  };

  const handleDisable = async (table) => {
    try {
      await api.delete(`/tables/${table._id}`);
      loadTables();
    } catch (error) {
      console.error('Failed to remove table', error);
    }
  };

  const handleEnable = async (table) => {
    try {
      await api.put(`/tables/${table._id}`, { ...table, isActive: true, status: 'Available' });
      loadTables();
    } catch (error) {
      console.error('Failed to restore table', error);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-semibold text-slate-900">Tables</h1>
          <p className="mt-1 text-sm text-slate-600">Manage the restaurant floor plan, seating capacity, and table availability.</p>
        </div>
      </div>

      <div className="panel p-5">
        <form onSubmit={handleSubmit} className="grid gap-4 md:grid-cols-4">
          <label className="block text-sm text-slate-600">
            <span className="mb-2 block font-semibold text-slate-700">Table number</span>
            <input required className="input" value={form.tableNumber} onChange={(event) => setForm({ ...form, tableNumber: event.target.value })} />
          </label>
          <label className="block text-sm text-slate-600">
            <span className="mb-2 block font-semibold text-slate-700">Capacity</span>
            <select className="input" value={form.capacity} onChange={(event) => setForm({ ...form, capacity: Number(event.target.value) })}>
              {[2, 4, 6, 8, 10, 12].map((capacity) => <option key={capacity} value={capacity}>{capacity} seats</option>)}
            </select>
          </label>
          <label className="block text-sm text-slate-600">
            <span className="mb-2 block font-semibold text-slate-700">Location</span>
            <input className="input" value={form.zone} onChange={(event) => setForm({ ...form, zone: event.target.value })} />
          </label>
          <label className="block text-sm text-slate-600">
            <span className="mb-2 block font-semibold text-slate-700">Status</span>
            <select className="input" value={form.status} onChange={(event) => setForm({ ...form, status: event.target.value })}>
              <option value="Available">Available</option>
              <option value="Reserved">Reserved</option>
              <option value="Seated">Seated</option>
              <option value="Blocked">Blocked</option>
            </select>
          </label>
          <div className="flex items-end gap-2 md:col-span-4">
            <button type="submit" className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800">
              <Plus className="h-4 w-4" /> {editingId ? 'Update table' : 'Add table'}
            </button>
            {editingId ? <button type="button" onClick={() => { setEditingId(null); setForm(emptyForm); }} className="rounded-full border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700">Cancel</button> : null}
          </div>
        </form>
      </div>

      <div className="panel overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th className="px-4 py-3 font-semibold">Table</th>
                <th className="px-4 py-3 font-semibold">Capacity</th>
                <th className="px-4 py-3 font-semibold">Location</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {tables.map((table) => (
                <tr key={table._id || table.tableNumber} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-semibold text-slate-900">Table {table.tableNumber}</td>
                  <td className="px-4 py-3 text-slate-700">{table.capacity} guests</td>
                  <td className="px-4 py-3 text-slate-700">{table.zone}</td>
                  <td className="px-4 py-3">
                    <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${table.isActive === false ? 'bg-red-50 text-red-700' : table.status === 'Available' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-700'}`}>
                      {table.isActive === false ? 'Disabled' : table.status}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-2">
                      <button onClick={() => handleEdit(table)} className="rounded-full border border-slate-200 p-2 text-slate-600 hover:bg-slate-100" title="Edit"><PencilLine className="h-4 w-4" /></button>
                      {table.isActive === false ? (
                        <button onClick={() => handleEnable(table)} className="rounded-full border border-slate-200 p-2 text-emerald-600 hover:bg-emerald-50" title="Enable"><CheckCircle2 className="h-4 w-4" /></button>
                      ) : (
                        <button onClick={() => handleDisable(table)} className="rounded-full border border-slate-200 p-2 text-slate-600 hover:bg-slate-100" title="Disable"><Ban className="h-4 w-4" /></button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminTables;
