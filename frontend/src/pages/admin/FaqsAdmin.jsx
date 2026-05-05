import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Loader2, Save, Plus, Trash2, Edit3, X, RefreshCw, Search } from "lucide-react";
import api from "../../api";

const EMPTY = { category: "Allgemein", question: "", answer: "", order: 0, published: true };

export default function FaqsAdmin() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [query, setQuery] = useState("");
  const [cat, setCat] = useState("Alle");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const r = await api.get("/admin/faqs");
      setItems(r.data);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const categories = useMemo(() => {
    const s = new Set(items.map((i) => i.category));
    return ["Alle", ...Array.from(s).sort()];
  }, [items]);

  const filtered = useMemo(() => {
    let l = items;
    if (cat !== "Alle") l = l.filter((i) => i.category === cat);
    if (query) {
      const q = query.toLowerCase();
      l = l.filter((i) => i.question.toLowerCase().includes(q) || i.answer.toLowerCase().includes(q));
    }
    return l;
  }, [items, query, cat]);

  const save = async () => {
    if (!editing) return;
    setSaving(true);
    try {
      const payload = (({ category, question, answer, order, published }) => ({ category, question, answer, order: Number(order) || 0, published: !!published }))(editing);
      if (editing.id) {
        const r = await api.put(`/admin/faqs/${editing.id}`, payload);
        setItems((arr) => arr.map((x) => (x.id === editing.id ? r.data : x)));
      } else {
        const r = await api.post("/admin/faqs", payload);
        setItems((arr) => [...arr, r.data]);
      }
      setEditing(null);
    } finally { setSaving(false); }
  };

  const remove = async (id) => {
    if (!window.confirm("FAQ wirklich löschen?")) return;
    await api.delete(`/admin/faqs/${id}`);
    setItems((arr) => arr.filter((x) => x.id !== id));
  };

  const reseed = async () => {
    if (!window.confirm("Achtung: alle FAQs werden durch die Standard-FAQs ersetzt. Fortfahren?")) return;
    setLoading(true);
    try {
      await api.post("/admin/seed/faqs/reseed");
      await load();
      alert("FAQs erfolgreich neu geladen.");
    } catch (e) {
      alert("Fehler beim Neuseed: " + (e?.response?.data?.detail || e.message));
    } finally { setLoading(false); }
  };

  return (
    <div data-testid="faqs-admin-page">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-3xl font-extrabold text-[#0f172a]">FAQ – Wissensdatenbank</h1>
          <p className="text-[#64748b] mt-1">{items.length} Fragen · {categories.length - 1} Kategorien</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <button onClick={reseed} className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-[#0f172a] font-bold text-sm" data-testid="reseed-faqs-btn">
            <RefreshCw size={15} /> Standard wiederherstellen
          </button>
          <button onClick={() => setEditing({ ...EMPTY })} data-testid="new-faq-btn" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#E63946] hover:bg-[#c5303d] text-white font-bold text-sm transition">
            <Plus size={15} /> Neue FAQ
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="mt-5 flex gap-3 flex-wrap items-center">
        <div className="relative flex-1 min-w-[220px]">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#64748b]" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Suche..."
            data-testid="faqs-search"
            className="w-full pl-9 pr-3 py-2.5 rounded-lg border border-slate-200 focus:border-[#1E88E5] focus:outline-none text-sm bg-white text-[#0f172a]"
          />
        </div>
        <select
          value={cat}
          onChange={(e) => setCat(e.target.value)}
          data-testid="faqs-cat-filter"
          className="px-3 py-2.5 rounded-lg border border-slate-200 focus:border-[#1E88E5] focus:outline-none text-sm bg-white text-[#0f172a]"
        >
          {categories.map((c) => <option key={c}>{c}</option>)}
        </select>
      </div>

      <div className="bg-white rounded-2xl shadow-card overflow-hidden mt-6">
        {loading ? (
          <div className="p-12 text-center"><Loader2 className="animate-spin mx-auto" /></div>
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center text-[#64748b]">Keine Treffer.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-[#f8fafc] border-b border-slate-200">
                <tr>
                  <th className="p-4 text-xs uppercase font-bold text-[#64748b]">Kategorie</th>
                  <th className="p-4 text-xs uppercase font-bold text-[#64748b]">Frage</th>
                  <th className="p-4 text-xs uppercase font-bold text-[#64748b]">Status</th>
                  <th className="p-4 text-right text-xs uppercase font-bold text-[#64748b]">Aktionen</th>
                </tr>
              </thead>
              <tbody>
                {filtered.slice(0, 200).map((f) => (
                  <tr key={f.id} className="border-b border-slate-100 hover:bg-slate-50">
                    <td className="p-4 text-sm">
                      <span className="px-2.5 py-1 rounded-full bg-slate-100 text-xs font-bold">{f.category}</span>
                    </td>
                    <td className="p-4 text-sm font-semibold text-[#0f172a] max-w-xl"><span className="line-clamp-2">{f.question}</span></td>
                    <td className="p-4 text-sm">
                      {f.published ? (
                        <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-[10px] font-bold uppercase">Live</span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-full bg-slate-200 text-slate-700 text-[10px] font-bold uppercase">Hidden</span>
                      )}
                    </td>
                    <td className="p-4 text-right">
                      <div className="inline-flex gap-2">
                        <button onClick={() => setEditing({ ...f })} className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-[#1E88E5] hover:text-white flex items-center justify-center"><Edit3 size={14} /></button>
                        <button onClick={() => remove(f.id)} className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-[#E63946] hover:text-white flex items-center justify-center"><Trash2 size={14} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filtered.length > 200 && (
              <div className="p-3 text-center text-xs text-[#64748b] bg-slate-50">
                Zeige 200 von {filtered.length}. Verfeinere mit Suche/Filter.
              </div>
            )}
          </div>
        )}
      </div>

      {editing && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4" onClick={() => setEditing(null)}>
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[92vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="bg-[#0f172a] text-white p-5 rounded-t-2xl flex items-center justify-between">
              <h2 className="text-lg font-extrabold">{editing.id ? "FAQ bearbeiten" : "Neue FAQ"}</h2>
              <button onClick={() => setEditing(null)} className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center"><X size={18} /></button>
            </div>
            <div className="p-5 space-y-4">
              <label className="block">
                <span className="text-xs font-bold text-[#64748b] uppercase">Kategorie</span>
                <input value={editing.category} onChange={(e) => setEditing({ ...editing, category: e.target.value })} list="faq-cats" className="w-full mt-1 px-3 py-2.5 rounded-lg border border-slate-200 focus:border-[#1E88E5] focus:outline-none text-sm" />
                <datalist id="faq-cats">
                  {categories.filter((c) => c !== "Alle").map((c) => <option key={c} value={c} />)}
                </datalist>
              </label>
              <label className="block">
                <span className="text-xs font-bold text-[#64748b] uppercase">Frage</span>
                <input value={editing.question} onChange={(e) => setEditing({ ...editing, question: e.target.value })} data-testid="faq-question-input" className="w-full mt-1 px-3 py-2.5 rounded-lg border border-slate-200 focus:border-[#1E88E5] focus:outline-none text-sm" />
              </label>
              <label className="block">
                <span className="text-xs font-bold text-[#64748b] uppercase">Antwort</span>
                <textarea rows={6} value={editing.answer} onChange={(e) => setEditing({ ...editing, answer: e.target.value })} data-testid="faq-answer-input" className="w-full mt-1 px-3 py-2.5 rounded-lg border border-slate-200 focus:border-[#1E88E5] focus:outline-none text-sm resize-y" />
              </label>
              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <span className="text-xs font-bold text-[#64748b] uppercase">Reihenfolge</span>
                  <input type="number" value={editing.order} onChange={(e) => setEditing({ ...editing, order: e.target.value })} className="w-full mt-1 px-3 py-2.5 rounded-lg border border-slate-200 focus:border-[#1E88E5] focus:outline-none text-sm" />
                </label>
                <label className="flex items-center gap-2 mt-6 cursor-pointer">
                  <input type="checkbox" checked={editing.published} onChange={(e) => setEditing({ ...editing, published: e.target.checked })} className="w-4 h-4 accent-[#22C55E]" />
                  <span className="text-sm font-semibold text-[#0f172a]">Veröffentlicht</span>
                </label>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button onClick={() => setEditing(null)} className="px-4 py-2.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-[#0f172a] font-bold text-sm">Abbrechen</button>
                <button onClick={save} disabled={saving || !editing.question || !editing.answer} data-testid="save-faq-btn" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#E63946] hover:bg-[#c5303d] disabled:opacity-50 text-white font-bold text-sm">
                  {saving ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />} Speichern
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
