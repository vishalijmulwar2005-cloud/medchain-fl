
import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ChevronDown,
  ShieldAlert,
  ShieldCheck,
  Database,
  Activity,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  Cpu
} from 'lucide-react';
import { api, useApi, useCatalog } from '../lib/api.js';
import { useStore } from '../store/useStore.js';
import {
  PageHeader,
  Button,
  Hash,
  TypeBadge,
  ErrorNote,
  blockTypeName
} from '../components/ui.jsx';

const TYPES = ['', 'AGGREGATION', 'CONSENT', 'ACCESS', 'NODE', 'RESET', 'GENESIS'];

function BlockRow({ b, status, canEdit, onTamper, onRestore, catalog }) {
  const disease = catalog?.diseases.find((d) => d.key === b.data?.disease);
  const [open, setOpen] = useState(false);
  const bad = status === 'invalid';
  const untrusted = status === 'untrusted';

  return (
    <li className="relative pl-10">
      <span
        className={`absolute left-[11px] top-0 h-full w-0.5 ${
          bad || untrusted ? 'bg-alarm/40' : 'bg-amber/40'
        }`}
      />

      <span
        className={`absolute left-0 top-5 flex h-6 w-6 items-center justify-center rounded-full border-2 bg-white font-mono text-[10px] font-semibold ${
          bad
            ? 'border-alarm text-alarm'
            : untrusted
              ? 'border-alarm/50 text-alarm/70'
              : 'border-amber text-amber-deep'
        }`}
      >
        {b.index}
      </span>

      <div
        className={`mb-3 overflow-hidden rounded-xl border bg-white transition ${
          bad
            ? 'border-alarm ring-2 ring-alarm/20'
            : untrusted
              ? 'border-alarm/30'
              : 'border-line hover:border-ink/20'
        }`}
      >
        <button
          className="flex w-full flex-wrap items-center gap-x-4 gap-y-3 px-4 py-4 text-left"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-paper text-ink-soft">
            <Database size={17} />
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <TypeBadge type={b.type} />

              {disease && (
                <span className="flex items-center gap-1.5 text-sm font-medium text-ink">
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ background: disease.color }}
                  />
                  {disease.name}
                  {b.data.round ? `, round ${b.data.round}` : ''}
                </span>
              )}
            </div>

            <p className="mt-1.5 text-xs text-ink-faint">
              {new Date(b.timestamp).toLocaleString()}
            </p>
          </div>

          <div className="flex items-center gap-3">
            {bad && (
              <span className="hidden text-xs font-semibold text-alarm sm:inline">
                Invalid block
              </span>
            )}

            {untrusted && (
              <span className="hidden text-xs text-alarm sm:inline">
                Untrusted
              </span>
            )}

            <span className="font-mono text-xs text-ink-soft">
              {b.hash.slice(0, 12)}…
            </span>

            <ChevronDown
              size={17}
              className={`text-ink-faint transition-transform ${
                open ? 'rotate-180' : ''
              }`}
            />
          </div>
        </button>

        <AnimatePresence initial={false}>
          {open && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden"
            >
              <div className="border-t border-line bg-paper/50 px-4 py-4">
                <div className="mb-4 grid gap-3 sm:grid-cols-2">
                  <div className="rounded-lg border border-line bg-white p-3">
                    <p className="mb-2 text-[10px] font-semibold text-ink-faint">
                      BLOCK HASH
                    </p>
                    <Hash value={b.hash} n={24} />
                  </div>

                  <div className="rounded-lg border border-line bg-white p-3">
                    <p className="mb-2 text-[10px] font-semibold text-ink-faint">
                      PREVIOUS HASH
                    </p>
                    <Hash value={b.previousHash} n={24} />
                  </div>
                </div>

                <div className="mb-4 rounded-lg border border-line bg-white p-3">
                  <p className="text-[10px] font-semibold text-ink-faint">
                    MINING DETAILS
                  </p>
                  <p className="mt-1 font-mono text-sm text-ink">
                    {b.nonce.toLocaleString()} attempts to mine
                  </p>
                </div>

                <p className="mb-2 text-xs font-semibold text-ink-soft">
                  BLOCK DATA
                </p>

                <pre className="max-h-72 overflow-auto rounded-xl border border-line bg-white p-4 font-mono text-xs leading-relaxed text-ink-soft">
                  {JSON.stringify(b.data, null, 2)}
                </pre>

                {canEdit && b.index > 0 && (
                  <div className="mt-4 flex flex-wrap gap-2">
                    {b.tampered ? (
                      <Button
                        variant="ghost"
                        onClick={() => onRestore(b.index)}
                      >
                        <RefreshCw size={15} className="mr-2" />
                        Restore from replica
                      </Button>
                    ) : (
                      <Button
                        variant="danger"
                        onClick={() => onTamper(b.index)}
                      >
                        <ShieldAlert size={15} className="mr-2" />
                        Edit this block in the database
                      </Button>
                    )}
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </li>
  );
}

export default function Ledger() {
  const [type, setType] = useState('');
  const chain = useApi(
    `/blockchain?limit=80${type ? `&type=${type}` : ''}`,
    [type]
  );
  const validation = useApi('/blockchain/validate');
  const [modelCheck, setModelCheck] = useState(null);
  const { actor, toast } = useStore();
  const catalog = useCatalog();
  const canEdit = ['admin', 'auditor'].includes(actor.role);
  const v = validation.data;

  async function tamper(index) {
    try {
      const r = await api(`/blockchain/${index}/tamper`, {
        method: 'POST'
      });

      toast(
        `Block ${index} edited. Validation now fails at block ${r.validation.firstInvalid}.`,
        'bad'
      );

      await Promise.all([chain.reload(), validation.reload()]);
    } catch (e) {
      toast(e.message, 'bad');
    }
  }

  async function restore(index) {
    try {
      await api(`/blockchain/${index}/restore`, {
        method: 'POST'
      });

      toast(`Block ${index} restored from the replica held by other nodes.`);

      await Promise.all([chain.reload(), validation.reload()]);
    } catch (e) {
      toast(e.message, 'bad');
    }
  }

  async function verifyModel() {
    try {
      setModelCheck(await api('/blockchain/verify-model'));
    } catch (e) {
      toast(e.message, 'bad');
    }
  }

  const statusOf = (i) =>
    v && v.firstInvalid != null
      ? i === v.firstInvalid
        ? 'invalid'
        : i > v.firstInvalid
          ? 'untrusted'
          : 'ok'
      : 'ok';

  return (
    <>
      <PageHeader
        title="Ledger explorer"
        actions={
          <>
            <Button variant="ghost" onClick={verifyModel}>
              <Cpu size={15} className="mr-2" />
              Check served model
            </Button>

            <Button
              variant="ledger"
              onClick={() => {
                validation.reload();
                chain.reload();
              }}
            >
              <ShieldCheck size={15} className="mr-2" />
              Verify every block
            </Button>
          </>
        }
      >
        Explore blockchain records, verify block integrity and inspect
        the history of consent changes, access requests and federated
        training rounds. Each block is linked to the previous block
        through cryptographic hashing.
      </PageHeader>

      <ErrorNote message={chain.error || validation.error} />

      {/* Blockchain overview */}
      {v && (
        <div
          className={`mb-6 rounded-2xl border p-5 ${
            v.valid
              ? 'border-teal/30 bg-teal-wash'
              : 'border-alarm/30 bg-alarm-wash'
          }`}
        >
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <div
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                  v.valid
                    ? 'bg-white/70 text-teal-deep'
                    : 'bg-white/70 text-alarm'
                }`}
              >
                {v.valid
                  ? <ShieldCheck size={25} />
                  : <ShieldAlert size={25} />
                }
              </div>

              <div>
                <p
                  className={`text-lg font-bold ${
                    v.valid ? 'text-teal-deep' : 'text-alarm'
                  }`}
                >
                  {v.valid
                    ? 'Blockchain integrity verified'
                    : `Tampering detected at block ${v.firstInvalid}`}
                </p>

                <p className="mt-1 max-w-xl text-sm text-ink-soft">
                  {v.valid
                    ? 'Every stored hash matches its contents and links correctly to the previous block.'
                    : `${v.issues[0].reason}. Every block after it can no longer be trusted until block ${v.firstInvalid} is restored.`}
                </p>
              </div>
            </div>

            <span
              className={`rounded-full px-3 py-1 text-xs font-bold ${
                v.valid
                  ? 'bg-white/70 text-teal-deep'
                  : 'bg-white/70 text-alarm'
              }`}
            >
              {v.valid ? 'ALL VALID' : 'INTEGRITY WARNING'}
            </span>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
            <div className="rounded-xl bg-white/70 p-3">
              <p className="text-xs text-ink-soft">Total blocks</p>
              <p className="mt-1 text-xl font-bold text-ink">
                {v.length}
              </p>
            </div>

            <div className="rounded-xl bg-white/70 p-3">
              <p className="text-xs text-ink-soft">Validation</p>
              <p className="mt-1 text-xl font-bold text-ink">
                {v.valid ? 'Passed' : 'Failed'}
              </p>
            </div>

            <div className="col-span-2 rounded-xl bg-white/70 p-3 sm:col-span-1">
              <p className="text-xs text-ink-soft">Mining difficulty</p>
              <p className="mt-1 text-xl font-bold text-ink">
                {v.difficulty} zeros
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Model verification */}
      {modelCheck && (
        <div className="mb-6 rounded-2xl border border-line bg-white p-5">
          <div className="mb-4 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-paper text-ink">
              <Cpu size={19} />
            </div>

            <div>
              <h3 className="font-semibold text-ink">
                Served model verification
              </h3>
              <p className="text-xs text-ink-soft">
                Models currently used by the server
              </p>
            </div>
          </div>

          <ul className="divide-y divide-line">
            {modelCheck.map((m) => {
              const d = catalog?.diseases.find(
                (x) => x.key === m.disease
              );

              return (
                <li
                  key={m.disease}
                  className="flex flex-wrap items-center justify-between gap-3 py-3"
                >
                  <div>
                    <p className="text-sm font-semibold text-ink">
                      {d?.name || m.disease}
                    </p>
                    {m.version && (
                      <p className="mt-1 text-xs text-ink-faint">
                        Version {m.version}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                        m.verified
                          ? 'bg-teal-wash text-teal-deep'
                          : m.version
                            ? 'bg-alarm-wash text-alarm'
                            : 'bg-paper text-ink-faint'
                      }`}
                    >
                      {m.verified
                        ? <CheckCircle2 size={13} />
                        : <AlertTriangle size={13} />
                      }
                      {m.verified
                        ? 'Verified'
                        : m.version
                          ? 'Not found'
                          : 'Untrained'}
                    </span>

                    {m.verified && (
                      <span className="text-xs text-ink-faint">
                        Block #{m.blockIndex}
                      </span>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {/* Filters */}
      <div className="mb-5 rounded-2xl border border-line bg-white p-4">
        <div className="mb-3 flex items-center gap-2">
          <Activity size={16} className="text-ink-soft" />
          <p className="text-sm font-semibold text-ink">
            Filter blockchain records
          </p>
        </div>

        <div
          className="flex flex-wrap gap-2"
          role="group"
          aria-label="Filter by block type"
        >
          {TYPES.map((t) => (
            <button
              key={t || 'all'}
              onClick={() => setType(t)}
              className={`rounded-full border px-3 py-2 text-xs font-semibold transition ${
                type === t
                  ? 'border-ink bg-ink text-white'
                  : 'border-line bg-white text-ink-soft hover:border-ink/30 hover:text-ink'
              }`}
            >
              {t ? blockTypeName(t) : 'All blocks'}
            </button>
          ))}
        </div>
      </div>

      {!canEdit && (
        <p className="mb-4 rounded-xl border border-line bg-white px-4 py-3 text-sm text-ink-soft">
          Switch to Consortium Admin or Regulator to run the blockchain
          tampering test and restore modified blocks.
        </p>
      )}

      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="font-semibold text-ink">
            Blockchain timeline
          </h3>
          <p className="mt-1 text-xs text-ink-faint">
            Open any block to inspect its details.
          </p>
        </div>

        <span className="rounded-full bg-paper px-3 py-1.5 text-xs font-medium text-ink-soft">
          Showing {chain.data?.blocks.length ?? 0} of {chain.data?.total ?? 0}
        </span>
      </div>

      <ol>
        {chain.data?.blocks.map((b) => (
          <BlockRow
            key={b.index}
            b={b}
            status={statusOf(b.index)}
            canEdit={canEdit}
            onTamper={tamper}
            onRestore={restore}
            catalog={catalog}
          />
        ))}
      </ol>
    </>
  );
}
