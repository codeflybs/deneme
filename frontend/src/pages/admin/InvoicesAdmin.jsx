import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Loader2, Save, Plus, Trash2, Edit3, X, FileText, Download, Eye, Send,
  Building2, Package, FileSignature, Search,
} from "lucide-react";
import api from "../../api";

const EMPTY_ITEM = { description: "", quantity: 1, unitPrice: 0 };
const EMPTY = {
  type: "invoice",
  companyId: null,
  title: "",
  intro: "",
  notes: "",
  clientName: "",
  clientStreet: "", clientZip: "", clientCity: "", clientCountry: "CH",
  clientEmail: "",
  issueDate: new Date().toISOString().slice(0, 10),
  dueDate: "",
  items: [{ ...EMPTY_ITEM }],
  vatRate: null,
  currency: "CHF",
  reference: "",
  status: "draft",
};

const STATUS_LABELS = {
  draft: { label: "Entwurf", color: "#64748b" },
  sent: { label: "Versendet", color: "#1E88E5" },
  paid: { label: "Bezahlt", color: "#22C55E" },
  overdue: { label: "Überfällig", color: "#E63946" },
};

const fmtMoney = (v, c = "CHF") => `${c} ${(Number(v) || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, "'")}`;

async function readErrorBlob(e) {
  const r = e?.response;
  if (r?.data && r.data instanceof Blob) {
    try {
      const text = await r.data.text();
      const json = JSON.parse(text);
      return json?.detail || text;
    } catch { /* ignore */ }
  }
  return r?.data?.detail || e?.message || "Unbekannter Fehler";
}

