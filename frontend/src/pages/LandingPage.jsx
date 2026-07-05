import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, CalendarDays, BarChart3, ShieldCheck, UtensilsCrossed } from 'lucide-react';

const features = [
  { icon: CalendarDays, title: 'Simple booking', description: 'Pick a date, time, and party size. Times follow your restaurant hours.' },
  { icon: BarChart3, title: 'Admin dashboard', description: 'Track reservations, table occupancy, customers, and reports in one place.' },
  { icon: ShieldCheck, title: 'Smart availability', description: 'Past slots are blocked automatically. Completed bookings free up tables.' },
];

const LandingPage = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-white">
              <UtensilsCrossed className="h-4 w-4" />
            </div>
            <span className="text-base font-semibold text-slate-900">Tavola</span>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/login" className="text-sm font-medium text-slate-600 hover:text-slate-900">Sign in</Link>
            <button onClick={() => navigate('/register')} className="btn-primary">Create account</button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-16">
        <section className="grid gap-10 lg:grid-cols-2 lg:items-center">
          <div>
            <h1 className="text-4xl font-semibold tracking-tight text-slate-900 sm:text-5xl">
              Restaurant reservations, simplified.
            </h1>
            <p className="mt-4 text-lg text-slate-600">
              Tavola helps guests book tables and gives your team a clear view of the floor — reservations, customers, and live occupancy.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/register" className="btn-primary px-6 py-3">
                Get started <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
              <Link to="/login" className="rounded-lg border border-slate-200 px-6 py-3 text-sm font-semibold text-slate-700 hover:bg-white">
                Sign in
              </Link>
            </div>
          </div>

          <div className="panel p-6">
            <p className="text-sm font-medium text-slate-900">Demo credentials</p>
            <ul className="mt-3 space-y-2 text-sm text-slate-600">
              <li>Customer: customer@restaurant.com / password123</li>
              <li>Admin: admin@restaurant.com / password123</li>
            </ul>
          </div>
        </section>

        <section className="mt-16 grid gap-4 md:grid-cols-3">
          {features.map((feature) => {
            const Icon = feature.icon;
            return (
              <div key={feature.title} className="panel p-6">
                <Icon className="h-5 w-5 text-slate-700" />
                <h2 className="mt-4 text-base font-semibold text-slate-900">{feature.title}</h2>
                <p className="mt-2 text-sm text-slate-600">{feature.description}</p>
              </div>
            );
          })}
        </section>
      </main>
    </div>
  );
};

export default LandingPage;
