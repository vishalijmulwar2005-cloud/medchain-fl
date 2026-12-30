
import { PageHeader, Panel } from '../components/ui.jsx';

const LAYERS = [
  ['Data layer', 'Each hospital keeps patient records in its own MongoDB collection. Records carry a pseudonymous ID (a SHA-256 fragment) instead of a name.'],
  ['Learning layer', 'Four logistic regression models (heart disease, type 2 diabetes, stroke and chronic kidney disease), each trained locally with mini-batch gradient descent and combined with Federated Averaging. New diseases are added by registering their features, with no change to the framework.'],
  ['Privacy layer', 'Each update is clipped to a maximum size and Gaussian noise is added before it leaves the hospital (differential privacy). Only consenting patients are used.'],
  ['Trust layer', 'A proof-of-work hash chain records consent, record access, node changes and every training round. Any edit breaks the chain at that block.'],
  ['Application layer', 'An Express REST API and a React console with separate views for the admin, doctors, patients and a regulator.'],
];

const ALGORITHM = [
  'The admin picks a disease; the aggregator sends that disease model’s current global weights to every active hospital.',
  'Each hospital selects training records whose owners have consented to research.',
  'It trains the model locally for E epochs, starting from the global weights.',
  'It computes the update (local weights minus global weights) and clips it to norm C.',
  'It adds Gaussian noise with standard deviation σ·C to every value in the update.',
  'The aggregator averages the updates, weighting each by its number of patients.',
  'The new model is evaluated, fingerprinted with SHA-256, and mined into a ledger block with every hospital’s update fingerprint.',
];

const STACK = [
  ['Frontend', 'React 18, Vite, Tailwind CSS, Framer Motion, Zustand, Recharts'],
  ['Backend', 'Node.js, Express, Mongoose'],
  ['Database', 'MongoDB'],
  ['Blockchain', 'SHA-256 hash chain with proof of work, written from scratch in Node.js'],
  ['Machine learning', 'Logistic regression, FedAvg and the Gaussian mechanism, written from scratch in JavaScript'],
];

const DISEASES = [
  ['Heart disease', 'Age, BMI, systolic BP, cholesterol, fasting glucose, smoking'],
  ['Type 2 diabetes', 'Age, BMI, fasting glucose, fasting insulin, family history, systolic BP'],
  ['Stroke', 'Age, hypertension, existing heart disease, fasting glucose, BMI, smoking'],
  ['Chronic kidney disease', 'Age, systolic BP, serum creatinine, haemoglobin, urine albumin, diabetes'],
];

const OBJECTIVES = [
  'Train shared prediction models for several diseases across institutions without centralising patient data.',
  'Protect individual patients from being identified through model updates.',
  'Give patients direct, verifiable control over how their records are used and who can see them.',
  'Keep a tamper-evident record of consent, access and model history that regulators can check.',
  'Measure the trade-off between privacy strength and model accuracy.',
];

const LIMITATIONS = [
  'All hospitals run in one process for the demo; in practice each would be a separate server.',
  'The ledger runs on one database rather than being replicated across nodes with consensus.',
  'Sign-in is simulated with a role switcher.',
  'Patient data is synthetic.',
];

const FUTURE = [
  'Move consent into Solidity smart contracts on Hyperledger Fabric or an Ethereum testnet.',
  'Secure aggregation so the server cannot see even a single privatised update.',
  'Tighter privacy accounting with the moments accountant (Rényi DP).',
  'Deep models with PyTorch and Flower, image-based models (for example chest X-rays), and real datasets such as UCI Heart Disease, Pima Indians Diabetes and UCI Chronic Kidney Disease.',
  'JWT sign-in and role-based access for real users.',
];

