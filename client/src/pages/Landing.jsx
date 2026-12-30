
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import FederationDiagram from '../components/FederationDiagram.jsx';

const STEPS = [
  {
    title: 'Train where the data lives',
    body: 'Each hospital trains the shared model on its own patients, inside its own servers.',
  },
  {
    title: 'Send numbers, not records',
    body: 'Only the change in model weights leaves the hospital, clipped and blurred with noise so no single patient can be traced.',
  },
  {
    title: 'Average into one model',
    body: 'The aggregator combines updates, weighting each hospital by how many patients it trained on.',
  },
  {
    title: 'Write it on the ledger',
    body: 'Every round, consent change and record request is hashed into a block. Editing any of them later breaks the chain.',
  },
];

const PROBLEMS = [
  {
    number: '01',
    title: 'Data sits in silos',
    body: 'A rural clinic sees too few cardiac cases to train a good model on its own, and a city hospital sees a different population.',
  },
  {
    number: '02',
    title: 'Sharing records is risky',
    body: 'Pooling patient files in one place creates a single target for leaks, and needs consent that is hard to track.',
  },
  {
    number: '03',
    title: 'Nobody can check the history',
    body: 'When a model or a permission changes, there is usually no tamper-proof record of who did what.',
  },
];

const FEATURES = [
  {
    number: '01',
    title: 'Federated training',
    body: 'Pick one of four diseases, run rounds live, and watch accuracy trade against privacy.',
  },
  {
    number: '02',
    title: 'Ledger explorer',
    body: 'Inspect every block, then edit one and see validation fail at exactly that block.',
  },
  {
    number: '03',
    title: 'Patient consent',
    body: 'Opt in or out of research and choose which hospitals may see your record.',
  },
  {
    number: '04',
    title: 'Record access',
    body: 'Request a record as another hospital. Consent on the ledger grants or denies it.',
  },
];

