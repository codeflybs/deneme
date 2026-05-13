import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Loader2, Save, Plus, Trash2, Edit3, X, Package, Tag, Folder } from "lucide-react";
import api from "../../api";

const EMPTY_PRODUCT = { name: "", description: "", categoryId: null, unitPrice: 0, currency: "CHF", unit: "Stk", sku: "", active: true, order: 0 };
const EMPTY_CAT = { name: "", order: 0 };

export default function ProductsAdmin() {
  const [products, setProducts] = useState([]);
  const [cats, setCats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingP, setEditingP] = useState(null);
  const [editingC, setEditingC] = useState(null);
  const [activeCat, setActiveCat] = useState("Alle");
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [pRes, cRes] = await Promise.all([
        api.get("/admin/products"),
        api.get("/admin/product-categories"),
      ]);
      setProducts(pRes.data);
      setCats(cRes.data);
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  const catMap = useMemo(() => Object.fromEntries(cats.map((c) => [c.id, c])), [cats]);
  const filtered = useMemo(() => {
    if (activeCat === "Alle") return products;
    if (activeCat === "—") return products.filter((p) => !p.categoryId);
    return products.filter((p) => p.categoryId === activeCat);
  }, [products, activeCat]);

  const saveProduct = async () => {
    if (!editingP) return;
    setSaving(true);
    try {
      const payload = { ...editingP, unitPrice: Number(editingP.unitPrice) || 0, order: Number(editingP.order) || 0 };
      if (editingP.id) await api.put(`/admin/products/${editingP.id}`, payload);
      else await api.post("/admin/products", payload);
      await load();
      setEditingP(null);
    } catch (e) { alert(e?.response?.data?.detail || e.message); }
    finally { setSaving(false); }
  };

  const removeProduct = async (id) => {
    if (!window.confirm("Produkt löschen?")) return;
    await api.delete(`/admin/products/${id}`);
    await load();
  };

  const saveCat = async () => {
    if (!editingC) return;
    setSaving(true);
    try {
      const payload = { ...editingC, order: Number(editingC.order) || 0 };
      if (editingC.id) await api.put(`/admin/product-categories/${editingC.id}`, payload);
      else await api.post("/admin/product-categories", payload);
      await load();
      setEditingC(null);
    } catch (e) { alert(e?.response?.data?.detail || e.message); }
    finally { setSaving(false); }
  };

  const removeCat = async (id) => {
    if (!window.confirm("Kategorie löschen? Produkte bleiben (ohne Kategorie).")) return;
    await api.delete(`/admin/product-categories/${id}`);
    await load();
  };

  return (
    <div data-testid="products-admin-page">
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div>
          <h1 className="text-3xl font-extrabold text-[#0f172a] flex items-center gap-2"><Package size={26} /> Produkt-Katalog</h1>
          <p className="text-[#64748b] mt-1">{products.length} Produkte · {cats.length} Kategorien · Schnell auf Rechnungen anwenden</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <button onClick={() => setEditingC({ ...EMPTY_CAT })} className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-[#0f172a] font-bold text-sm" data-testid="new-cat-btn">
            <Folder size={15} /> Kategorie
          </button>
          <button onClick={() => setEditingP({ ...EMPTY_PRODUCT })} data-testid="new-product-btn" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#E63946] hover:bg-[#c5303d] text-white font-bold text-sm">
            <Plus size={15} /> Neues Produkt
          </button>
        </div>
      </div>

      {/* Categories bar */}
      <div className="mt-6 flex gap-2 flex-wrap">
        <button onClick={() => setActiveCat("Alle")} className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${activeCat === "Alle" ? "bg-[#0f172a] text-white" : "bg-slate-100 text-[#0f172a]"}`}>Alle ({products.length})</button>
        {cats.map((c) => (
          <div key={c.id} className="inline-flex items-center bg-slate-100 rounded-lg overflow-hidden">
            <button onClick={() => setActiveCat(c.id)} className={`px-3 py-1.5 text-xs font-bold ${activeCat === c.id ? "bg-[#1E88E5] text-white" : "text-[#0f172a]"}`}>
              {c.name} ({products.filter((p) => p.categoryId === c.id).length})
            </button>
            <button onClick={() => setEditingC({ ...c })} className="px-2 py-1.5 hover:bg-slate-200" title="Bearbeiten"><Edit3 size={11} /></button>
            <button onClick={() => removeCat(c.id)} className="px-2 py-1.5 hover:bg-red-100 text-red-600" title="Löschen"><Trash2 size={11} /></button>
          </div>
        ))}
        <button onClick={() => setActiveCat("—")} className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${activeCat === "—" ? "bg-[#0f172a] text-white" : "bg-slate-100 text-[#0f172a]"}`}>Ohne Kat.</button>
      </div>

      <div className="bg-white rounded-2xl shadow-card mt-4 overflow-hidden">
        {loading ? (
          <div className="p-12 text-center"><Loader2 className="animate-spin mx-auto" /></div>
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center text-[#64748b]">Keine Produkte.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left min-w-[640px]">
              <thead className="bg-[#f8fafc] border-b border-slate-200">
                <tr>
                  <th className="p-3 text-xs uppercase font-bold text-[#64748b]">Name</th>
                  <th className="p-3 text-xs uppercase font-bold text-[#64748b]">Kategorie</th>
                  <th className="p-3 text-xs uppercase font-bold text-[#64748b]">Einheit</th>
                  <th className="p-3 text-xs uppercase font-bold text-[#64748b] text-right">Preis</th>
                  <th className="p-3 text-right text-xs uppercase font-bold text-[#64748b]">Aktionen</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((p) => (
                  <tr key={p.id} className="border-b border-slate-100 hover:bg-slate-50">
                    <td className="p-3 text-sm">
                      <p className="font-semibold text-[#0f172a]">{p.name}</p>
                      {p.description && <p className="text-xs text-[#94a3b8] line-clamp-1">{p.description}</p>}
                    </td>
                    <td className="p-3 text-xs">
                      <span className="px-2 py-1 rounded-full bg-slate-100">{catMap[p.categoryId]?.name || "—"}</span>
                    </td>
                    <td className="p-3 text-xs text-[#64748b]">{p.unit}</td>
                    <td className="p-3 text-sm font-bold text-right">{p.currency} {Number(p.unitPrice).toFixed(2)}</td>
                    <td className="p-3 text-right">
                      <div className="inline-flex gap-2">
                        <button onClick={() => setEditingP({ ...p })} className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-[#1E88E5] hover:text-white flex items-center justify-center"><Edit3 size={14} /></button>
                        <button onClick={() => removeProduct(p.id)} className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-[#E63946] hover:text-white flex items-center justify-center"><Trash2 size={14} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Product modal */}
      {editingP && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-3" onClick={() => setEditingP(null)}>
          <div className="bg-white rounded-2xl max-w-xl w-full max-h-[92vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="bg-[#0f172a] text-white p-5 rounded-t-2xl flex items-center justify-between">
              <h2 className="text-lg font-extrabold">{editingP.id ? "Produkt bearbeiten" : "Neues Produkt"}</h2>
              <button onClick={() => setEditingP(null)} className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center"><X size={18} /></button>
            </div>
            <div className="p-5 space-y-3">
              <input placeholder="Produktname *" value={editingP.name} onChange={(e) => setEditingP({ ...editingP, name: e.target.value })} data-testid="product-name" className="w-full px-3 py-2.5 rounded-lg border border-slate-200 focus:border-[#1E88E5] focus:outline-none text-sm" />
              <textarea placeholder="Beschreibung (optional)" value={editingP.description} onChange={(e) => setEditingP({ ...editingP, description: e.target.value })} rows={3} className="w-full px-3 py-2.5 rounded-lg border border-slate-200 focus:border-[#1E88E5] focus:outline-none text-sm" />
              <div className="grid grid-cols-2 gap-3">
                <select value={editingP.categoryId || ""} onChange={(e) => setEditingP({ ...editingP, categoryId: e.target.value || null })} className="px-3 py-2.5 rounded-lg border border-slate-200 focus:border-[#1E88E5] focus:outline-none text-sm bg-white">
                  <option value="">— Kategorie —</option>
                  {cats.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
                <select value={editingP.unit} onChange={(e) => setEditingP({ ...editingP, unit: e.target.value })} className="px-3 py-2.5 rounded-lg border border-slate-200 focus:border-[#1E88E5] focus:outline-none text-sm bg-white">
                  {["Stk", "h", "Tag", "Pauschal", "Monat", "Jahr"].map((u) => <option key={u}>{u}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <label className="block col-span-2"><span className="text-[11px] text-[#64748b] font-bold uppercase">Preis</span><input type="number" step="0.01" value={editingP.unitPrice} onChange={(e) => setEditingP({ ...editingP, unitPrice: e.target.value })} data-testid="product-price" className="w-full mt-1 px-3 py-2.5 rounded-lg border border-slate-200 focus:border-[#1E88E5] focus:outline-none text-sm" /></label>
                <label className="block"><span className="text-[11px] text-[#64748b] font-bold uppercase">Währung</span><input value={editingP.currency} onChange={(e) => setEditingP({ ...editingP, currency: e.target.value })} className="w-full mt-1 px-3 py-2.5 rounded-lg border border-slate-200 focus:border-[#1E88E5] focus:outline-none text-sm" /></label>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input placeholder="SKU (optional)" value={editingP.sku} onChange={(e) => setEditingP({ ...editingP, sku: e.target.value })} className="px-3 py-2.5 rounded-lg border border-slate-200 focus:border-[#1E88E5] focus:outline-none text-sm" />
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={editingP.active} onChange={(e) => setEditingP({ ...editingP, active: e.target.checked })} className="w-4 h-4 accent-[#22C55E]" />
                  <span className="text-sm font-semibold">Aktiv</span>
                </label>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button onClick={() => setEditingP(null)} className="px-4 py-2.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-[#0f172a] font-bold text-sm">Abbrechen</button>
                <button onClick={saveProduct} disabled={saving || !editingP.name} data-testid="save-product-btn" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#E63946] hover:bg-[#c5303d] disabled:opacity-50 text-white font-bold text-sm">
                  {saving ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />} Speichern
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Category modal */}
      {editingC && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-3" onClick={() => setEditingC(null)}>
          <div className="bg-white rounded-2xl max-w-md w-full" onClick={(e) => e.stopPropagation()}>
            <div className="bg-[#0f172a] text-white p-4 rounded-t-2xl flex items-center justify-between">
              <h2 className="font-extrabold flex items-center gap-2"><Folder size={18} /> {editingC.id ? "Kategorie bearbeiten" : "Neue Kategorie"}</h2>
              <button onClick={() => setEditingC(null)} className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center"><X size={16} /></button>
            </div>
            <div className="p-5 space-y-3">
              <input placeholder="Kategoriename *" value={editingC.name} onChange={(e) => setEditingC({ ...editingC, name: e.target.value })} data-testid="cat-name" className="w-full px-3 py-2.5 rounded-lg border border-slate-200 focus:border-[#1E88E5] focus:outline-none text-sm" />
              <input type="number" placeholder="Reihenfolge" value={editingC.order} onChange={(e) => setEditingC({ ...editingC, order: e.target.value })} className="w-full px-3 py-2.5 rounded-lg border border-slate-200 focus:border-[#1E88E5] focus:outline-none text-sm" />
              <div className="flex justify-end gap-2 pt-2">
                <button onClick={() => setEditingC(null)} className="px-4 py-2.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-[#0f172a] font-bold text-sm">Abbrechen</button>
                <button onClick={saveCat} disabled={saving || !editingC.name} data-testid="save-cat-btn" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#E63946] hover:bg-[#c5303d] disabled:opacity-50 text-white font-bold text-sm">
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
