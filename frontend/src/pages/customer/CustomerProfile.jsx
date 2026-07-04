import { useContext, useEffect, useState } from 'react';
import { AuthContext } from '../../context/AuthContext';
import { Save } from 'lucide-react';
import { toast } from 'sonner';

const CustomerProfile = () => {
  const { user, updateProfile } = useContext(AuthContext);
  const [form, setForm] = useState({ name: '', email: '', phone: '', notes: '' });

  useEffect(() => {
    if (user) {
      setForm({ name: user.name || '', email: user.email || '', phone: user.phone || '', notes: user.notes || '' });
    }
  }, [user]);

  const handleSave = () => {
    updateProfile(form);
    toast.success('Profile updated.');
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-3xl font-semibold text-slate-900">Profile</h1>
        <p className="mt-1 text-sm text-slate-600">Keep your contact details and preferences up to date.</p>
      </div>

      <div className="panel p-6">
        <div className="space-y-4">
          <label className="block">
            <span className="mb-2 block text-sm font-semibold text-slate-700">Name</span>
            <input className="input" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} />
          </label>
          <label className="block">
            <span className="mb-2 block text-sm font-semibold text-slate-700">Email</span>
            <input className="input" type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} />
          </label>
          <label className="block">
            <span className="mb-2 block text-sm font-semibold text-slate-700">Phone</span>
            <input className="input" value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} />
          </label>
          <label className="block">
            <span className="mb-2 block text-sm font-semibold text-slate-700">Preferences</span>
            <textarea rows="4" className="input resize-none" value={form.notes} onChange={(event) => setForm({ ...form, notes: event.target.value })} placeholder="Window seating, allergy note, celebration details..." />
          </label>
        </div>

        <button onClick={handleSave} className="mt-6 inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800">
          <Save className="h-4 w-4" /> Save changes
        </button>
      </div>
    </div>
  );
};

export default CustomerProfile;
