
import { useState } from 'react';
import { CheckCircle2, XCircle, ShieldCheck, ShieldX, ArrowLeftRight, Clock3 } from 'lucide-react';
import { api, useApi, timeAgo, useCatalog } from '../lib/api.js';
import { MeasureList } from '../components/Records.jsx';
import { useStore } from '../store/useStore.js';
import { PageHeader, Panel, Button, Field, Empty, Hash, inputClass } from '../components/ui.jsx';

export default function Access() {
  const hospitals = useApi('/hospitals');
  const [requester, setRequester] = useState('NCH');
  const [holder, setHolder] = useState('VHI');
  const patients = useApi(`/patients?hospital=${holder}&limit=40`, [holder]);
  const [pseudoId, setPseudoId] = useState('');
  const [purpose, setPurpose] = useState('Treatment');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const recent = useApi('/audit?action=RECORD_ACCESS&limit=10');
  const toast = useStore((s) => s.toast);
  const catalog = useCatalog();

  const sharedCount = patients.data?.filter(
    (p) => p.consent.sharedWith.includes(requester)
  ).length || 0;

  async function request() {
    setLoading(true);
    try {
      const r = await api('/access/request', {
        method: 'POST',
        body: { pseudoId, requester, purpose }
      });
      setResult(r);
      recent.reload();
    } catch (e) {
      toast(e.message, 'bad');
    }
    setLoading(false);
  }

  return (
    <>
      <PageHeader title="Record access">
        Securely request patient records across participating hospitals.
        Every request is checked against patient consent, and both approved
        and denied attempts are recorded on the blockchain ledger.
      </PageHeader>

      <div className="grid gap-6 lg:grid-cols-2">

        {/* Request form */}
        <Panel title="New access request">
          <div className="mb-5 flex items-center gap-3 rounded-xl border border-line bg-paper p-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-ink">
              <ArrowLeftRight size={19} />
            </div>
            <div>
              <p className="text-sm font-semibold text-ink">
                Cross-hospital access
              </p>
              <p className="text-xs text-ink-soft">
                Request a record from another hospital
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <Field label="Requesting hospital">
              <select
                className={inputClass}
                value={requester}
                onChange={(e) => setRequester(e.target.value)}
              >
                {hospitals.data?.map((h) => (
                  <option key={h.code} value={h.code}>
                    {h.name}
                  </option>
                ))}
              </select>
            </Field>

            <Field label="Hospital holding the record">
              <select
                className={inputClass}
                value={holder}
                onChange={(e) => {
                  setHolder(e.target.value);
                  setPseudoId('');
                  setResult(null);
                }}
              >
                {hospitals.data?.map((h) => (
                  <option key={h.code} value={h.code}>
                    {h.name}
                  </option>
                ))}
              </select>
            </Field>

            <Field
              label="Patient ID"
              hint={sharedCount
                ? `${sharedCount} patient record(s) shared with ${requester}`
                : 'Select a patient record to check access'}
            >
              <select
                className={inputClass}
                value={pseudoId}
                onChange={(e) => {
                  setPseudoId(e.target.value);
                  setResult(null);
                }}
              >
                <option value="">Choose a patient</option>
                {patients.data?.map((p) => (
                  <option key={p.pseudoId} value={p.pseudoId}>
                    {p.pseudoId}
                    {p.consent.sharedWith.includes(requester)
                      ? ` (shared with ${requester})`
                      : ''}
                  </option>
                ))}
              </select>
            </Field>

            <Field label="Purpose of access">
              <select
                className={inputClass}
                value={purpose}
                onChange={(e) => setPurpose(e.target.value)}
              >
                <option>Treatment</option>
                <option>Emergency care</option>
                <option>Second opinion</option>
                <option>Research</option>
              </select>
            </Field>

            <div className="border-t border-line pt-4">
              <Button
                onClick={request}
                disabled={!pseudoId || loading}
              >
                {loading ? 'Processing request…' : 'Request patient record'}
              </Button>
              <p className="mt-2 text-xs text-ink-faint">
                The patient's consent is verified before access is granted.
              </p>
            </div>
          </div>
        </Panel>

        {/* Response panel */}
        <Panel title="Access response">
          {result ? (
            <div className="space-y-4">
              <div className={`rounded-xl border p-4 ${
                result.granted
                  ? 'border-teal/30 bg-teal-wash text-teal-deep'
                  : 'border-alarm/30 bg-alarm-wash text-alarm'
              }`}>
                <div className="flex items-start gap-3">
                  {result.granted
                    ? <CheckCircle2 size={25} className="shrink-0" />
                    : <XCircle size={25} className="shrink-0" />
                  }
                  <div>
                    <p className="font-bold">
                      {result.granted ? 'Access granted' : 'Access denied'}
                    </p>
                    <p className="mt-1 text-sm">
                      {result.reason}
                    </p>
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-line bg-paper p-4">
                <p className="text-xs font-semibold text-ink-soft">
                  REQUESTED PATIENT
                </p>
                <p className="mt-1 font-mono text-sm font-semibold text-ink">
                  {pseudoId}
                </p>
              </div>

              {result.record && (
                <div>
                  <div className="mb-3 flex items-center gap-2">
                    <ShieldCheck size={17} className="text-teal" />
                    <h3 className="font-semibold text-ink">
                      Accessible medical record
                    </h3>
                  </div>
                  <MeasureList
                    features={result.record.features}
                    labels={result.record.labels}
                    catalog={catalog}
                  />
                </div>
              )}

              {!result.granted && (
                <div className="flex items-center gap-2 rounded-lg bg-paper p-3 text-sm text-ink-soft">
                  <ShieldX size={18} />
                  Patient consent does not permit this access.
                </div>
              )}

              <div className="flex flex-wrap items-center gap-2 border-t border-line pt-4 text-sm text-ink-soft">
                <span>Recorded in blockchain block #{result.block.index}</span>
                <Hash value={result.block.hash} />
              </div>
            </div>
          ) : (
            <div className="flex min-h-[250px] items-center justify-center">
              <Empty>
                Choose a patient and send an access request. The system
                will verify consent and display the response here.
              </Empty>
            </div>
          )}
        </Panel>
      </div>

      {/* Recent requests */}
      <div className="mt-6">
        <Panel title="Recent access requests">
          {recent.data?.length ? (
            <ul className="divide-y divide-line">
              {recent.data.map((a) => (
                <li
                  key={a._id}
                  className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-start gap-3">
                    <div className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                      a.status === 'denied'
                        ? 'bg-alarm-wash text-alarm'
                        : 'bg-teal-wash text-teal-deep'
                    }`}>
                      {a.status === 'denied'
                        ? <XCircle size={18} />
                        : <CheckCircle2 size={18} />
                      }
                    </div>

                    <div className="min-w-0">
                      <p className={`text-sm font-semibold ${
                        a.status === 'denied' ? 'text-alarm' : 'text-teal'
                      }`}>
                        {a.status === 'denied' ? 'Access denied' : 'Access granted'}
                      </p>
                      <p className="mt-1 text-sm text-ink-soft">
                        {a.details?.requester} requested patient{' '}
                        <span className="font-mono text-xs text-ink">
                          {a.resource}
                        </span>
                      </p>
                      <p className="mt-1 text-xs text-ink-faint">
                        Purpose: {a.details?.purpose}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pl-12 text-xs text-ink-faint sm:pl-0">
                    <Clock3 size={14} />
                    {timeAgo(a.createdAt)}
                    <span>· Block #{a.blockIndex}</span>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <Empty>No access requests recorded yet.</Empty>
          )}
        </Panel>
      </div>
    </>
  );
}
