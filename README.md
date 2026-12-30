# MedChain FL

**Design and Implementation of a Privacy-Preserving AI Healthcare Data Sharing Framework using Blockchain and Federated Learning**

Four hospitals train shared risk-prediction models for **heart disease, type 2 diabetes, stroke and chronic kidney disease**. Patient records never leave their hospital: only
privatised model updates move, and every consent change, record request and training round is mined into a
tamper-evident blockchain ledger.

All patient data is synthetic (1,680 generated patients).

---

## Features

| Module | What it does |
|---|---|
| Federated training | Pick a disease and run FedAvg rounds across active hospitals. Live charts for accuracy, loss and privacy budget (ε). Each disease has its own model, history and ledger blocks. |
| Differential privacy | Each hospital clips its update and adds Gaussian noise before sending it. Adjustable noise and clipping. |
| Blockchain ledger | SHA-256 hash chain with proof of work. Explorer shows every block; tamper test shows validation failing at the edited block; restore from replica. |
| Patient consent | Patients opt in or out of research and choose which hospitals may view their record. Every change is a block. |
| Record access | A hospital requests another hospital's record; consent grants or denies it; the request is logged on-chain either way. |
| Audit trail | Who did what, when, with the block number that proves it. |
| Risk predictor | Try any trained disease model on a new patient profile, with per-feature contributions. |
| Roles | Switch between Consortium Admin, Doctor, Patient and Regulator from the top bar. |

## Tech stack

- **Frontend:** React 18, Vite, Tailwind CSS v4, Framer Motion, Zustand, Recharts, React Router, lucide-react
- **Backend:** Node.js, Express, Mongoose
- **Database:** MongoDB
- **Blockchain:** SHA-256 proof-of-work hash chain (written from scratch)
- **ML:** Logistic regression + FedAvg + Gaussian mechanism (written from scratch, no ML library)

---

## Run it locally

### Requirements
- Node.js 18 or newer
- MongoDB running locally (Community Server or MongoDB Compass), or a free MongoDB Atlas connection string

### Steps

```bash
# 1. Install everything (root, server, client)
npm run install:all

# 2. Configure the server
cd server
cp .env.example .env       # on Windows: copy .env.example .env
# edit MONGO_URI if you use Atlas
cd ..

# 3. Start API (port 5000) and website (port 5173) together
npm run dev
```

Open **http://localhost:5173**.

On first start the server seeds the database automatically (4 hospitals, 1,680 patients, genesis block).
To wipe and re-seed at any time: `npm run seed`.

To check the ML and blockchain engine without MongoDB: `npm run test:engine`.

**Upgrading from the earlier single-disease version?** Just start the server. It notices the old data and rebuilds the database automatically (this also clears old training rounds and blocks).

---

## Demo script for the viva (about 5 minutes)

1. **Landing page:** explain the problem (silos, privacy, no audit) and the four-step round.
2. **Hospitals:** show that populations differ (non-IID data), which is why pooling one site's data is not enough.
3. **Federated training:** as Admin, pick Heart disease and run 5 rounds with privacy on. Switch to Diabetes and run 5 more to show the framework works for any disease. Point to accuracy rising and ε adding up.
   Reset, turn privacy off, run 5 again: accuracy is slightly higher but ε gives no guarantee. That is the privacy/accuracy trade-off.
4. **Round table:** only weight updates left each hospital; their fingerprints are on the ledger.
5. **Ledger:** click "Verify every block" (green). Open a Model round block, click "Edit this block in the database". The banner turns red at exactly that block. Restore it.
6. **Patient consent:** switch to Patient, opt a record out of research, save. Show the new consent block.
7. **Record access:** request a record that is shared (granted) and one that is not (denied). Both are on the ledger.
8. **Audit trail:** filter by "Denied".
9. **Predictor:** estimate risk for a sample patient.

---

## Project structure

```
medchain-fl/
├── server/
│   ├── server.js               Express app entry
│   ├── config/db.js            MongoDB connection
│   ├── models/                 Hospital, Patient, Block, GlobalModel, TrainingRound, AuditLog
│   ├── blockchain/
│   │   ├── hash.js             SHA-256 + deterministic JSON
│   │   ├── pow.js              Mining and chain validation (pure functions)
│   │   └── ledger.js           MongoDB-backed ledger, tamper/restore demo
│   ├── fl/
│   │   ├── diseases.js         Disease registry: features, labels, UI metadata
│   │   ├── model.js            Logistic regression: train, predict, evaluate
│   │   ├── federated.js        Clipping, Gaussian noise, FedAvg, ε accounting
│   │   └── syntheticData.js    Seeded non-IID patient generator
│   ├── middleware/             Role headers, audit logging
│   ├── routes/                 REST endpoints
│   └── seed/                   Seeder and engine self-test
└── client/
    └── src/
        ├── pages/              Landing, Dashboard, Hospitals, Training, Ledger, Consent, Access, Audit, About
        ├── components/         Layout, FederationDiagram, UI kit
        ├── store/useStore.js   Zustand: current role, toasts
        └── lib/api.js          Fetch wrapper and helpers
```