const REFERENCES = [
  'McMahan, B., Moore, E., Ramage, D., Hampson, S., and Agüera y Arcas, B. Communication-Efficient Learning of Deep Networks from Decentralized Data. AISTATS, 2017.',
  'Abadi, M. et al. Deep Learning with Differential Privacy. ACM CCS, 2016.',
  'Dwork, C. and Roth, A. The Algorithmic Foundations of Differential Privacy. Foundations and Trends in Theoretical Computer Science, 2014.',
  'Nakamoto, S. Bitcoin: A Peer-to-Peer Electronic Cash System. 2008.',
  'Rieke, N. et al. The future of digital health with federated learning. npj Digital Medicine, 2020.',
  'Azaria, A., Ekblaw, A., Vieira, T., and Lippman, A. MedRec: Using Blockchain for Medical Data Access and Permission Management. IEEE OBD, 2016.',
];

function SectionHeading({ number, title, subtitle }) {
  return (
    <div className="mb-4">
      <div className="mb-1 flex items-center gap-2">
        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-50 text-xs font-bold text-blue-700">
          {number}
        </span>
        <h2 className="text-lg font-bold text-ink">{title}</h2>
      </div>
      {subtitle && (
        <p className="ml-9 text-sm text-ink-soft">{subtitle}</p>
      )}
    </div>
  );
}