export default function InvoicesAdmin() {
  const [items, setItems] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [products, setProducts] = useState([]);
  const [cats, setCats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [preview, setPreview] = useState(null);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [sending, setSending] = useState(null); // {invoice}
  const [sendForm, setSendForm] = useState({ to: "", subject: "", message: "", cc: "" });
  const [sendBusy, setSendBusy] = useState(false);
  const [productSearch, setProductSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all"); // all | invoice | offer

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [r1, r2, r3, r4] = await Promise.all([
        api.get("/admin/invoices"),
        api.get("/admin/companies"),
        api.get("/admin/products"),
        api.get("/admin/product-categories"),
      ]);
      setItems(r1.data);
      setCompanies(r2.data);
      setProducts(r3.data);
      setCats(r4.data);
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  const defaultCompany = useMemo(() => companies.find((c) => c.isDefault) || companies[0], [companies]);
  const catMap = useMemo(() => Object.fromEntries(cats.map((c) => [c.id, c])), [cats]);
  const filteredItems = useMemo(() => {
    if (typeFilter === "all") return items;
    return items.filter((i) => (i.type || "invoice") === typeFilter);
  }, [items, typeFilter]);

  const open = (it, type = "invoice") => {
    if (it) {
      setEditing({ ...it, type: it.type || "invoice" });
    } else {
      const c = defaultCompany;
      setEditing({
        ...EMPTY,
        type,
        companyId: c?.id || null,
        currency: c?.currency || "CHF",
        vatRate: c?.defaultVatRate ?? 8.1,
      });
    }
  };

  const updateItem = (i, k, v) => setEditing((e) => {
    const items = [...e.items];
    items[i] = { ...items[i], [k]: v };
    return { ...e, items };
  });
  const addItem = () => setEditing((e) => ({ ...e, items: [...e.items, { ...EMPTY_ITEM }] }));
  const addProductAsItem = (p) => setEditing((e) => ({
    ...e,
    items: [...e.items, {
      description: p.description ? `${p.name} – ${p.description}` : p.name,
      quantity: 1,
      unitPrice: Number(p.unitPrice) || 0,
    }],
  }));
  const removeItem = (i) => setEditing((e) => ({ ...e, items: e.items.filter((_, idx) => idx !== i) }));

  const subtotal = editing ? editing.items.reduce((s, it) => s + Number(it.quantity || 0) * Number(it.unitPrice || 0), 0) : 0;
  const vatAmount = editing ? subtotal * (Number(editing.vatRate ?? 0) / 100) : 0;
  const total = subtotal + vatAmount;

  const save = async () => {
    if (!editing) return;
    setSaving(true);
    try {
      const payload = {
        ...editing,
        items: editing.items.map((it) => ({
          description: it.description,
          quantity: Number(it.quantity) || 0,
          unitPrice: Number(it.unitPrice) || 0,
        })),
        vatRate: editing.vatRate === null || editing.vatRate === "" ? null : Number(editing.vatRate),
      };
      if (editing.id) {
        const r = await api.put(`/admin/invoices/${editing.id}`, payload);
        setItems((arr) => arr.map((x) => (x.id === editing.id ? r.data : x)));
      } else {
        const r = await api.post("/admin/invoices", payload);
        setItems((arr) => [r.data, ...arr]);
      }
      setEditing(null);
    } catch (e) {
      alert("Fehler beim Speichern: " + (e?.response?.data?.detail || e.message));
    } finally { setSaving(false); }
  };

  const remove = async (id) => {
    if (!window.confirm("Wirklich löschen?")) return;
    await api.delete(`/admin/invoices/${id}`);
    setItems((arr) => arr.filter((x) => x.id !== id));
  };

  const downloadPdf = async (it) => {
    try {
      const r = await api.get(`/admin/invoices/${it.id}/pdf`, { responseType: "blob" });
      const url = window.URL.createObjectURL(new Blob([r.data], { type: "application/pdf" }));
      const a = document.createElement("a");
      a.href = url;
      a.download = `${it.type === "offer" ? "Offerte" : "Rechnung"}-${it.number || it.id}.pdf`;
      a.click();
      setTimeout(() => window.URL.revokeObjectURL(url), 1000);
    } catch (e) {
      alert("PDF: " + await readErrorBlob(e));
    }
  };

  const openPreview = async (it) => {
    setPreviewLoading(true);
    setPreview({ url: null, invoice: it });
    try {
      const r = await api.get(`/admin/invoices/${it.id}/pdf`, { responseType: "blob" });
      const url = window.URL.createObjectURL(new Blob([r.data], { type: "application/pdf" }));
      setPreview({ url, invoice: it });
    } catch (e) {
      setPreview(null);
      alert("Vorschau: " + await readErrorBlob(e));
    } finally { setPreviewLoading(false); }
  };
  const closePreview = () => {
    if (preview?.url) window.URL.revokeObjectURL(preview.url);
    setPreview(null);
  };

  const openSend = (it) => {
    const isOffer = it.type === "offer";
    const label = isOffer ? "Offerte" : "Rechnung";
    setSending(it);
    setSendForm({
      to: it.clientEmail || "",
      subject: `${label} ${it.number || ""}`,
      message: "",
      cc: "",
    });
  };
  const doSend = async () => {
    if (!sending) return;
    if (!sendForm.to) { alert("E-Mail-Adresse fehlt."); return; }
    setSendBusy(true);
    try {
      await api.post(`/admin/invoices/${sending.id}/send`, sendForm);
      alert("E-Mail erfolgreich versendet an " + sendForm.to);
      await load();
      setSending(null);
    } catch (e) {
      alert("Fehler: " + (e?.response?.data?.detail || e.message));
    } finally { setSendBusy(false); }
  };

  // Product search filter for picker
  const filteredProducts = useMemo(() => {
    if (!productSearch.trim()) return products;
    const q = productSearch.toLowerCase();
    return products.filter((p) => p.name.toLowerCase().includes(q) || (p.description || "").toLowerCase().includes(q));
  }, [products, productSearch]);
  const groupedProducts = useMemo(() => {
    const out = {};
    for (const p of filteredProducts) {
      const cName = catMap[p.categoryId]?.name || "Sonstige";
      (out[cName] = out[cName] || []).push(p);
    }
    return out;
  }, [filteredProducts, catMap]);

  const noCompany = companies.length === 0;

  return (
    <div data-testid="invoices-admin-page">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-3xl font-extrabold text-[#0f172a]">Rechnungen & Offerten</h1>
          <p className="text-[#64748b] mt-1">{items.length} Dokumente · {companies.length} Firma(en) · {products.length} Produkte</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <a href="/admin/companies" className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-[#0f172a] font-bold text-sm"><Building2 size={14} /> Firmen</a>
          <a href="/admin/products" className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-[#0f172a] font-bold text-sm"><Package size={14} /> Produkte</a>
          <button onClick={() => open(null, "offer")} disabled={noCompany} className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#1E88E5] hover:bg-[#1976D2] disabled:opacity-50 text-white font-bold text-sm" data-testid="new-offer-btn">
            <FileSignature size={15} /> Neue Offerte
          </button>
          <button onClick={() => open(null, "invoice")} disabled={noCompany} data-testid="new-invoice-btn" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#E63946] hover:bg-[#c5303d] disabled:opacity-50 text-white font-bold text-sm transition">
            <Plus size={15} /> Neue Rechnung
          </button>
        </div>
      </div>

      {noCompany && (
        <div className="mt-4 p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-sm">
          ⚠️ Bitte zuerst <a href="/admin/companies" className="font-bold underline">Firma anlegen</a> mit IBAN, bevor Rechnungen erstellt werden können.
        </div>
      )}

      {/* Type filter */}
      <div className="mt-5 flex gap-2 flex-wrap">
        {[
          ["all", "Alle"],
          ["invoice", "Rechnungen"],
          ["offer", "Offerten"],
        ].map(([k, l]) => (
          <button key={k} onClick={() => setTypeFilter(k)} className={`px-4 py-2 rounded-lg text-xs font-bold transition ${typeFilter === k ? "bg-[#0f172a] text-white" : "bg-slate-100 text-[#0f172a] hover:bg-slate-200"}`}>
            {l} ({k === "all" ? items.length : items.filter((i) => (i.type || "invoice") === k).length})
          </button>
        ))}
      </div>

      <div className="bg-white rounded-2xl shadow-card overflow-hidden mt-4">
        {loading ? (
          <div className="p-12 text-center"><Loader2 className="animate-spin mx-auto" /></div>
        ) : filteredItems.length === 0 ? (
          <div className="p-12 text-center text-[#64748b]">Keine Dokumente.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left min-w-[760px]">
              <thead className="bg-[#f8fafc] border-b border-slate-200">
                <tr>
                  <th className="p-3 text-xs uppercase font-bold text-[#64748b]">Typ</th>
                  <th className="p-3 text-xs uppercase font-bold text-[#64748b]">Nr.</th>
                  <th className="p-3 text-xs uppercase font-bold text-[#64748b]">Kunde</th>
                  <th className="p-3 text-xs uppercase font-bold text-[#64748b]">Datum</th>
                  <th className="p-3 text-xs uppercase font-bold text-[#64748b]">Total</th>
                  <th className="p-3 text-xs uppercase font-bold text-[#64748b]">Status</th>
                  <th className="p-3 text-right text-xs uppercase font-bold text-[#64748b]">Aktionen</th>
                </tr>
              </thead>
              <tbody>
                {filteredItems.map((it) => {
                  const st = STATUS_LABELS[it.status] || STATUS_LABELS.draft;
                  const isOffer = (it.type || "invoice") === "offer";
                  return (
                    <tr key={it.id} className="border-b border-slate-100 hover:bg-slate-50" data-testid={`invoice-row-${it.id}`}>
                      <td className="p-3 text-xs">
                        <span className={`px-2 py-1 rounded-full font-bold ${isOffer ? "bg-blue-100 text-blue-800" : "bg-red-100 text-red-800"}`}>
                          {isOffer ? "Offerte" : "Rechnung"}
                        </span>
                      </td>
                      <td className="p-3 font-semibold text-[#0f172a]">{it.number || "—"}</td>
                      <td className="p-3 text-sm">{it.clientName}</td>
                      <td className="p-3 text-sm text-[#64748b]">{it.issueDate}</td>
                      <td className="p-3 text-sm font-bold whitespace-nowrap">{fmtMoney(it.total, it.currency)}</td>
                      <td className="p-3 text-sm">
                        <span className="text-[10px] font-bold px-2 py-1 rounded-full text-white" style={{ background: st.color }}>{st.label}</span>
                        {it.sentAt && <span className="ml-1 text-[10px] text-emerald-600">✓ gesendet</span>}
                      </td>
                      <td className="p-3 text-right">
                        <div className="inline-flex gap-1.5">
                          <button onClick={() => openPreview(it)} title="Vorschau" data-testid={`preview-${it.id}`} className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-[#1E88E5] hover:text-white flex items-center justify-center"><Eye size={13} /></button>
                          <button onClick={() => openSend(it)} title="Per E-Mail senden" data-testid={`send-${it.id}`} className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-[#FFC107] hover:text-[#0f172a] flex items-center justify-center"><Send size={13} /></button>
                          <button onClick={() => downloadPdf(it)} title="Herunterladen" data-testid={`pdf-${it.id}`} className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-[#22C55E] hover:text-white flex items-center justify-center"><Download size={13} /></button>
                          <button onClick={() => open(it)} className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-[#0f172a] hover:text-white flex items-center justify-center"><Edit3 size={13} /></button>
                          <button onClick={() => remove(it.id)} className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-[#E63946] hover:text-white flex items-center justify-center"><Trash2 size={13} /></button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* EDIT MODAL */}
      {editing && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-2 sm:p-4" onClick={() => setEditing(null)}>
          <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[94vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="bg-[#0f172a] text-white p-4 rounded-t-2xl flex items-center justify-between gap-2 sticky top-0 z-10">
              <div className="flex items-center gap-3 min-w-0">
                <FileText size={18} className="shrink-0" />
                <h2 className="text-base sm:text-lg font-extrabold truncate">{editing.id ? `${editing.type === "offer" ? "Offerte" : "Rechnung"} ${editing.number || ""} bearbeiten` : `Neue ${editing.type === "offer" ? "Offerte" : "Rechnung"}`}</h2>
              </div>
              <button onClick={() => setEditing(null)} className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center"><X size={18} /></button>
            </div>

            <div className="p-4 sm:p-5 space-y-4">
              {/* Type + Company */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="block">
                  <span className="text-[11px] font-bold uppercase text-[#64748b]">Typ</span>
                  <div className="grid grid-cols-2 gap-2 mt-1">
                    <button type="button" onClick={() => setEditing({ ...editing, type: "invoice" })} className={`px-3 py-2.5 rounded-lg text-sm font-bold transition ${editing.type === "invoice" ? "bg-[#E63946] text-white" : "bg-slate-100 text-[#0f172a]"}`} data-testid="type-invoice">Rechnung</button>
                    <button type="button" onClick={() => setEditing({ ...editing, type: "offer" })} className={`px-3 py-2.5 rounded-lg text-sm font-bold transition ${editing.type === "offer" ? "bg-[#1E88E5] text-white" : "bg-slate-100 text-[#0f172a]"}`} data-testid="type-offer">Offerte</button>
                  </div>
                </label>
                <label className="block">
                  <span className="text-[11px] font-bold uppercase text-[#64748b]">Firma</span>
                  <select value={editing.companyId || ""} onChange={(e) => {
                    const c = companies.find((x) => x.id === e.target.value);
                    setEditing({ ...editing, companyId: e.target.value, currency: c?.currency || editing.currency, vatRate: editing.vatRate ?? c?.defaultVatRate });
                  }} data-testid="company-select" className="w-full mt-1 px-3 py-2.5 rounded-lg border border-slate-200 focus:border-[#1E88E5] focus:outline-none text-sm bg-white">
                    {companies.map((c) => <option key={c.id} value={c.id}>{c.name}{c.isDefault ? " ★" : ""}</option>)}
                  </select>
                </label>
              </div>

              {/* Client */}
              <div className="bg-slate-50 rounded-xl p-4 space-y-3">
                <p className="text-[11px] font-bold uppercase text-[#64748b]">{editing.type === "offer" ? "Offerte an" : "Rechnung an"}</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input placeholder="Firma / Name *" value={editing.clientName} onChange={(e) => setEditing({ ...editing, clientName: e.target.value })} data-testid="inv-client-name" className="px-3 py-2.5 rounded-lg border border-slate-200 focus:border-[#1E88E5] focus:outline-none text-sm" />
                  <input placeholder="E-Mail (für Versand)" type="email" value={editing.clientEmail} onChange={(e) => setEditing({ ...editing, clientEmail: e.target.value })} className="px-3 py-2.5 rounded-lg border border-slate-200 focus:border-[#1E88E5] focus:outline-none text-sm" />
                  <input placeholder="Strasse + Nr." value={editing.clientStreet} onChange={(e) => setEditing({ ...editing, clientStreet: e.target.value })} className="sm:col-span-2 px-3 py-2.5 rounded-lg border border-slate-200 focus:border-[#1E88E5] focus:outline-none text-sm" />
                  <div className="grid grid-cols-3 sm:contents gap-2 sm:col-span-2">
                    <input placeholder="PLZ" value={editing.clientZip} onChange={(e) => setEditing({ ...editing, clientZip: e.target.value })} className="px-3 py-2.5 rounded-lg border border-slate-200 focus:border-[#1E88E5] focus:outline-none text-sm" />
                    <input placeholder="Ort" value={editing.clientCity} onChange={(e) => setEditing({ ...editing, clientCity: e.target.value })} className="col-span-2 sm:col-span-1 px-3 py-2.5 rounded-lg border border-slate-200 focus:border-[#1E88E5] focus:outline-none text-sm" />
                    <input placeholder="Land (CH)" value={editing.clientCountry} onChange={(e) => setEditing({ ...editing, clientCountry: e.target.value })} className="hidden sm:block px-3 py-2.5 rounded-lg border border-slate-200 focus:border-[#1E88E5] focus:outline-none text-sm" />
                  </div>
                </div>
              </div>

              {/* Meta */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <label className="block"><span className="text-[11px] font-bold uppercase text-[#64748b]">Datum</span><input type="date" value={editing.issueDate} onChange={(e) => setEditing({ ...editing, issueDate: e.target.value })} className="w-full mt-1 px-3 py-2.5 rounded-lg border border-slate-200 focus:border-[#1E88E5] focus:outline-none text-sm" /></label>
                <label className="block"><span className="text-[11px] font-bold uppercase text-[#64748b]">{editing.type === "offer" ? "Gültig bis" : "Fälligkeit"}</span><input type="date" value={editing.dueDate} onChange={(e) => setEditing({ ...editing, dueDate: e.target.value })} className="w-full mt-1 px-3 py-2.5 rounded-lg border border-slate-200 focus:border-[#1E88E5] focus:outline-none text-sm" /></label>
                <label className="block"><span className="text-[11px] font-bold uppercase text-[#64748b]">MwSt %</span><input type="number" step="0.1" value={editing.vatRate ?? ""} onChange={(e) => setEditing({ ...editing, vatRate: e.target.value })} className="w-full mt-1 px-3 py-2.5 rounded-lg border border-slate-200 focus:border-[#1E88E5] focus:outline-none text-sm" /></label>
                <label className="block"><span className="text-[11px] font-bold uppercase text-[#64748b]">Status</span>
                  <select value={editing.status} onChange={(e) => setEditing({ ...editing, status: e.target.value })} className="w-full mt-1 px-3 py-2.5 rounded-lg border border-slate-200 focus:border-[#1E88E5] focus:outline-none text-sm bg-white">
                    {Object.entries(STATUS_LABELS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                  </select>
                </label>
              </div>

              <input placeholder="Titel (optional)" value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} className="w-full px-3 py-2.5 rounded-lg border border-slate-200 focus:border-[#1E88E5] focus:outline-none text-sm" />
              <textarea placeholder="Einleitungstext" value={editing.intro} onChange={(e) => setEditing({ ...editing, intro: e.target.value })} rows={2} className="w-full px-3 py-2.5 rounded-lg border border-slate-200 focus:border-[#1E88E5] focus:outline-none text-sm resize-y" />

              {/* Product picker */}
              {products.length > 0 && (
                <details className="bg-blue-50 border border-blue-200 rounded-xl p-3" data-testid="product-picker">
                  <summary className="cursor-pointer text-sm font-bold text-[#0f172a] flex items-center gap-2"><Package size={14} /> Produkt aus Katalog hinzufügen ({products.length})</summary>
                  <div className="mt-3 relative">
                    <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#64748b]" />
                    <input value={productSearch} onChange={(e) => setProductSearch(e.target.value)} placeholder="Suche..." className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-200 focus:border-[#1E88E5] focus:outline-none text-sm bg-white" />
                  </div>
                  <div className="mt-2 max-h-60 overflow-y-auto space-y-1">
                    {Object.entries(groupedProducts).map(([cName, list]) => (
                      <div key={cName}>
                        <p className="text-[10px] font-bold uppercase text-[#64748b] mt-2">{cName}</p>
                        {list.map((p) => (
                          <button key={p.id} type="button" onClick={() => addProductAsItem(p)} className="w-full text-left px-3 py-2 rounded-lg bg-white hover:bg-[#1E88E5] hover:text-white transition flex items-center justify-between gap-2" data-testid={`add-prod-${p.id}`}>
                            <span className="font-semibold text-sm truncate">{p.name}</span>
                            <span className="text-xs whitespace-nowrap font-bold">{p.currency} {Number(p.unitPrice).toFixed(2)}/{p.unit}</span>
                          </button>
                        ))}
                      </div>
                    ))}
                  </div>
                </details>
              )}

              {/* Items */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <p className="text-[11px] font-bold uppercase text-[#64748b]">Positionen</p>
                  <button onClick={addItem} data-testid="add-invoice-item" className="text-xs inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#22C55E] text-white font-bold"><Plus size={12} />Eigene Position</button>
                </div>
                <div className="space-y-2">
                  {editing.items.map((it, i) => (
                    <div key={i} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center bg-slate-50 rounded-xl p-2.5">
                      <input placeholder="Beschreibung" value={it.description} onChange={(e) => updateItem(i, "description", e.target.value)} data-testid={`item-desc-${i}`} className="sm:col-span-6 px-3 py-2 rounded-lg border border-slate-200 focus:border-[#1E88E5] focus:outline-none text-sm" />
                      <div className="grid grid-cols-3 sm:contents gap-2">
                        <input type="number" step="0.01" placeholder="Menge" value={it.quantity} onChange={(e) => updateItem(i, "quantity", e.target.value)} className="sm:col-span-2 px-3 py-2 rounded-lg border border-slate-200 focus:border-[#1E88E5] focus:outline-none text-sm text-right" />
                        <input type="number" step="0.01" placeholder="Preis" value={it.unitPrice} onChange={(e) => updateItem(i, "unitPrice", e.target.value)} className="sm:col-span-3 px-3 py-2 rounded-lg border border-slate-200 focus:border-[#1E88E5] focus:outline-none text-sm text-right" />
                        <button onClick={() => removeItem(i)} className="sm:col-span-1 w-full sm:w-8 h-9 sm:h-8 sm:mx-auto rounded-lg bg-white hover:bg-[#E63946] hover:text-white flex items-center justify-center"><Trash2 size={14} /></button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Totals */}
              <div className="bg-[#0f172a] text-white rounded-xl p-4 space-y-1 text-sm">
                <div className="flex justify-between"><span className="text-white/70">Zwischensumme</span><span>{fmtMoney(subtotal, editing.currency)}</span></div>
                <div className="flex justify-between"><span className="text-white/70">MwSt ({editing.vatRate ?? 0}%)</span><span>{fmtMoney(vatAmount, editing.currency)}</span></div>
                <div className="flex justify-between text-base font-extrabold border-t border-white/10 pt-2 mt-2"><span>Total</span><span className="text-[#FFC107]">{fmtMoney(total, editing.currency)}</span></div>
              </div>

              <textarea placeholder="Hinweise / Zahlungsbedingungen" value={editing.notes} onChange={(e) => setEditing({ ...editing, notes: e.target.value })} rows={2} className="w-full px-3 py-2.5 rounded-lg border border-slate-200 focus:border-[#1E88E5] focus:outline-none text-sm resize-y" />

              <div className="flex justify-end gap-2 pt-2 flex-wrap">
                <button onClick={() => setEditing(null)} className="px-4 py-2.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-[#0f172a] font-bold text-sm">Abbrechen</button>
                {editing.id && (
                  <button onClick={() => openPreview(editing)} className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#1E88E5] hover:bg-[#1976D2] text-white font-bold text-sm"><Eye size={15} /> Vorschau</button>
                )}
                <button onClick={save} disabled={saving || !editing.clientName || editing.items.length === 0} data-testid="save-invoice-btn" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#E63946] hover:bg-[#c5303d] disabled:opacity-50 text-white font-bold text-sm">
                  {saving ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />} Speichern
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* PREVIEW MODAL */}
      {preview && (
        <div className="fixed inset-0 z-[60] bg-black/80 flex items-center justify-center p-2 sm:p-4" onClick={closePreview} data-testid="invoice-preview-modal">
          <div className="bg-white rounded-2xl w-full max-w-5xl h-[92vh] flex flex-col overflow-hidden" onClick={(e) => e.stopPropagation()}>
            <div className="bg-[#0f172a] text-white px-4 sm:px-5 py-3 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <FileText size={18} className="shrink-0" />
                <h3 className="font-extrabold truncate text-sm sm:text-base">Vorschau · {preview.invoice.type === "offer" ? "Offerte" : "Rechnung"} {preview.invoice.number || ""}</h3>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {preview.url && (
                  <>
                    <a href={preview.url} target="_blank" rel="noreferrer" className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-bold"><Eye size={13} /> Tab</a>
                    <button onClick={() => downloadPdf(preview.invoice)} className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#22C55E] hover:bg-[#16a34a] text-white text-xs font-bold"><Download size={13} /> Download</button>
                  </>
                )}
                <button onClick={closePreview} className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center"><X size={18} /></button>
              </div>
            </div>
            <div className="flex-1 bg-slate-100 overflow-hidden relative">
              {previewLoading || !preview.url ? (
                <div className="h-full flex items-center justify-center text-[#64748b]"><Loader2 className="animate-spin mr-2" /> PDF wird generiert…</div>
              ) : (
                <>
                  <object data={preview.url} type="application/pdf" className="w-full h-full">
                    <embed src={preview.url} type="application/pdf" className="w-full h-full" />
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-6 bg-slate-50">
                      <FileText size={48} className="text-[#64748b] mb-3" />
                      <p className="text-[#0f172a] font-semibold">Browser zeigt PDFs nicht inline.</p>
                      <div className="flex gap-2 mt-4 flex-wrap justify-center">
                        <a href={preview.url} target="_blank" rel="noreferrer" className="px-5 py-2.5 rounded-lg bg-[#1E88E5] text-white font-bold text-sm">In neuem Tab öffnen</a>
                        <button onClick={() => downloadPdf(preview.invoice)} className="px-5 py-2.5 rounded-lg bg-[#22C55E] text-white font-bold text-sm">Herunterladen</button>
                      </div>
                    </div>
                  </object>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* SEND MODAL */}
      {sending && (
        <div className="fixed inset-0 z-[60] bg-black/70 flex items-center justify-center p-3" onClick={() => setSending(null)}>
          <div className="bg-white rounded-2xl max-w-lg w-full" onClick={(e) => e.stopPropagation()}>
            <div className="bg-gradient-to-r from-[#FFC107] to-[#FF9800] text-[#0f172a] p-4 rounded-t-2xl flex items-center justify-between">
              <h3 className="font-extrabold flex items-center gap-2"><Send size={18} /> Per E-Mail senden</h3>
              <button onClick={() => setSending(null)} className="w-8 h-8 rounded-full bg-black/10 hover:bg-black/20 flex items-center justify-center"><X size={16} /></button>
            </div>
            <div className="p-5 space-y-3">
              <p className="text-xs text-[#64748b]">PDF wird automatisch als Anhang mitgesendet.</p>
              <label className="block"><span className="text-[11px] font-bold uppercase text-[#64748b]">An *</span><input type="email" value={sendForm.to} onChange={(e) => setSendForm({ ...sendForm, to: e.target.value })} data-testid="send-to" className="w-full mt-1 px-3 py-2.5 rounded-lg border border-slate-200 focus:border-[#1E88E5] focus:outline-none text-sm" /></label>
              <label className="block"><span className="text-[11px] font-bold uppercase text-[#64748b]">CC (optional)</span><input value={sendForm.cc} onChange={(e) => setSendForm({ ...sendForm, cc: e.target.value })} placeholder="kommagetrennt" className="w-full mt-1 px-3 py-2.5 rounded-lg border border-slate-200 focus:border-[#1E88E5] focus:outline-none text-sm" /></label>
              <label className="block"><span className="text-[11px] font-bold uppercase text-[#64748b]">Betreff</span><input value={sendForm.subject} onChange={(e) => setSendForm({ ...sendForm, subject: e.target.value })} className="w-full mt-1 px-3 py-2.5 rounded-lg border border-slate-200 focus:border-[#1E88E5] focus:outline-none text-sm" /></label>
              <label className="block"><span className="text-[11px] font-bold uppercase text-[#64748b]">Nachricht (leer = Standardtext)</span><textarea rows={5} value={sendForm.message} onChange={(e) => setSendForm({ ...sendForm, message: e.target.value })} className="w-full mt-1 px-3 py-2.5 rounded-lg border border-slate-200 focus:border-[#1E88E5] focus:outline-none text-sm" /></label>
              <div className="flex justify-end gap-2 pt-2">
                <button onClick={() => setSending(null)} className="px-4 py-2.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-[#0f172a] font-bold text-sm">Abbrechen</button>
                <button onClick={doSend} disabled={sendBusy || !sendForm.to} data-testid="send-confirm-btn" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#E63946] hover:bg-[#c5303d] disabled:opacity-50 text-white font-bold text-sm">
                  {sendBusy ? <Loader2 size={15} className="animate-spin" /> : <Send size={15} />} Jetzt senden
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
