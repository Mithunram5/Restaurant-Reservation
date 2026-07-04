import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, BarChart3, CalendarDays, ShieldCheck, UtensilsCrossed } from 'lucide-react';

const features = [
  {
    icon: CalendarDays,
    title: 'Fast reservation flow',
    description: 'Guests can book, update, or track a reservation in seconds without leaving the workflow.',
  },
  {
    icon: BarChart3,
    title: 'Live operating insights',
    description: 'Managers see occupancy, pacing, and customer behavior at a glance from one dashboard.',
  },
  {
    icon: ShieldCheck,
    title: 'Reliable service handling',
    description: 'Built-in status tracking and waitlist tools keep service teams organized and responsive.',
  },
];

const LandingPage = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-slate-200 bg-white/80 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-white">
              <UtensilsCrossed className="h-5 w-5" />
            </div>
            <div>
              <p className="text-base font-semibold text-slate-900">ReserveFlow</p>
              <p className="text-sm text-slate-500">Restaurant operations platform</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/login" className="rounded-full px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100">
              Sign in
            </Link>
            <button
              onClick={() => navigate('/register')}
              className="rounded-full bg-primary px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-800"
            >
              Create account
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto flex max-w-7xl flex-col gap-8 px-6 py-12 lg:px-8 lg:py-16">
        <section className="grid gap-8 rounded-3xl border border-slate-200 bg-white p-8 shadow-soft lg:grid-cols-[1.1fr_0.9fr] lg:p-12">
          <div className="flex flex-col justify-center">
            <span className="mb-4 w-fit rounded-full bg-slate-100 px-3 py-1 text-sm font-medium text-slate-700">
              Designed for modern restaurants
            </span>
            <h1 className="text-4xl font-semibold tracking-tight text-slate-900 sm:text-5xl">
              Manage reservations, tables, and service from one calm workspace.
            </h1>
            <p className="mt-4 max-w-xl text-lg text-slate-600">
              Replace scattered admin tools with a fast, professional workflow for bookings, waitlists, reporting, and customer follow-through.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/register" className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800">
                Start free <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/login" className="rounded-full border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50">
                View demo login
              </Link>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-slate-900">Tonight’s floor</p>
                <p className="text-sm text-slate-500">78% occupied • 12 reservations in queue</p>
              </div>
              <div className="rounded-full bg-success/10 px-3 py-1 text-sm font-semibold text-success">Live</div>
            </div>
            <div className="space-y-3">
              {[
                ['Main dining', '6 / 10 tables open'],
                ['Bar seating', '3 / 6 tables open'],
                ['Private room', '1 / 2 tables open'],
              ].map(([label, value]) => (
                <div key={label} className="rounded-xl border border-slate-200 bg-white p-3">
                  <div className="mb-2 flex items-center justify-between text-sm">
                    <span className="font-medium text-slate-700">{label}</span>
                    <span className="text-slate-500">{value}</span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-100">
                    <div className="h-2 rounded-full bg-primary" style={{ width: label === 'Main dining' ? '60%' : label === 'Bar seating' ? '50%' : '50%' }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="grid gap-4 md:grid-cols-3">
          {features.map((feature) => {
            const Icon = feature.icon;
            return (
              <div key={feature.title} className="panel p-6">
                <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100">
                  <Icon className="h-5 w-5 text-primary" />
                </div>
                <h2 className="text-lg font-semibold text-slate-900">{feature.title}</h2>
                <p className="mt-2 text-sm leading-6 text-slate-600">{feature.description}</p>
              </div>
            );
          })}
        </section>

        <section className="grid gap-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-soft lg:grid-cols-[1fr_0.7fr] lg:p-8">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-500">Restaurant overview</p>
            <h2 className="mt-2 text-2xl font-semibold text-slate-900">Built for service teams that need clarity, not clutter.</h2>
            <p className="mt-3 max-w-2xl text-slate-600">
              From guests booking at the last minute to managers reviewing the day’s volume, ReserveFlow keeps every move clear and actionable.
            </p>
          </div>
          <div className="rounded-2xl bg-slate-50 p-5">
            <p className="text-sm font-semibold text-slate-900">Demo access</p>
            <ul className="mt-3 space-y-2 text-sm text-slate-600">
              <li>Customer: customer@restaurant.com / password123</li>
              <li>Admin: admin@restaurant.com / password123</li>
            </ul>
          </div>
        </section>
      </main>
    </div>
  );
};

export default LandingPage;
