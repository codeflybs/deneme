'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Pencil, Trash2, Save, X, Download } from 'lucide-react';
import { useAuthStore } from '@/lib/stores/auth';

const DEFAULT_FAQ = {
  question: '',
  answer: '',
  category: '',
  tags: [],
  featured: false,
  enabled: true,
  status: 'draft',
  order: 0,
};

export default function AdminFaqsPage() {
  const { token } = useAuthStore();
  const [faqs, setFaqs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);

  const fetchFaqs = async () => {
    setLoading(true);
    const res = await fetch('/api/faqs?limit=200');
    if (res.ok) setFaqs(await res.json());
    setLoading(false);
  };

  useEffect(() => { fetchFaqs(); }, []);

  const handleCreate = () => {
    setSelected({ ...DEFAULT_FAQ, id: `faq-${Date.now()}`, tags: [], isNew: true });
    setModalOpen(true);
  };

  const handleSave = async () => {
    if (!token || !selected) return;
    const url = selected.isNew ? '/api/admin/faqs' : `/api/admin/faqs/${selected.id}`;
    const method = selected.isNew ? 'POST' : 'PUT';
    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify(selected),
    });
    if (res.ok) {
      await fetchFaqs();
      setModalOpen(false);
    }
  };

  const handleDelete = async (faq) => {
    if (!token || !confirm('FAQ wirklich löschen?')) return;
    await fetch(`/api/admin/faqs/${faq.id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } });
    await fetchFaqs();
  };

  const exportCsv = () => {
    const headers = ['id', 'question', 'answer', 'category', 'tags', 'status', 'enabled', 'order'];
    const rows = faqs.map((faq) => [faq.id, faq.question, faq.answer, faq.category, (faq.tags || []).join(','), faq.status, faq.enabled, faq.order]);
    const csv = [headers.join(','), ...rows.map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'faq-export.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-2xl font-bold">FAQ Manager</h1>
          <p className="text-sm text-white/40 mt-0.5">Erstellen und verwalten Sie besonders umfangreiche FAQ-Datenbestände.</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button onClick={exportCsv} className="inline-flex items-center gap-2 rounded-full bg-white/[0.05] px-4 py-2 text-sm text-white/70 hover:bg-white/[0.08] transition-colors"><Download className="w-4 h-4" /> Export CSV</button>
          <button onClick={handleCreate} className="inline-flex items-center gap-2 rounded-full bg-emerald-500 px-4 py-2 text-sm font-semibold text-black hover:bg-emerald-400 transition-colors"><Plus className="w-4 h-4" /> Neue FAQ</button>
        </div>
      </div>

      <div className="bg-white/[0.03] border border-white/[0.06] rounded-3xl overflow-hidden">
        <div className="p-4">
          {loading ? (
            <div className="py-10 text-center text-white/30">Lädt...</div>
          ) : faqs.length === 0 ? (
            <div className="py-10 text-center text-white/30">Keine FAQs vorhanden.</div>
          ) : (
            <div className="space-y-3">
              {faqs.map((faq) => (
                <div key={faq.id} className="rounded-3xl bg-[#0f0f12] border border-white/[0.06] p-4">
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="text-sm font-semibold">{faq.question}</p>
                      <p className="text-xs text-white/40">{faq.category || 'Allgemein'} · {faq.enabled ? 'Enabled' : 'Disabled'}</p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button onClick={() => { setSelected(faq); setModalOpen(true); }} className="inline-flex items-center gap-2 rounded-2xl bg-white/[0.04] px-3 py-2 text-xs text-white/70 hover:bg-white/[0.08] transition-colors"><Pencil className="w-3.5 h-3.5" /> Bearbeiten</button>
                      <button onClick={() => handleDelete(faq)} className="inline-flex items-center gap-2 rounded-2xl bg-rose-500/10 px-3 py-2 text-xs text-rose-300 hover:bg-rose-500/20 transition-colors"><Trash2 className="w-3.5 h-3.5" /> Löschen</button>
                    </div>
                  </div>
                  <p className="text-sm text-white/50 mt-3 line-clamp-2">{faq.answer}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <AnimatePresence>
        {modalOpen && selected && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setModalOpen(false)} className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm" />
            <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 40 }} className="fixed left-1/2 top-1/2 z-50 w-[min(95vw,760px)] -translate-x-1/2 -translate-y-1/2 rounded-3xl bg-[#0f0f12] border border-white/[0.06] shadow-2xl overflow-hidden">
              <div className="flex items-center justify-between px-6 py-4 border-b border-white/[0.06]">
                <div>
                  <p className="text-sm font-semibold">FAQ bearbeiten</p>
                  <p className="text-xs text-white/40">Speichern Sie Änderungen für die Wissensdatenbank.</p>
                </div>
                <button onClick={() => setModalOpen(false)} className="w-9 h-9 rounded-lg bg-white/[0.04] flex items-center justify-center hover:bg-white/[0.08] transition-colors"><X className="w-4 h-4" /></button>
              </div>
              <div className="space-y-4 p-6">
                <label className="block text-sm text-white/70">
                  Frage
                  <input value={selected.question} onChange={(e) => setSelected({ ...selected, question: e.target.value })} className="mt-2 w-full rounded-2xl bg-white/[0.04] border border-white/[0.06] px-4 py-3 text-sm text-white outline-none" />
                </label>
                <label className="block text-sm text-white/70">
                  Antwort
                  <textarea value={selected.answer} onChange={(e) => setSelected({ ...selected, answer: e.target.value })} rows={5} className="mt-2 w-full rounded-2xl bg-white/[0.04] border border-white/[0.06] px-4 py-3 text-sm text-white outline-none" />
                </label>
                <div className="grid gap-4 lg:grid-cols-3">
                  <label className="block text-sm text-white/70">
                    Kategorie
                    <input value={selected.category} onChange={(e) => setSelected({ ...selected, category: e.target.value })} className="mt-2 w-full rounded-2xl bg-white/[0.04] border border-white/[0.06] px-4 py-3 text-sm text-white outline-none" />
                  </label>
                  <label className="block text-sm text-white/70">
                    Tags
                    <input value={(selected.tags || []).join(', ')} onChange={(e) => setSelected({ ...selected, tags: e.target.value.split(',').map((tag) => tag.trim()).filter(Boolean) })} className="mt-2 w-full rounded-2xl bg-white/[0.04] border border-white/[0.06] px-4 py-3 text-sm text-white outline-none" placeholder="tag1, tag2" />
                  </label>
                  <label className="flex items-center gap-3 text-sm text-white/70">
                    <input type="checkbox" checked={selected.featured} onChange={(e) => setSelected({ ...selected, featured: e.target.checked })} className="accent-emerald-500" /> Featured
                  </label>
                </div>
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
