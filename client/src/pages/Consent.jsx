
import { useEffect, useState } from 'react';
import { api, useApi, timeAgo, useCatalog } from '../lib/api.js';
import { MeasureList } from '../components/Records.jsx';
import { useStore } from '../store/useStore.js';
import { PageHeader, Panel, Button, Empty, ErrorNote, Hash, inputClass } from '../components/ui.jsx';

export default function Consent() {
  const hospitals = useApi('/hospitals');
  const [hospital, setHospital] = useState('NCH');
  const [q, setQ] = useState('');
  const list = useApi(`/patients?hospital=${hospital}&limit=40${q ? `&q=${encodeURIComponent(q)}` : ''}`, [hospital, q]);
  const [selected, setSelected] = useState(null);
  const [draft, setDraft] = useState(null);
  const [saving, setSaving] = useState(false);
  const history = useApi(selected ? `/blockchain?type=CONSENT&patient=${selected.pseudoId}&limit=10` : null, [selected?.pseudoId]);
  const { actor, toast } = useStore();
  const catalog = useCatalog();
  const canEdit = ['patient', 'admin'].includes(actor.role);

  async function open(id) {
    try {
      const p = await api(`/patients/${id}`);
      setSelected(p);
      setDraft({ research: p.consent.research, sharedWith: p.consent.sharedWith });
    } catch (e) {
      toast(e.message, 'bad');
    }
  }

  useEffect(() => {
    setSelected(null);
  }, [hospital]);

  async function save() {
    setSaving(true);
    try {
      const r = await api(`/patients/${selected.pseudoId}/consent`, {
        method: 'PATCH',
        body: draft
      });
      setSelected(r.patient);
      setDraft({
        research: r.patient.consent.research,
        sharedWith: r.patient.consent.sharedWith
      });
      toast(`Consent saved and mined into block #${r.block.index}.`);
      history.reload();
      list.reload();
    } catch (e) {
      toast(e.message, 'bad');
    }
    setSaving(false);
  }

  const others = (hospitals.data || []).filter(
    (h) => h.code !== selected?.hospital
  );

  const changed = selected && draft && (
    draft.research !== selected.consent.research ||
    [...draft.sharedWith].sort().join() !==
    [...selected.consent.sharedWith].sort().join()
  );

  return (
    <>
      <PageHeader title="Patient consent">
        Manage patient consent for federated research and secure hospital
        access. Every consent decision is recorded on the blockchain ledger
        for transparency and accountability.
      </PageHeader>

      <ErrorNote message={list.error} />

      <div className="grid gap-6 lg:grid-cols-[300px_1fr]">

        {/* Patient list */}
        <Panel title="Find a patient">
          <div className="space-y-3">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-ink-soft">
                HOME HOSPITAL
              </label>
              <select
                className={inputClass}
                value={hospital}
                onChange={(e) => setHospital(e.target.value)}
                aria-label="Home hospital"
              >
                {hospitals.data?.map((h) => (
                  <option key={h.code} value={h.code}>
                    {h.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-ink-soft">
                SEARCH PATIENT
              </label>
              <input
                className={inputClass}
                placeholder="Enter patient ID..."
                value={q}
                onChange={(e) => setQ(e.target.value)}
              />
            </div>
          </div>

          <div className="mt-5 flex items-center justify-between">
            <span className="text-xs font-semibold text-ink-soft">
              PATIENT RECORDS
            </span>
            <span className="rounded-full bg-paper px-2 py-1 text-xs text-ink-soft">
              {list.data?.length || 0} found
            </span>
          </div>

          <ul className="mt-3 max-h-[460px] space-y-2 overflow-auto">
            {list.data?.map((p) => (
              <li key={p.pseudoId}>
                <button
                  onClick={() => open(p.pseudoId)}
                  className={`flex w-full items-center justify-between gap-2 rounded-xl border px-3 py-3 text-left transition ${
                    selected?.pseudoId === p.pseudoId
                      ? 'border-ink bg-ink text-white shadow-sm'
                      : 'border-line bg-white hover:border-ink/30 hover:bg-paper'
                  }`}
                >
                  <span className="min-w-0">
                    <span className="block font-mono text-xs font-semibold">
                      {p.pseudoId}
                    </span>
                    <span className={`mt-1 block text-[11px] ${
                      selected?.pseudoId === p.pseudoId
                        ? 'text-white/60'
                        : 'text-ink-faint'
                    }`}>
                      Patient record
                    </span>
                  </span>

                  <span className={`shrink-0 rounded-full px-2 py-1 text-[10px] font-semibold ${
                    selected?.pseudoId === p.pseudoId
                      ? 'bg-white/15 text-white'
                      : p.consent.research
                        ? 'bg-teal/10 text-teal'
                        : 'bg-paper text-ink-faint'
                  }`}>
                    {p.consent.research ? 'Research ON' : 'Opted out'}
                  </span>
                </button>
              </li>
            ))}
          </ul>

          {!list.data?.length && (
            <div className="mt-4">
              <Empty>No patients found.</Empty>
            </div>
          )}
        </Panel>

        {/* Selected patient details */}
        {selected && draft ? (
          <div className="space-y-6">

            <Panel
              title={
                <span>
                  Patient record{' '}
                  <span className="font-mono text-sm">
                    {selected.pseudoId}
                  </span>
                </span>
              }
              aside={
                <span className="rounded-full bg-paper px-3 py-1 text-xs font-medium text-ink-soft">
                  {selected.hospital}
                </span>
              }
            >
              <div className="mb-4 flex items-center gap-2 text-xs text-ink-soft">
                <span className="h-2 w-2 rounded-full bg-teal" />
                Patient data stored securely at home hospital
              </div>

              <MeasureList
                features={selected.features}
                labels={selected.labels}
                catalog={catalog}
              />

              <p className="mt-4 rounded-lg bg-paper px-3 py-2 text-xs text-ink-soft">
                Only the patient and their home hospital can view these
                medical values.
              </p>
            </Panel>

            {/* Consent settings */}
            <Panel title="Consent preferences">
              <div className="space-y-5">

                <div className={`rounded-xl border p-4 transition ${
                  draft.research
                    ? 'border-teal/30 bg-teal/5'
                    : 'border-line bg-white'
                }`}>
                  <label className="flex cursor-pointer items-start gap-3">
                    <input
                      type="checkbox"
                      className="mt-1 h-4 w-4 accent-teal"
                      disabled={!canEdit}
                      checked={draft.research}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          research: e.target.checked
                        })
                      }
                    />

                    <span className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-center gap-2 font-semibold text-ink">
                        Participate in federated research
                        <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                          draft.research
                            ? 'bg-teal/10 text-teal'
                            : 'bg-paper text-ink-faint'
                        }`}>
                          {draft.research ? 'ENABLED' : 'DISABLED'}
                        </span>
                      </span>

                      <span className="mt-1 block text-sm leading-relaxed text-ink-soft">
                        Allow your record to contribute to training the
                        shared AI model. Your medical record stays at
                        {` ${selected.hospital}`}; only anonymous model
                        updates leave the hospital.
                      </span>
                    </span>
                  </label>
                </div>

                <div>
                  <div className="mb-3">
                    <h3 className="font-semibold text-ink">
                      Hospital access permissions
                    </h3>
                    <p className="mt-1 text-sm text-ink-soft">
                      Select which other hospitals can view your full record.
                    </p>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    {others.map((h) => {
                      const checked = draft.sharedWith.includes(h.code);

                      return (
                        <label
                          key={h.code}
                          className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3 transition ${
                            checked
                              ? 'border-teal/40 bg-teal/5'
                              : 'border-line bg-white hover:bg-paper'
                          } ${!canEdit ? 'cursor-not-allowed opacity-70' : ''}`}
                        >
                          <input
                            type="checkbox"
                            className="h-4 w-4 accent-teal"
                            disabled={!canEdit}
                            checked={checked}
                            onChange={(e) =>
                              setDraft({
                                ...draft,
                                sharedWith: e.target.checked
                                  ? [...draft.sharedWith, h.code]
                                  : draft.sharedWith.filter(
                                      (c) => c !== h.code
                                    )
                              })
                            }
                          />

                          <span className="min-w-0">
                            <span className="block text-sm font-semibold text-ink">
                              {h.name}
                            </span>
                            <span className="mt-0.5 block text-xs text-ink-faint">
                              {h.code}
                            </span>
                          </span>
                        </label>
                      );
                    })}
                  </div>

                  {!others.length && (
                    <p className="rounded-lg bg-paper p-3 text-sm text-ink-soft">
                      No other hospitals available.
                    </p>
                  )}
                </div>
              </div>

              {canEdit ? (
                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5">
                  <p className="text-xs text-ink-faint">
                    Changes are permanently recorded on the ledger.
                  </p>

                  <Button
                    onClick={save}
                    disabled={!changed || saving}
                  >
                    {saving ? 'Mining block…' : 'Save consent changes'}
                  </Button>
                </div>
              ) : (
                <p className="mt-5 rounded-xl border border-amber-200 bg-amber-wash px-4 py-3 text-sm text-amber-deep">
                  Only the patient or admin can change consent. Switch to
                  Patient in the top bar to edit these preferences.
                </p>
              )}
            </Panel>

            {/* Blockchain history */}
            <Panel title="Consent history" tone="ledger">
              <div className="mb-4 flex items-center gap-2 text-xs text-ink-soft">
                <span className="h-2 w-2 rounded-full bg-teal" />
                Blockchain-verified consent records
              </div>

              {history.data?.blocks.length ? (
                <ul className="divide-y divide-line">
                  {history.data.blocks.map((b) => (
                    <li
                      key={b.index}
                      className="flex flex-col gap-2 py-4 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div>
                        <p className="text-sm font-semibold text-ink">
                          Block #{b.index}
                        </p>
                        <p className="mt-1 text-xs text-ink-soft">
                          Research {b.data.research ? 'allowed' : 'refused'}
                          {' · '}
                          Shared with{' '}
                          {b.data.sharedWith?.length
                            ? b.data.sharedWith.join(', ')
                            : 'no one'}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-3 text-xs text-ink-faint">
                        <span>{timeAgo(b.timestamp)}</span>
                        <Hash value={b.hash} n={8} />
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <Empty>
                  No changes recorded yet. The consent given at registration
                  is the starting point.
                </Empty>
              )}
            </Panel>
          </div>
        ) : (
          <div className="flex min-h-[300px] items-center justify-center rounded-2xl border border-dashed border-line bg-white p-6">
            <Empty>
              Pick a patient ID from the list to view and manage their consent.
            </Empty>
          </div>
        )}
      </div>
    </>
  );
}
