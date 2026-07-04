import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../../utils/api';
import { toast } from 'sonner';
import { Clock, Calendar, Save, Sun, Moon, Ban, Sparkles } from 'lucide-react';

const AdminHours = () => {
  const [configs, setConfigs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ date: 'default', openTime: '11:00', closeTime: '22:00', isClosed: false });
  const [saving, setSaving] = useState(false);

  const load = async () => {
    try {
      const response = await api.get('/admin/operating-hours');
      setConfigs((response.data || []).sort((a, b) => (a.date === 'default' ? -1 : 1)));
    } catch {
      toast.error('Failed to load hours');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      await api.post('/admin/operating-hours', form);
      toast.success('Operating hours saved.');
      load();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to save');
    } finally {
      setSaving(false);
    }
  };

  const loadPreset = (config) => setForm({ date: config.date, openTime: config.openTime, closeTime: config.closeTime, isClosed: config.isClosed });

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-semibold text-slate-900">Operating hours</h1>
          <p className="mt-1 text-sm text-slate-600">Set global defaults or tailor hours for special occasions and holidays.</p>
        </div>
        <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-2 text-sm font-semibold text-primary">
          <Sparkles className="h-4 w-4" /> Service planner
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
        <div className="panel p-6">
          <div className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.2em] text-slate-500">
            <Clock className="h-4 w-4 text-primary" /> Configure hours
          </div>

          <form onSubmit={handleSubmit} className="mt-5 space-y-5">
            <label className="block">
              <span className="mb-2 block text-sm font-semibold text-slate-700">Date or preset</span>
              <div className="relative">
                <Calendar className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input type="text" required placeholder="default or YYYY-MM-DD" className="input pl-10" value={form.date} onChange={(event) => setForm({ ...form, date: event.target.value })} />
              </div>
            </label>

            <div className={`space-y-4 transition-opacity ${form.isClosed ? 'opacity-40' : ''}`}>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700"><Sun className="h-4 w-4 text-amber-500" /> Opens</span>
                  <input type="time" className="input" value={form.openTime} onChange={(event) => setForm({ ...form, openTime: event.target.value })} />
                </label>
                <label className="block">
                  <span className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700"><Moon className="h-4 w-4 text-indigo-500" /> Closes</span>
                  <input type="time" className="input" value={form.closeTime} onChange={(event) => setForm({ ...form, closeTime: event.target.value })} />
                </label>
              </div>
            </div>

            <button type="button" onClick={() => setForm((current) => ({ ...current, isClosed: !current.isClosed }))} className={`flex w-full items-center justify-between rounded-2xl border px-4 py-3 text-sm font-semibold transition ${form.isClosed ? 'border-rose-200 bg-rose-50 text-rose-700' : 'border-slate-200 bg-slate-50 text-slate-700'}`}>
              <span className="flex items-center gap-2">
                <Ban className="h-4 w-4" /> Mark as closed
              </span>
              <span className={`rounded-full px-2 py-1 text-xs ${form.isClosed ? 'bg-rose-100 text-rose-700' : 'bg-white text-slate-600'}`}>{form.isClosed ? 'Closed' : 'Open'}</span>
            </button>

            <button type="submit" disabled={saving} className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-70">
              <Save className="h-4 w-4" /> {saving ? 'Saving...' : 'Save configuration'}
            </button>
          </form>
        </div>

        <div className="panel p-6">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-slate-900">Saved configurations</h2>
              <p className="text-sm text-slate-500">Choose a preset to update it quickly.</p>
            </div>
          </div>

          {loading ? (
            <div className="space-y-3">
              {[...Array(3)].map((_, index) => <div key={index} className="h-20 animate-pulse rounded-2xl border border-slate-200 bg-slate-50" />)}
            </div>
          ) : configs.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-8 text-center text-sm text-slate-500">No operating hours have been configured yet.</div>
          ) : (
            <AnimatePresence>
              <div className="space-y-3">
                {configs.map((config) => (
                  <motion.button key={config._id} type="button" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} onClick={() => loadPreset(config)} className={`w-full rounded-2xl border p-4 text-left transition ${config.date === 'default' ? 'border-primary/20 bg-primary/5' : config.isClosed ? 'border-rose-200 bg-rose-50' : 'border-slate-200 bg-white hover:border-slate-300'}`}>
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="font-semibold text-slate-900">{config.date === 'default' ? 'Global default' : config.date}</p>
                        <p className="mt-1 text-sm text-slate-500">{config.isClosed ? 'Restaurant closed' : `${config.openTime} – ${config.closeTime}`}</p>
                      </div>
                      <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${config.isClosed ? 'bg-rose-100 text-rose-700' : 'bg-slate-100 text-slate-700'}`}>
                        {config.isClosed ? 'Closed' : 'Open'}
                      </span>
                    </div>
                  </motion.button>
                ))}
              </div>
            </AnimatePresence>
          )}
        </div>
      </div>
    </motion.div>
  );
};

export default AdminHours;
