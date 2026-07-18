'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Pencil, Trash2, Save, X } from 'lucide-react';
import { useAuthStore } from '@/lib/stores/auth';

const DEFAULT_BRANCH = {
  name: '',
  manager: '',
  email: '',
  phone: '',
  mobile: '',
  emergency: '',
  street: '',
  zip: '',
  city: '',
  country: '',
  googleMaps: '',
  appleMaps: '',
  openstreetmap: '',
  openingHours: '',
  holidayHours: '',
  parking: '',
  description: '',
  images: [],
  order: 0,
  enabled: true,
  status: 'draft',
};

export default function AdminBranchesPage() {
  const { token } = useAuthStore();
  const [branches, setBranches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);

  const fetchBranches = async () => {
    setLoading(true);
    const res = await fetch('/api/branches');
    if (res.ok) setBranches(await res.json());
    setLoading(false);
  };

  useEffect(() => { fetchBranches(); }, []);

  const handleCreate = () => {
    setSelected({ ...DEFAULT_BRANCH, id: `branch-${Date.now()}`, isNew: true });
    setModalOpen(true);
  };

  const handleSave = async () => {
    if (!token || !selected) return;
    const url = selected.isNew ? '/api/admin/branches' : `/api/admin/branches/${selected.id}`;
    const method = selected.isNew ? 'POST' : 'PUT';
    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify(selected),
    });
    if (res.ok) {
      await fetchBranches();
      setModalOpen(false);
    }
  };

  const handleDelete = async (branch) => {
    if (!token || !confirm('Filiale wirklich löschen?')) return;
    await fetch(`/api/admin/branches/${branch.id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } });
    await fetchBranches();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-2xl font-bold">Branch Manager</h1>
          <p className="text-sm text-white/40 mt-0.5">Verwalten Sie Standorte, Öffnungszeiten und Kartendaten.</p>
        </div>
        <button onClick={handleCreate} className="inline-flex items-center gap-2 rounded-full bg-emerald-500 px-4 py-2 text-sm font-semibold text-black hover:bg-emerald-400 transition-colors"><Plus className="w-4 h-4" /> Neue Filiale</button>
      </div>

      <div className="bg-white/[0.03] border border-white/[0.06] rounded-3xl overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-px bg-white/[0.05]">
          <div className="bg-[#09090b] p-4 hidden lg:block">
            <h2 className="text-sm font-semibold">Filialen</h2>
            <p className="text-[11px] text-white/40 mt-2">Klicken Sie auf eine Filiale, um sie zu bearbeiten.</p>
          </div>
          <div className="p-4">
            {loading ? (
              <div className="py-10 text-center text-white/30">Lädt...</div>
            ) : branches.length === 0 ? (
              <div className="py-10 text-center text-white/30">Keine Filialen vorhanden.</div>
            ) : (
              <div className="grid gap-4">
                {branches.map((branch) => (
                  <div key={branch.id} className="rounded-3xl bg-[#0f0f12] border border-white/[0.06] p-4">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="text-sm font-semibold">{branch.name}</p>
                        <p className="text-xs text-white/40">{branch.city}, {branch.country}</p>
                      </div>
                      <span className={`text-[11px] rounded-full px-2 py-1 ${branch.enabled ? 'bg-emerald-500/15 text-emerald-300' : 'bg-white/[0.04] text-white/40'}`}>{branch.enabled ? 'Aktiv' : 'Inaktiv'}</span>
                    </div>
                    <p className="text-xs text-white/40 mt-2">Manager: {branch.manager}</p>
                    <div className="flex flex-wrap gap-2 pt-3">
                      <button onClick={() => { setSelected(branch); setModalOpen(true); }} className="inline-flex items-center gap-2 rounded-2xl bg-white/[0.04] px-3 py-2 text-xs text-white/70 hover:bg-white/[0.08] transition-colors"><Pencil className="w-3.5 h-3.5" /> Bearbeiten</button>
                      <button onClick={() => handleDelete(branch)} className="inline-flex items-center gap-2 rounded-2xl bg-rose-500/10 px-3 py-2 text-xs text-rose-300 hover:bg-rose-500/20 transition-colors"><Trash2 className="w-3.5 h-3.5" /> Löschen</button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <AnimatePresence>
        {modalOpen && selected && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setModalOpen(false)} className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm" />
            <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 40 }} className="fixed left-1/2 top-1/2 z-50 w-[min(95vw,800px)] -translate-x-1/2 -translate-y-1/2 rounded-3xl bg-[#0f0f12] border border-white/[0.06] shadow-2xl overflow-hidden">
              <div className="flex items-center justify-between px-6 py-4 border-b border-white/[0.06]">
                <div>
                  <p className="text-sm font-semibold">Filiale bearbeiten</p>
                  <p className="text-xs text-white/40">Aktualisieren Sie Standortdaten, Kontakt und Öffnungszeiten.</p>
                </div>
                <button onClick={() => setModalOpen(false)} className="w-9 h-9 rounded-lg bg-white/[0.04] flex items-center justify-center hover:bg-white/[0.08] transition-colors"><X className="w-4 h-4" /></button>
              </div>
              <div className="space-y-4 p-6">
                <div className="grid gap-4 lg:grid-cols-2">
                  {['name','manager','email','phone','mobile','emergency','street','zip','city','country','googleMaps','appleMaps','openstreetmap','openingHours','holidayHours','parking'].map((field) => (
                    <label key={field} className="block text-sm text-white/70">
                      {field.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                      <input value={selected[field] || ''} onChange={(e) => setSelected({ ...selected, [field]: e.target.value })} className="mt-2 w-full rounded-2xl bg-white/[0.04] border border-white/[0.06] px-4 py-3 text-sm text-white outline-none" />
                    </label>
                  ))}
                </div>
                <label className="block text-sm text-white/70">
                  Beschreibung
                  <textarea value={selected.description} onChange={(e) => setSelected({ ...selected, description: e.target.value })} rows={4} className="mt-2 w-full rounded-2xl bg-white/[0.04] border border-white/[0.06] px-4 py-3 text-sm text-white outline-none" />
                </label>
                <div className="grid gap-4 lg:grid-cols-3">
                  <label className="block text-sm text-white/70">
                    Reihenfolge
                    <input type="number" value={selected.order} onChange={(e) => setSelected({ ...selected, order: Number(e.target.value) })} className="mt-2 w-full rounded-2xl bg-white/[0.04] border border-white/[0.06] px-4 py-3 text-sm text-white outline-none" />
                  </label>
                  <label className="flex items-center gap-3 text-sm text-white/70">
                    <input type="checkbox" checked={selected.enabled} onChange={(e) => setSelected({ ...selected, enabled: e.target.checked })} className="accent-emerald-500" /> Aktiviert
                  </label>
                  <label className="block text-sm text-white/70">
                    Status
                    <select value={selected.status} onChange={(e) => setSelected({ ...selected, status: e.target.value })} className="mt-2 w-full rounded-2xl bg-white/[0.04] border border-white/[0.06] px-4 py-3 text-sm text-white outline-none">
                      <option value="draft">Draft</option>
                      <option value="published">Published</option>
                      <option value="scheduled">Scheduled</option>
                    </select>
                  </label>
                </div>
                <div className="flex flex-wrap gap-3 pt-2">
                  <button onClick={handleSave} className="inline-flex items-center gap-2 rounded-full bg-emerald-500 px-4 py-2 text-sm font-semibold text-black hover:bg-emerald-400 transition-colors"><Save className="w-4 h-4" /> Speichern</button>
                  <button onClick={() => setModalOpen(false)} className="inline-flex items-center gap-2 rounded-full bg-white/[0.05] px-4 py-2 text-sm text-white/70 hover:bg-white/[0.08] transition-colors">Abbrechen</button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
