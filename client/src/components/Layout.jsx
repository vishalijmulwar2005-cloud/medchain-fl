
import { NavLink, Outlet, Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { useState } from 'react';
import {
  LayoutDashboard, Building2, BrainCircuit, Blocks,
  ShieldCheck, KeyRound, ClipboardList, Info,
  Menu, X, LogOut, Activity, ChevronDown
} from 'lucide-react';
import { ACTORS, useStore } from '../store/useStore.js';

const NAV = [
  { to: '/console', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/console/hospitals', label: 'Hospitals', icon: Building2 },
  { to: '/console/training', label: 'Federated Training', icon: BrainCircuit },
  { to: '/console/ledger', label: 'Ledger Explorer', icon: Blocks },
  { to: '/console/consent', label: 'Patient Consent', icon: ShieldCheck },
  { to: '/console/access', label: 'Access Requests', icon: KeyRound },
  { to: '/console/audit', label: 'Audit Trail', icon: ClipboardList },
  { to: '/console/about', label: 'About Platform', icon: Info },
];

function Brand({ light = false }) {
  return (
    <Link to="/" className="flex items-center gap-3">
      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 shadow-lg shadow-blue-950/30">
        <ShieldCheck size={23} className="text-white" />
      </div>
      <div>
        <span className={`block text-lg font-bold tracking-tight ${light ? 'text-white' : 'text-slate-900'}`}>
          MedChain-FL
        </span>
        <span className={`block text-[10px] font-semibold uppercase tracking-[0.16em] ${light ? 'text-blue-300' : 'text-slate-400'}`}>
          Healthcare Network
        </span>
      </div>
    </Link>
  );
}

function Nav({ onNavigate }) {
  return (
    <nav className="flex flex-col gap-1.5" aria-label="Main navigation">
      <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-slate-500">
        Workspace
      </p>
      {NAV.map(({ to, label, icon: Icon, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          onClick={onNavigate}
          className={({ isActive }) =>
            `group flex items-center gap-3 rounded-xl px-3.5 py-3 text-[13px] font-medium transition-all duration-200 ${
              isActive
                ? 'bg-blue-600 text-white shadow-lg shadow-blue-950/30'
                : 'text-slate-300 hover:bg-white/[0.07] hover:text-white'
            }`
          }
        >
          <Icon size={18} strokeWidth={2} />
          <span>{label}</span>
        </NavLink>
      ))}
    </nav>
  );
}

function ActorSwitcher() {
  const { actor, setActor } = useStore();

  return (
    <label className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-3 py-2 shadow-sm">
      <div className="hidden h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600 sm:flex">
        <Activity size={17} />
      </div>
      <div className="min-w-0">
        <span className="block text-[10px] font-semibold uppercase tracking-wider text-slate-400">
          Viewing as
        </span>
        <select
          value={actor.id}
          onChange={(e) => setActor(e.target.value)}
          className="max-w-[155px] cursor-pointer border-none bg-transparent text-xs font-bold text-slate-800 outline-none"
        >
          {ACTORS.map((a) => (
            <option key={a.id} value={a.id}>{a.name}</option>
          ))}
        </select>
      </div>
      <ChevronDown size={15} className="text-slate-400" />
    </label>
  );
}

function Toasts() {
  const toasts = useStore((s) => s.toasts);

  return (
    <div className="pointer-events-none fixed bottom-5 right-5 z-50 flex w-80 flex-col gap-2" aria-live="polite">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, x: 40 }}
            className={`pointer-events-auto rounded-xl border px-4 py-3 text-sm shadow-lg ${
              t.tone === 'bad'
                ? 'border-red-200 bg-red-50 text-red-700'
                : 'border-blue-100 bg-white text-slate-800'
            }`}
          >
            {t.message}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

export default function Layout() {
  const [open, setOpen] = useState(false);
  const actor = useStore((s) => s.actor);

  return (
    <div className="min-h-screen bg-[#f5f7fb] lg:grid lg:grid-cols-[260px_minmax(0,1fr)]">

      {/* Desktop Sidebar */}
      <aside className="hidden bg-[#101d35] px-4 py-6 lg:block">
        <div className="sticky top-6 flex min-h-[calc(100vh-3rem)] flex-col gap-9">
          <Brand light />

          <Nav />

          <div className="mt-auto">
            <div className="mb-4 rounded-2xl border border-white/10 bg-white/[0.04] p-4">
              <div className="mb-3 flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
                <span className="text-xs font-semibold text-slate-200">Demo Environment</span>
              </div>
              <p className="text-[11px] leading-relaxed text-slate-400">
                Privacy-preserving healthcare data sharing using blockchain and federated learning.
              </p>
            </div>

            <Link
              to="/"
              className="flex items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-medium text-slate-400 transition hover:bg-white/[0.07] hover:text-white"
            >
              <LogOut size={18} />
              Back to home
            </Link>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="min-w-0">
        <header className="sticky top-0 z-30 flex min-h-[76px] items-center justify-between gap-3 border-b border-slate-200/80 bg-white/95 px-5 py-3 backdrop-blur-xl sm:px-7 lg:px-10">

          <div className="flex min-w-0 items-center gap-3 lg:hidden">
            <button
              onClick={() => setOpen(true)}
              aria-label="Open menu"
              className="rounded-xl border border-slate-200 p-2.5 text-slate-700 transition hover:bg-slate-100"
            >
              <Menu size={20} />
            </button>
            <Brand />
          </div>

          <div className="hidden min-w-0 lg:block">
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-blue-600">
              MedChain-FL Workspace
            </p>
            <p className="mt-1 truncate text-sm font-medium text-slate-500">
              {actor.hint}
            </p>
          </div>

          <ActorSwitcher />
        </header>

        <main className="mx-auto min-h-[calc(100vh-76px)] w-full max-w-[1500px] px-5 py-7 sm:px-7 lg:px-10 lg:py-9">
          <Outlet />
        </main>
      </div>

      {/* Mobile Sidebar */}
      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-sm lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(false)}
          >
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: 'tween', duration: 0.2 }}
              className="flex h-full w-[280px] flex-col gap-8 bg-[#101d35] px-4 py-6 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between">
                <Brand light />
                <button
                  onClick={() => setOpen(false)}
                  aria-label="Close menu"
                  className="rounded-lg p-2 text-white transition hover:bg-white/10"
                >
                  <X size={20} />
                </button>
              </div>

              <Nav onNavigate={() => setOpen(false)} />

              <div className="mt-auto border-t border-white/10 pt-5">
                <p className="text-xs text-slate-400">
                  Demo Environment · Synthetic patient data
                </p>
                <Link
                  to="/"
                  onClick={() => setOpen(false)}
                  className="mt-4 flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-slate-300 hover:bg-white/10"
                >
                  <LogOut size={18} />
                  Back to home
                </Link>
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>

      <Toasts />
    </div>
  );
}