import { create } from 'zustand';

export const ACTORS = [
  { id: 'admin', name: 'Consortium Admin', role: 'admin', hint: 'Runs training, manages nodes' },
  { id: 'doctor', name: 'Dr. Anjali Rao (NCH)', role: 'hospital', hint: 'Requests patient records' },
  { id: 'patient', name: 'Patient', role: 'patient', hint: 'Controls their own consent' },
  { id: 'auditor', name: 'Regulator', role: 'auditor', hint: 'Checks the ledger and audit trail' },
];

let toastId = 0;

export const useStore = create((set) => ({
  actor: ACTORS[0],
  setActor: (id) => set({ actor: ACTORS.find((a) => a.id === id) || ACTORS[0] }),
  toasts: [],
  toast: (message, tone = 'ok') => {
    const id = ++toastId;
    set((s) => ({ toasts: [...s.toasts, { id, message, tone }] }));
    setTimeout(() => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })), 4200);
  },
  // Disease registry from the server (fl/diseases.js), loaded once.
  catalog: null,
  setCatalog: (catalog) => set({ catalog }),
}));