function InfoList({ items }) {
  return (
    <ul className="space-y-3">
      {items.map((item, index) => (
        <li key={index} className="flex gap-3 text-sm leading-relaxed text-ink-soft">
          <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-500" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

export default function About() {
  return (
    <div className="mx-auto max-w-5xl space-y-8 pb-8">
      <PageHeader
        title="About the Project"
      />

      {/* Project overview */}
      <div className="overflow-hidden rounded-2xl border border-blue-100 bg-gradient-to-br from-blue-50 via-white to-white p-6 sm:p-8">
        <div className="mb-3 flex items-center gap-2">
          <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-700">
            Project Overview
          </span>
          <span className="text-xs text-ink-faint">MedChain-FL</span>
        </div>

        <h2 className="mb-3 text-xl font-bold leading-snug text-ink sm:text-2xl">
          Privacy-Preserving AI Healthcare Data Sharing Framework
        </h2>

        <p className="max-w-3xl text-sm leading-7 text-ink-soft">
          A framework combining blockchain and federated learning to enable
          collaborative healthcare AI while keeping patient records within
          their respective hospitals.
        </p>

        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            ['04', 'Disease models'],
            ['04', 'Simulated hospitals'],
            ['1,680', 'Synthetic patients'],
            ['03', 'Core technologies'],
          ].map(([value, label]) => (
            <div key={label} className="rounded-xl border border-blue-100 bg-white/80 p-3">
              <p className="text-xl font-bold text-blue-700">{value}</p>
              <p className="mt-1 text-xs text-ink-soft">{label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Abstract */}
      <Panel title="Abstract">
        <p className="text-sm leading-7 text-ink-soft">
          Hospitals hold data that could train far better diagnostic models if it were combined, but privacy law and patient trust make
          pooling records risky. This project builds a framework where hospitals train shared prediction models without exchanging records.
          Federated learning keeps data at each site and moves only model updates. Differential privacy adds calibrated noise so that
          an update reveals almost nothing about any single patient. A blockchain ledger records patient consent, every access request
          and every training round, giving all parties a tamper-evident history. The prototype connects four simulated hospitals with
          1,680 synthetic patients and trains four disease models: heart disease, type 2 diabetes, stroke and chronic kidney disease.
          With differential privacy on, they reach roughly 70%, 85%, 74% and 93% accuracy respectively, while no record ever leaves its hospital.
        </p>
      </Panel>

      {/* Objectives */}
      <Panel title="Project Objectives">
        <InfoList items={OBJECTIVES} />
      </Panel>

      {/* Architecture */}
      <section>
        <SectionHeading
          number="01"
          title="System Architecture"
          subtitle="Five layers working together to protect healthcare data."
        />

        <div className="space-y-3">
          {LAYERS.map(([title, description], index) => (
            <div
              key={title}
              className="flex gap-4 rounded-xl border border-line bg-white p-4 transition-colors hover:border-blue-200"
            >
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-sm font-bold text-blue-700">
                0{index + 1}
              </div>
              <div className="min-w-0">
                <h3 className="mb-1 font-semibold text-ink">{title}</h3>
                <p className="text-sm leading-relaxed text-ink-soft">{description}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Disease models */}
      <section>
        <SectionHeading
          number="02"
          title="Disease Models"
          subtitle="Four prediction models trained using hospital data."
        />

        <div className="overflow-hidden rounded-xl border border-line bg-white">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-ink-soft">
                <tr>
                  <th className="px-5 py-4 font-semibold">Disease</th>
                  <th className="px-5 py-4 font-semibold">Input Features</th>
                </tr>
              </thead>
              <tbody>
                {DISEASES.map(([disease, features]) => (
                  <tr key={disease} className="border-t border-line/70">
                    <td className="px-5 py-4 font-semibold text-ink">{disease}</td>
                    <td className="px-5 py-4 leading-relaxed text-ink-soft">{features}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Algorithm */}
      <section>
        <SectionHeading
          number="03"
          title="Training Algorithm"
          subtitle="Steps followed during one federated learning round."
        />

        <div className="rounded-xl border border-line bg-white p-5">
          <div className="space-y-4">
            {ALGORITHM.map((step, index) => (
              <div key={step} className="flex gap-3">
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-blue-50 text-xs font-bold text-blue-700">
                  {index + 1}
                </div>
                <p className="pt-0.5 text-sm leading-relaxed text-ink-soft">{step}</p>
              </div>
            ))}
          </div>

          <div className="mt-6 rounded-xl border border-blue-100 bg-blue-50/70 p-4">
            <h3 className="mb-2 text-sm font-semibold text-blue-900">Privacy Calculation</h3>
            <p className="text-sm leading-relaxed text-ink-soft">
              Privacy cost per round uses the Gaussian mechanism:
              ε = √(2 ln(1.25/δ)) / σ with δ = 10⁻⁵. Rounds are summed
              (basic composition), which gives a safe upper bound. At σ = 1
              each round costs about ε = 4.8.
            </p>
          </div>
        </div>
      </section>

      {/* Blockchain */}
      <Panel title="Why Blockchain?">
        <p className="text-sm leading-7 text-ink-soft">
          No hospital in the consortium should be able to rewrite history on its own: change a patient’s consent after the fact, hide a record
          request, or swap the model for a different one. Each block stores the SHA-256 hash of the previous block, and each hash must start with
          a set number of zeros, which takes thousands of attempts to find. Editing any block changes its hash, so validation fails at exactly
          that block. Only fingerprints and decisions go on-chain; medical values never do.
        </p>
      </Panel>

      {/* Technology stack */}
      <section>
        <SectionHeading
          number="04"
          title="Technology Stack"
          subtitle="Technologies used to build the framework."
        />

        <div className="grid gap-3 sm:grid-cols-2">
          {STACK.map(([technology, details]) => (
            <div key={technology} className="rounded-xl border border-line bg-white p-4">
              <h3 className="mb-2 text-sm font-bold text-ink">{technology}</h3>
              <p className="text-sm leading-relaxed text-ink-soft">{details}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Limitations and future scope */}
      <div className="grid gap-5 lg:grid-cols-2">
        <Panel title="Limitations">
          <InfoList items={LIMITATIONS} />
        </Panel>

        <Panel title="Future Scope">
          <InfoList items={FUTURE} />
        </Panel>
      </div>

      {/* References */}
      <Panel title="References">
        <ol className="list-decimal space-y-3 pl-5 text-sm leading-relaxed text-ink-soft">
          {REFERENCES.map((reference, index) => (
            <li key={index} className="pl-1">{reference}</li>
          ))}
        </ol>
      </Panel>

      <div className="border-t border-line pt-5 text-center">
        <p className="text-xs text-ink-faint">
          MedChain-FL · Privacy-Preserving Healthcare Data Sharing Framework
        </p>
      </div>
    </div>
  );
}