## REST API

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/stats` | Dashboard figures |
| GET | `/api/hospitals` | Nodes with local summary statistics |
| PATCH | `/api/hospitals/:code/toggle` | Pause or resume a node (admin) |
| GET | `/api/patients?hospital=&q=` | Pseudonymous patient directory |
| GET | `/api/patients/:id` | One record (patient's own view) |
| PATCH | `/api/patients/:id/consent` | Update consent, mines a CONSENT block |
| POST | `/api/access/request` | Cross-hospital record request, mines an ACCESS block |
| GET | `/api/diseases` | Disease list and measurement labels |
| POST | `/api/training/round` | Run one federated round for `{ disease }` (admin) |
| GET | `/api/training/rounds?disease=` | Round history |
| GET | `/api/training/model?disease=` | Current global model for a disease |
| GET | `/api/training/models` | Summary of all disease models |
| POST | `/api/training/reset` | Reset one disease model, mines a RESET block (admin) |
| POST | `/api/training/predict` | Risk estimate: `{ disease, features }` |
| GET | `/api/blockchain?type=&patient=` | Blocks, newest first |
| GET | `/api/blockchain/validate` | Verify every hash and link |
| GET | `/api/blockchain/verify-model` | Check every served model against the ledger |
| POST | `/api/blockchain/:index/tamper` | Demo attack (admin, regulator) |
| POST | `/api/blockchain/:index/restore` | Restore from replica (admin, regulator) |
| GET | `/api/audit?action=&status=` | Audit trail |

Every request carries `x-actor-name` and `x-actor-role` headers set by the role switcher.

---

## How the privacy maths works

For each round, hospital *k* computes its update Δₖ = w_local − w_global, then:

1. **Clip:** Δₖ ← Δₖ · min(1, C / ‖Δₖ‖)
2. **Noise:** Δₖ ← Δₖ + N(0, (σC)²)
3. **Aggregate:** w_global ← w_global + Σ (nₖ / n) Δₖ

Privacy cost per round (Gaussian mechanism): ε = √(2 ln(1.25/δ)) / σ, with δ = 10⁻⁵. Rounds are summed (basic
composition), a conservative upper bound. Defaults are C = 0.5 and σ = 1.0 (ε ≈ 4.8 per round).

## Disease models

| Disease | Inputs | Accuracy after 10 rounds (no DP / σ = 1) |
|---|---|---|
| Heart disease | Age, BMI, systolic BP, cholesterol, glucose, smoking | ~73% / ~65–74% |
| Type 2 diabetes | Age, BMI, glucose, insulin, family history, systolic BP | ~91% / ~83–89% |
| Stroke | Age, hypertension, heart disease, glucose, BMI, smoking | ~77% / ~73–75% |
| Chronic kidney disease | Age, systolic BP, creatinine, haemoglobin, urine albumin, diabetes | ~95% / ~93–94% |

Figures come from `npm run test:engine` on the synthetic data and vary slightly between runs because of the random noise.
To add another disease, add an entry to `server/fl/diseases.js`, add its label to `server/fl/syntheticData.js`, and re-seed.

## Limitations and future scope

- All hospitals run in one server for the demo; in production each would be its own node.
- The ledger lives in one MongoDB; a real deployment would replicate it with consensus (e.g. Hyperledger Fabric).
- Sign-in is simulated; add JWT auth for real users.
- Future: more diseases and image-based models, Solidity consent contracts, secure aggregation, Rényi DP accounting, PyTorch + Flower for deep models, real datasets (UCI Heart Disease).

## References

1. McMahan et al., *Communication-Efficient Learning of Deep Networks from Decentralized Data*, AISTATS 2017.
2. Abadi et al., *Deep Learning with Differential Privacy*, ACM CCS 2016.
3. Dwork and Roth, *The Algorithmic Foundations of Differential Privacy*, 2014.
4. Nakamoto, *Bitcoin: A Peer-to-Peer Electronic Cash System*, 2008.
5. Rieke et al., *The future of digital health with federated learning*, npj Digital Medicine 2020.
6. Azaria et al., *MedRec: Using Blockchain for Medical Data Access and Permission Management*, IEEE OBD 2016.
