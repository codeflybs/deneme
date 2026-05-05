import React, { useCallback, useEffect, useState } from "react";
import { Loader2, Save, Plus, Trash2, Edit3, X, FileText, Download, Eye } from "lucide-react";
import api from "../../api";

const EMPTY_ITEM = { description: "", quantity: 1, unitPrice: 0 };
const EMPTY = {
  title: "",
  intro: "",
  notes: "",
  clientName: "",
  clientStreet: "",
  clientZip: "",
  clientCity: "",
  clientCountry: "CH",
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

// Read JSON error from blob response (axios responseType:'blob' returns blob even for errors)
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
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [settings, setSettings] = useState(null);
  const [preview, setPreview] = useState(null); // {url, invoice}
  const [previewLoading, setPreviewLoading] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [r1, r2] = await Promise.all([
        api.get("/admin/invoices"),
        api.get("/admin/invoice-settings"),
      ]);
      setItems(r1.data);
      setSettings(r2.data);
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  const open = (it) => {
    if (it) setEditing({ ...it });
    else setEditing({ ...EMPTY, vatRate: settings?.defaultVatRate ?? 8.1 });
  };

  const updateItem = (i, k, v) => setEditing((e) => {
    const items = [...e.items];
    items[i] = { ...items[i], [k]: v };
    return { ...e, items };
  });
  const addItem = () => setEditing((e) => ({ ...e, items: [...e.items, { ...EMPTY_ITEM }] }));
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
    if (!window.confirm("Rechnung wirklich löschen?")) return;
    await api.delete(`/admin/invoices/${id}`);
    setItems((arr) => arr.filter((x) => x.id !== id));
  };

  const downloadPdf = async (it) => {
    try {
      const r = await api.get(`/admin/invoices/${it.id}/pdf`, { responseType: "blob" });
      const url = window.URL.createObjectURL(new Blob([r.data], { type: "application/pdf" }));
      const a = document.createElement("a");
      a.href = url;
      a.download = `Rechnung-${it.number || it.id}.pdf`;
      a.click();
      setTimeout(() => window.URL.revokeObjectURL(url), 1000);
    } catch (e) {
      const msg = await readErrorBlob(e);
      alert("PDF konnte nicht erstellt werden: " + msg);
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
      const msg = await readErrorBlob(e);
      setPreview(null);
      alert("Vorschau konnte nicht erstellt werden: " + msg);
    } finally {
      setPreviewLoading(false);
    }
  };

  const closePreview = () => {
    if (preview?.url) window.URL.revokeObjectURL(preview.url);
    setPreview(null);
  };

  const settingsIncomplete = !settings?.iban || !settings?.companyName;

  return (
    <div data-testid="invoices-admin-page">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-3xl font-extrabold text-[#0f172a]">Rechnungen (Swiss QR-Bill)</h1>
          <p className="text-[#64748b] mt-1">{items.length} Rechnungen · ISO 20022 konform</p>
        </div>
        <div className="flex gap-2">
          <a href="/admin/invoice-settings" className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-[#0f172a] font-bold text-sm">
            Einstellungen
          </a>
          <button onClick={() => open(null)} disabled={settingsIncomplete} data-testid="new-invoice-btn" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#E63946] hover:bg-[#c5303d] disabled:opacity-50 text-white font-bold text-sm transition">
            <Plus size={15} /> Neue Rechnung
          </button>
        </div>
      </div>

      {settingsIncomplete && (
        <div className="mt-4 p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-sm">
          ⚠️ Bitte zuerst <a href="/admin/invoice-settings" className="font-bold underline">Rechnungs-Einstellungen</a> ausfüllen (Firmenname & IBAN), bevor Rechnungen erstellt werden können.
        </div>
      )}

      <div className="bg-white rounded-2xl shadow-card overflow-hidden mt-6">
        {loading ? (
          <div className="p-12 text-center"><Loader2 className="animate-spin mx-auto" /></div>
        ) : items.length === 0 ? (
          <div className="p-12 text-center text-[#64748b]">Noch keine Rechnungen.</div>
        ) : (
          <div className="overflow-x-auto">
          <table className="w-full text-left min-w-[640px]">
            <thead className="bg-[#f8fafc] border-b border-slate-200">
              <tr>
                <th className="p-4 text-xs uppercase font-bold text-[#64748b]">Nr.</th>
                <th className="p-4 text-xs uppercase font-bold text-[#64748b]">Kunde</th>
                <th className="p-4 text-xs uppercase font-bold text-[#64748b]">Datum</th>
                <th className="p-4 text-xs uppercase font-bold text-[#64748b]">Total</th>
                <th className="p-4 text-xs uppercase font-bold text-[#64748b]">Status</th>
                <th className="p-4 text-right text-xs uppercase font-bold text-[#64748b]">Aktionen</th>
              </tr>
            </thead>
            <tbody>
              {items.map((it) => {
                const st = STATUS_LABELS[it.status] || STATUS_LABELS.draft;
                return (
                  <tr key={it.id} className="border-b border-slate-100 hover:bg-slate-50" data-testid={`invoice-row-${it.id}`}>
                    <td className="p-4 font-semibold text-[#0f172a]">{it.number || "—"}</td>
                    <td className="p-4 text-sm">{it.clientName}</td>
                    <td className="p-4 text-sm text-[#64748b]">{it.issueDate}</td>
                    <td className="p-4 text-sm font-bold">{fmtMoney(it.total, it.currency)}</td>
                    <td className="p-4 text-sm">
                      <span className="text-xs font-bold px-2.5 py-1 rounded-full text-white" style={{ background: st.color }}>{st.label}</span>
                    </td>
                    <td className="p-4 text-right">
                      <div className="inline-flex gap-2">
                        <button onClick={() => openPreview(it)} title="Vorschau" data-testid={`preview-${it.id}`} className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-[#1E88E5] hover:text-white flex items-center justify-center"><Eye size={14} /></button>
                        <button onClick={() => downloadPdf(it)} title="PDF herunterladen" data-testid={`pdf-${it.id}`} className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-[#22C55E] hover:text-white flex items-center justify-center"><Download size={14} /></button>
                        <button onClick={() => open(it)} className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-[#1E88E5] hover:text-white flex items-center justify-center"><Edit3 size={14} /></button>
                        <button onClick={() => remove(it.id)} className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-[#E63946] hover:text-white flex items-center justify-center"><Trash2 size={14} /></button>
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

      {editing && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4" onClick={() => setEditing(null)}>
          <div className="bg-white rounded-2xl max-w-3xl w-full max-h-[92vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="bg-[#0f172a] text-white p-5 rounded-t-2xl flex items-center justify-between sticky top-0 z-10">
              <div className="flex items-center gap-2">
                <FileText size={18} />
                <h2 className="text-lg font-extrabold">{editing.id ? `Rechnung ${editing.number || ""} bearbeiten` : "Neue Rechnung"}</h2>
              </div>
              <button onClick={() => setEditing(null)} className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center"><X size={18} /></button>
            </div>
            <div className="p-5 space-y-4">
              {/* Kunde */}
              <div className="bg-slate-50 rounded-xl p-4 space-y-3">
                <p className="text-xs font-bold uppercase text-[#64748b]">Rechnung an</p>
                <div className="grid grid-cols-2 gap-3">
                  <input placeholder="Firma / Name *" value={editing.clientName} onChange={(e) => setEditing({ ...editing, clientName: e.target.value })} data-testid="inv-client-name" className="px-3 py-2.5 rounded-lg border border-slate-200 focus:border-[#1E88E5] focus:outline-none text-sm" />
                  <input placeholder="E-Mail" value={editing.clientEmail} onChange={(e) => setEditing({ ...editing, clientEmail: e.target.value })} className="px-3 py-2.5 rounded-lg border border-slate-200 focus:border-[#1E88E5] focus:outline-none text-sm" />
                  <input placeholder="Strasse + Nr." value={editing.clientStreet} onChange={(e) => setEditing({ ...editing, clientStreet: e.target.value })} className="col-span-2 px-3 py-2.5 rounded-lg border border-slate-200 focus:border-[#1E88E5] focus:outline-none text-sm" />
                  <input placeholder="PLZ" value={editing.clientZip} onChange={(e) => setEditing({ ...editing, clientZip: e.target.value })} className="px-3 py-2.5 rounded-lg border border-slate-200 focus:border-[#1E88E5] focus:outline-none text-sm" />
                  <input placeholder="Ort" value={editing.clientCity} onChange={(e) => setEditing({ ...editing, clientCity: e.target.value })} className="px-3 py-2.5 rounded-lg border border-slate-200 focus:border-[#1E88E5] focus:outline-none text-sm" />
                </div>
              </div>

              {/* Meta */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <label className="block"><span className="text-xs font-bold uppercase text-[#64748b]">Ausstellungsdatum</span><input type="date" value={editing.issueDate} onChange={(e) => setEditing({ ...editing, issueDate: e.target.value })} className="w-full mt-1 px-3 py-2.5 rounded-lg border border-slate-200 focus:border-[#1E88E5] focus:outline-none text-sm" /></label>
                <label className="block"><span className="text-xs font-bold uppercase text-[#64748b]">Fälligkeit</span><input type="date" value={editing.dueDate} onChange={(e) => setEditing({ ...editing, dueDate: e.target.value })} className="w-full mt-1 px-3 py-2.5 rounded-lg border border-slate-200 focus:border-[#1E88E5] focus:outline-none text-sm" /></label>
                <label className="block"><span className="text-xs font-bold uppercase text-[#64748b]">MwSt %</span><input type="number" step="0.1" value={editing.vatRate ?? ""} onChange={(e) => setEditing({ ...editing, vatRate: e.target.value })} className="w-full mt-1 px-3 py-2.5 rounded-lg border border-slate-200 focus:border-[#1E88E5] focus:outline-none text-sm" /></label>
                <label className="block"><span className="text-xs font-bold uppercase text-[#64748b]">Status</span>
                  <select value={editing.status} onChange={(e) => setEditing({ ...editing, status: e.target.value })} className="w-full mt-1 px-3 py-2.5 rounded-lg border border-slate-200 focus:border-[#1E88E5] focus:outline-none text-sm bg-white">
                    {Object.entries(STATUS_LABELS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                  </select>
                </label>
              </div>

              <input placeholder="Titel (optional)" value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} className="w-full px-3 py-2.5 rounded-lg border border-slate-200 focus:border-[#1E88E5] focus:outline-none text-sm" />
              <textarea placeholder="Einleitungstext" value={editing.intro} onChange={(e) => setEditing({ ...editing, intro: e.target.value })} rows={2} className="w-full px-3 py-2.5 rounded-lg border border-slate-200 focus:border-[#1E88E5] focus:outline-none text-sm resize-y" />

              {/* Items */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <p className="text-xs font-bold uppercase text-[#64748b]">Positionen</p>
                  <button onClick={addItem} data-testid="add-invoice-item" className="text-xs inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#1E88E5] text-white font-bold"><Plus size={12} />Position</button>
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

              {/* Totals preview */}
              <div className="bg-[#0f172a] text-white rounded-xl p-4 space-y-1 text-sm">
                <div className="flex justify-between"><span className="text-white/70">Zwischensumme</span><span>{fmtMoney(subtotal, editing.currency)}</span></div>
                <div className="flex justify-between"><span className="text-white/70">MwSt ({editing.vatRate ?? 0}%)</span><span>{fmtMoney(vatAmount, editing.currency)}</span></div>
                <div className="flex justify-between text-base font-extrabold border-t border-white/10 pt-2 mt-2"><span>Total</span><span className="text-[#FFC107]">{fmtMoney(total, editing.currency)}</span></div>
              </div>

              <textarea placeholder="Hinweise / Zahlungsbedingungen" value={editing.notes} onChange={(e) => setEditing({ ...editing, notes: e.target.value })} rows={2} className="w-full px-3 py-2.5 rounded-lg border border-slate-200 focus:border-[#1E88E5] focus:outline-none text-sm resize-y" />

              <div className="flex justify-end gap-2 pt-2 flex-wrap">
                <button onClick={() => setEditing(null)} className="px-4 py-2.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-[#0f172a] font-bold text-sm">Abbrechen</button>
                {editing.id && (
                  <button onClick={() => openPreview(editing)} data-testid="preview-invoice-btn" className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#1E88E5] hover:bg-[#1976D2] text-white font-bold text-sm">
                    <Eye size={15} /> Vorschau
                  </button>
                )}
                <button onClick={save} disabled={saving || !editing.clientName || editing.items.length === 0} data-testid="save-invoice-btn" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#E63946] hover:bg-[#c5303d] disabled:opacity-50 text-white font-bold text-sm">
                  {saving ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />} {editing.id ? "Speichern" : "Speichern & Rechnungsnr. erzeugen"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Vorschau-Modal */}
      {preview && (
        <div className="fixed inset-0 z-[60] bg-black/80 flex items-center justify-center p-2 sm:p-4" onClick={closePreview} data-testid="invoice-preview-modal">
          <div className="bg-white rounded-2xl w-full max-w-5xl h-[92vh] flex flex-col overflow-hidden" onClick={(e) => e.stopPropagation()}>
            <div className="bg-[#0f172a] text-white px-4 sm:px-5 py-3 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <FileText size={18} className="shrink-0" />
                <h3 className="font-extrabold truncate text-sm sm:text-base">Vorschau · Rechnung {preview.invoice.number || ""}</h3>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {preview.url && (
                  <>
                    <a href={preview.url} target="_blank" rel="noreferrer" className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-bold transition" data-testid="preview-open-tab">
                      <Eye size={13} /> In neuem Tab
                    </a>
                    <button onClick={() => downloadPdf(preview.invoice)} className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#22C55E] hover:bg-[#16a34a] text-white text-xs font-bold transition">
                      <Download size={13} /> Herunterladen
                    </button>
                  </>
                )}
                <button onClick={closePreview} className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center" data-testid="close-preview"><X size={18} /></button>
              </div>
            </div>
            <div className="flex-1 bg-slate-100 overflow-hidden relative">
              {previewLoading || !preview.url ? (
                <div className="h-full flex items-center justify-center text-[#64748b]">
                  <Loader2 className="animate-spin mr-2" /> PDF wird generiert…
                </div>
              ) : (
                <>
                  <object
                    data={preview.url}
                    type="application/pdf"
                    className="w-full h-full"
                    data-testid="invoice-preview-object"
                  >
                    <embed
                      src={preview.url}
                      type="application/pdf"
                      className="w-full h-full"
                    />
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-6 bg-slate-50">
                      <FileText size={48} className="text-[#64748b] mb-3" />
                      <p className="text-[#0f172a] font-semibold">Ihr Browser kann PDFs nicht inline anzeigen.</p>
                      <p className="text-[#64748b] text-sm mt-1">Bitte öffnen Sie die Vorschau in einem neuen Tab oder laden Sie die Datei herunter.</p>
                      <div className="flex gap-2 mt-5 flex-wrap justify-center">
                        <a href={preview.url} target="_blank" rel="noreferrer" className="px-5 py-2.5 rounded-lg bg-[#1E88E5] hover:bg-[#1976D2] text-white font-bold text-sm">
                          In neuem Tab öffnen
                        </a>
                        <button onClick={() => downloadPdf(preview.invoice)} className="px-5 py-2.5 rounded-lg bg-[#22C55E] hover:bg-[#16a34a] text-white font-bold text-sm">
                          Herunterladen
                        </button>
                      </div>
                    </div>
                  </object>
                  {/* Mobile fallback action bar (always visible — embed PDFs hardly render on phones) */}
                  <div className="sm:hidden absolute bottom-0 left-0 right-0 bg-white border-t border-slate-200 p-3 flex gap-2">
                    <a href={preview.url} target="_blank" rel="noreferrer" className="flex-1 text-center px-4 py-2.5 rounded-lg bg-[#1E88E5] text-white font-bold text-sm">
                      Im Tab öffnen
                    </a>
                    <button onClick={() => downloadPdf(preview.invoice)} className="flex-1 text-center px-4 py-2.5 rounded-lg bg-[#22C55E] text-white font-bold text-sm">
                      Herunterladen
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