export default function Landing() {
  return (
    <div className="min-h-screen overflow-hidden bg-[#F7F9FC] text-ink">

      {/* Navigation */}
      <header className="relative z-10 border-b border-slate-200/70 bg-white/90">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 lg:px-10">
          <Link to="/" className="flex items-center gap-3">
            <img src="/favicon.svg" alt="" className="h-9 w-9" />
            <div>
              <span className="block text-lg font-extrabold tracking-tight text-slate-900">
                MedChain-FL
              </span>
              <span className="hidden text-[10px] font-medium tracking-wider text-slate-400 sm:block">
                SECURE HEALTHCARE COLLABORATION
              </span>
            </div>
          </Link>

          <nav className="flex items-center gap-4 sm:gap-7">
            <Link
              to="/console/about"
              className="hidden text-sm font-semibold text-slate-500 transition hover:text-blue-600 sm:inline"
            >
              About project
            </Link>

            <Link
              to="/console"
              className="rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 sm:px-5"
            >
              Open Console
              <span className="ml-2">→</span>
            </Link>
          </nav>
        </div>
      </header>

      {/* Hero */}
      <main>
        <section className="relative">
          <div className="pointer-events-none absolute -right-40 -top-40 h-[500px] w-[500px] rounded-full bg-blue-100/60 blur-3xl" />
          <div className="pointer-events-none absolute -left-40 top-40 h-[350px] w-[350px] rounded-full bg-cyan-100/50 blur-3xl" />

          <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 py-16 lg:grid-cols-[0.95fr_1.05fr] lg:px-10 lg:py-24">

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55 }}
            >
              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-white px-3.5 py-2 text-xs font-semibold text-blue-700 shadow-sm">
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                Privacy-first healthcare intelligence
              </div>

              <h1 className="max-w-2xl text-[2.65rem] font-extrabold leading-[1.1] tracking-tight text-slate-900 sm:text-[3.5rem] lg:text-[3.8rem]">
                Smarter healthcare.
                <span className="block text-blue-600">
                  Stronger privacy.
                </span>
              </h1>

              <p className="mt-6 max-w-xl text-base leading-8 text-slate-500 sm:text-lg">
                Four hospitals train shared disease prediction models without
                exchanging patient records. Powered by federated learning,
                differential privacy and blockchain technology.
              </p>

              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  to="/console/training"
                  className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:-translate-y-0.5 hover:bg-blue-700"
                >
                  Explore Federated Training
                  <span>→</span>
                </Link>

                <Link
                  to="/console/about"
                  className="rounded-xl border border-slate-200 bg-white px-6 py-3.5 text-sm font-semibold text-slate-700 transition hover:border-blue-200 hover:bg-blue-50"
                >
                  Discover the Project
                </Link>
              </div>

              <div className="mt-10 flex flex-wrap gap-x-7 gap-y-4 border-t border-slate-200 pt-6">
                {[
                  ['04', 'Disease models'],
                  ['04', 'Hospitals'],
                  ['1,680', 'Synthetic patients'],
                ].map(([value, label]) => (
                  <div key={label}>
                    <p className="text-xl font-extrabold text-slate-900">{value}</p>
                    <p className="mt-0.5 text-xs text-slate-500">{label}</p>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Federation diagram */}
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2, duration: 0.65 }}
              className="relative"
            >
              <div className="absolute -inset-3 rounded-[2rem] bg-gradient-to-br from-blue-200/40 to-cyan-100/40 blur-xl" />

              <div className="relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-4 shadow-xl shadow-slate-200/60 sm:p-6">
                <div className="mb-5 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-bold text-slate-900">
                      Federated Network
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      Collaborative model training
                    </p>
                  </div>
                  <span className="rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700">
                    ● Network active
                  </span>
                </div>

                <FederationDiagram running blocks={6} />

                <div className="mt-5 grid grid-cols-3 gap-2 border-t border-slate-100 pt-5 text-center">
                  <div>
                    <p className="text-lg font-bold text-slate-900">4</p>
                    <p className="text-[10px] text-slate-400 sm:text-xs">Hospitals</p>
                  </div>
                  <div>
                    <p className="text-lg font-bold text-slate-900">4</p>
                    <p className="text-[10px] text-slate-400 sm:text-xs">AI Models</p>
                  </div>
                  <div>
                    <p className="text-lg font-bold text-emerald-600">100%</p>
                    <p className="text-[10px] text-slate-400 sm:text-xs">Local Data</p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Problems */}
        <section className="border-y border-slate-200 bg-white">
          <div className="mx-auto max-w-7xl px-5 py-16 lg:px-10">
            <div className="mb-10 max-w-2xl">
              <p className="mb-2 text-xs font-bold uppercase tracking-[0.16em] text-blue-600">
                The challenge
              </p>
              <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                Why healthcare needs a different approach
              </h2>
              <p className="mt-3 text-sm leading-7 text-slate-500">
                Healthcare institutions have valuable data, but sharing it
                creates challenges around privacy, security and trust.
              </p>
            </div>

            <div className="grid gap-5 md:grid-cols-3">
              {PROBLEMS.map((problem) => (
                <div
                  key={problem.number}
                  className="rounded-2xl border border-slate-200 bg-[#FAFBFD] p-6 transition hover:-translate-y-1 hover:border-blue-200 hover:shadow-lg hover:shadow-slate-200/50"
                >
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-sm font-bold text-blue-600">
                    {problem.number}
                  </span>
                  <h3 className="mt-5 text-lg font-bold text-slate-900">
                    {problem.title}
                  </h3>
                  <p className="mt-3 text-sm leading-7 text-slate-500">
                    {problem.body}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* How it works */}
        <section className="mx-auto max-w-7xl px-5 py-16 lg:px-10 lg:py-20">
          <div className="max-w-2xl">
            <p className="mb-2 text-xs font-bold uppercase tracking-[0.16em] text-blue-600">
              The workflow
            </p>
            <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              How federated learning works
            </h2>
            <p className="mt-3 text-sm leading-7 text-slate-500">
              A collaborative training process where hospitals contribute
              knowledge without sharing sensitive patient information.
            </p>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((step, index) => (
              <div
                key={step.title}
                className="relative rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div className="mb-5 flex items-center justify-between">
                  <span className="text-3xl font-extrabold text-blue-100">
                    0{index + 1}
                  </span>
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-50 text-sm font-bold text-blue-600">
                    {index + 1}
                  </span>
                </div>

                <h3 className="text-base font-bold leading-snug text-slate-900">
                  {step.title}
                </h3>
                <p className="mt-3 text-sm leading-7 text-slate-500">
                  {step.body}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Console features */}
        <section className="relative overflow-hidden bg-[#101D35] text-white">
          <div className="pointer-events-none absolute -right-32 -top-40 h-96 w-96 rounded-full bg-blue-500/10 blur-3xl" />

          <div className="relative mx-auto grid max-w-7xl gap-12 px-5 py-16 lg:grid-cols-[0.8fr_1.2fr] lg:px-10 lg:py-20">
            <div>
              <p className="mb-3 text-xs font-bold uppercase tracking-[0.16em] text-cyan-300">
                Explore the platform
              </p>
              <h2 className="text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">
                One console.
                <span className="block text-cyan-300">
                  Multiple perspectives.
                </span>
              </h2>
              <p className="mt-5 max-w-md text-sm leading-7 text-slate-300">
                Switch between the admin, a doctor, a patient and a regulator
                from the top bar to see what each one is allowed to do.
              </p>

              <Link
                to="/console"
                className="mt-8 inline-flex items-center gap-2 rounded-xl bg-blue-500 px-6 py-3 font-semibold text-white transition hover:bg-blue-400"
              >
                Open the Console
                <span>→</span>
              </Link>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {FEATURES.map((feature) => (
                <div
                  key={feature.number}
                  className="rounded-2xl border border-white/10 bg-white/[0.05] p-5 transition hover:border-cyan-300/40 hover:bg-white/[0.08]"
                >
                  <span className="text-xs font-bold tracking-wider text-cyan-300">
                    MODULE {feature.number}
                  </span>
                  <h3 className="mt-3 font-bold text-white">{feature.title}</h3>
                  <p className="mt-2 text-sm leading-7 text-slate-300">
                    {feature.body}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-5 py-7 text-xs text-slate-400 sm:flex-row sm:items-center sm:justify-between lg:px-10">
          <div className="max-w-2xl leading-relaxed">
            Design and implementation of a privacy-preserving AI healthcare
            data sharing framework using blockchain and federated learning.
          </div>
          <div className="shrink-0 font-medium">
            All patient data is synthetic.
          </div>
        </div>
      </footer>
    </div>
  );
}
