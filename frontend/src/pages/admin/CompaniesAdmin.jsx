import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Loader2, Save, Plus, Trash2, Edit3, X, Building2, Star, Image as ImageIcon, Upload,
  CheckCircle2, AlertTriangle,
} from "lucide-react";
import api from "../../api";

const EMPTY = {
  name: "",
  street: "", zip: "", city: "", country: "CH",
  vat: "", email: "", phone: "", website: "",
  iban: "",
  currency: "CHF", defaultVatRate: 8.1,
  paymentTerms: "Zahlbar innert 30 Tagen via beigefügtem QR-Code.",
  nextInvoiceNumber: 1, nextOfferNumber: 1,
  invoicePrefix: "RG-", offerPrefix: "OF-",
  language: "de",
  logo: "",
  isDefault: false,
  color: "#0f172a",
};

const Field = ({ label, hint, children, span = "12 md:6" }) => (
  <label className={`block col-span-${span.split(" ").join(" col-span-")}`}>
    <span className="block text-[11px] font-bold uppercase tracking-wider text-[#64748b] mb-1">{label}</span>
    {children}
    {hint && <span className="block text-[11px] text-[#94a3b8] mt-0.5">{hint}</span>}
  </label>
);

const Input = (props) => (
  <input {...props} className={`w-full px-3 py-2.5 rounded-lg border border-slate-200 focus:border-[#1E88E5] focus:outline-none text-sm bg-white text-[#0f172a] ${props.className || ""}`} />
);

export default function CompaniesAdmin() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const fileRef = useRef(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const r = await api.get("/admin/companies");
      setItems(r.data);
    } finally { setLoading(false); }
  }, []);
  useEffect(() => { load(); }, [load]);

  const save = async () => {
    if (!editing) return;
    setSaving(true);
    setFeedback(null);
    try {
      const payload = {
        ...editing,
        defaultVatRate: Number(editing.defaultVatRate) || 8.1,
        nextInvoiceNumber: Number(editing.nextInvoiceNumber) || 1,
        nextOfferNumber: Number(editing.nextOfferNumber) || 1,
      };
      if (editing.id) {
        await api.put(`/admin/companies/${editing.id}`, payload);
      } else {
        await api.post("/admin/companies", payload);
      }
      setFeedback({ type: "ok", text: "Firma gespeichert." });
      await load();
      setEditing(null);
    } catch (e) {
      setFeedback({ type: "err", text: e?.response?.data?.detail || e.message });
    } finally { setSaving(false); setTimeout(() => setFeedback(null), 5000); }
  };

  const remove = async (id) => {
    if (!window.confirm("Firma wirklich löschen? Bestehende Rechnungen behalten ihre Daten.")) return;
    try {
      await api.delete(`/admin/companies/${id}`);
      await load();
    } catch (e) {
      alert(e?.response?.data?.detail || e.message);
    }
  };

  const onLogoFile = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (f.size > 800 * 1024) {
      alert("Logo zu gross (max 800 KB). Bitte verkleinern.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setEditing((s) => ({ ...s, logo: reader.result }));
    reader.readAsDataURL(f);
  };

  return (
    <div data-testid="companies-admin-page">
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div>
          <h1 className="text-3xl font-extrabold text-[#0f172a] flex items-center gap-2"><Building2 size={26} /> Firmen / Rechnungs-Profile</h1>
          <p className="text-[#64748b] mt-1">{items.length} Firma(en) · Pro Firma: Logo, IBAN, MwSt-Nr, Nummernkreise</p>
        </div>
        <button onClick={() => setEditing({ ...EMPTY, isDefault: items.length === 0 })} data-testid="new-company-btn" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#E63946] hover:bg-[#c5303d] text-white font-bold text-sm transition">
          <Plus size={15} /> Neue Firma
        </button>
      </div>

      {feedback && (
        <div className={`mt-4 flex items-start gap-2 text-sm rounded-lg p-3 ${feedback.type === "ok" ? "bg-emerald-50 border border-emerald-200 text-emerald-800" : "bg-red-50 border border-red-200 text-red-800"}`}>
          {feedback.type === "ok" ? <CheckCircle2 size={16} className="mt-0.5 shrink-0" /> : <AlertTriangle size={16} className="mt-0.5 shrink-0" />}
          <span>{feedback.text}</span>
        </div>
      )}

      <div className="mt-6 grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {loading ? (
          <div className="col-span-full p-12 text-center"><Loader2 className="animate-spin mx-auto" /></div>
        ) : items.length === 0 ? (
          <div className="col-span-full p-12 text-center text-[#64748b] bg-white rounded-2xl">Noch keine Firma. Bitte oben "Neue Firma" klicken.</div>
        ) : (
          items.map((c) => (
            <div key={c.id} className={`bg-white rounded-2xl shadow-card p-5 border-2 transition ${c.isDefault ? "border-[#22C55E]" : "border-transparent"}`} data-testid={`company-card-${c.id}`}>
              <div className="flex items-start justify-between gap-2">
                {c.logo ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={c.logo} alt={c.name} className="h-12 max-w-[140px] object-contain" />
                ) : (
                  <div className="h-12 w-16 rounded-lg bg-slate-100 flex items-center justify-center text-[#94a3b8]"><ImageIcon size={20} /></div>
                )}
                {c.isDefault && (
                  <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-1 rounded-full inline-flex items-center gap-1"><Star size={10} fill="currentColor" /> Standard</span>
                )}
              </div>
              <h3 className="mt-3 font-extrabold text-[#0f172a] text-lg">{c.name}</h3>
              <p className="text-xs text-[#64748b] mt-1">{c.street}<br />{c.zip} {c.city} · {c.country}</p>
              <div className="mt-3 text-xs space-y-0.5">
                <p><span className="text-[#94a3b8]">IBAN:</span> <code className="text-[#0f172a]">{c.iban || "—"}</code></p>
                <p><span className="text-[#94a3b8]">MwSt:</span> {c.defaultVatRate}% · {c.currency}</p>
              </div>
              <div className="mt-4 flex gap-2">
                <button onClick={() => setEditing({ ...c })} className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-[#1E88E5] hover:bg-[#1976D2] text-white text-xs font-bold"><Edit3 size={13} /> Bearbeiten</button>
                <button onClick={() => remove(c.id)} className="px-3 py-2 rounded-lg bg-slate-100 hover:bg-[#E63946] hover:text-white"><Trash2 size={13} /></button>
              </div>
            </div>
          ))
        )}
      </div>

      {editing && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-3" onClick={() => setEditing(null)}>
          <div className="bg-white rounded-2xl max-w-3xl w-full max-h-[94vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="bg-[#0f172a] text-white p-5 rounded-t-2xl flex items-center justify-between sticky top-0 z-10">
              <h2 className="text-lg font-extrabold">{editing.id ? "Firma bearbeiten" : "Neue Firma anlegen"}</h2>
              <button onClick={() => setEditing(null)} className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center"><X size={18} /></button>
            </div>

            <div className="p-5 space-y-5">
              {/* Logo */}
              <div className="bg-slate-50 rounded-xl p-4 flex items-center gap-4">
                {editing.logo ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={editing.logo} alt="Logo" className="h-16 max-w-[160px] object-contain bg-white p-1 rounded" />
                ) : (
                  <div className="h-16 w-24 rounded-lg bg-white flex items-center justify-center text-[#94a3b8]"><ImageIcon size={24} /></div>
                )}
                <div className="flex-1">
                  <p className="text-sm font-bold text-[#0f172a]">Firmenlogo</p>
                  <p className="text-xs text-[#64748b]">PNG/JPG/SVG, max 800 KB. Erscheint oben links auf Rechnungen & Offerten.</p>
                  <div className="flex gap-2 mt-2 flex-wrap">
                    <input ref={fileRef} type="file" accept="image/*" onChange={onLogoFile} className="hidden" data-testid="logo-file" />
                    <button type="button" onClick={() => fileRef.current?.click()} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1E88E5] text-white text-xs font-bold"><Upload size={12} /> Logo hochladen</button>
                    {editing.logo && (
                      <button type="button" onClick={() => setEditing((s) => ({ ...s, logo: "" }))} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-200 hover:bg-slate-300 text-[#0f172a] text-xs font-bold"><Trash2 size={12} /> Entfernen</button>
                    )}
                  </div>
                </div>
              </div>

              {/* Hauptdaten */}
              <div className="grid grid-cols-12 gap-3">
                <Field label="Firmenname *" span="12"><Input value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} data-testid="company-name" /></Field>
                <Field label="Strasse" span="12 md:6"><Input value={editing.street} onChange={(e) => setEditing({ ...editing, street: e.target.value })} /></Field>
                <Field label="MwSt-Nr (CHE-...)" span="12 md:6"><Input value={editing.vat} onChange={(e) => setEditing({ ...editing, vat: e.target.value })} /></Field>
                <Field label="PLZ" span="12 md:3"><Input value={editing.zip} onChange={(e) => setEditing({ ...editing, zip: e.target.value })} /></Field>
                <Field label="Ort" span="12 md:6"><Input value={editing.city} onChange={(e) => setEditing({ ...editing, city: e.target.value })} /></Field>
                <Field label="Land" span="12 md:3"><Input value={editing.country} onChange={(e) => setEditing({ ...editing, country: e.target.value })} /></Field>
                <Field label="E-Mail" span="12 md:6"><Input type="email" value={editing.email} onChange={(e) => setEditing({ ...editing, email: e.target.value })} /></Field>
                <Field label="Telefon" span="12 md:6"><Input value={editing.phone} onChange={(e) => setEditing({ ...editing, phone: e.target.value })} /></Field>
                <Field label="Website" span="12"><Input value={editing.website} onChange={(e) => setEditing({ ...editing, website: e.target.value })} /></Field>
              </div>

              {/* Banking */}
              <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 grid grid-cols-12 gap-3">
                <Field label="IBAN / QR-IBAN *" span="12 md:8"><Input value={editing.iban} onChange={(e) => setEditing({ ...editing, iban: e.target.value })} data-testid="company-iban" placeholder="CH..." /></Field>
                <Field label="Währung" span="12 md:2"><Input value={editing.currency} onChange={(e) => setEditing({ ...editing, currency: e.target.value })} /></Field>
                <Field label="MwSt %" span="12 md:2"><Input type="number" step="0.1" value={editing.defaultVatRate} onChange={(e) => setEditing({ ...editing, defaultVatRate: e.target.value })} /></Field>
              </div>

              {/* Numbering */}
              <div className="grid grid-cols-12 gap-3">
                <Field label="Rechnungs-Präfix" span="12 md:3"><Input value={editing.invoicePrefix} onChange={(e) => setEditing({ ...editing, invoicePrefix: e.target.value })} /></Field>
                <Field label="Nächste Rg.-Nr" span="12 md:3"><Input type="number" value={editing.nextInvoiceNumber} onChange={(e) => setEditing({ ...editing, nextInvoiceNumber: e.target.value })} /></Field>
                <Field label="Offerten-Präfix" span="12 md:3"><Input value={editing.offerPrefix} onChange={(e) => setEditing({ ...editing, offerPrefix: e.target.value })} /></Field>
                <Field label="Nächste Off.-Nr" span="12 md:3"><Input type="number" value={editing.nextOfferNumber} onChange={(e) => setEditing({ ...editing, nextOfferNumber: e.target.value })} /></Field>
              </div>

              <Field label="Zahlungsbedingungen-Text" span="12">
                <textarea rows={2} value={editing.paymentTerms} onChange={(e) => setEditing({ ...editing, paymentTerms: e.target.value })} className="w-full px-3 py-2.5 rounded-lg border border-slate-200 focus:border-[#1E88E5] focus:outline-none text-sm" />
              </Field>

              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={editing.isDefault} onChange={(e) => setEditing({ ...editing, isDefault: e.target.checked })} className="w-4 h-4 accent-[#22C55E]" />
                <span className="text-sm font-semibold text-[#0f172a]">Standard-Firma (für neue Rechnungen vorausgewählt)</span>
              </label>

              <div className="flex justify-end gap-2 pt-2">
                <button onClick={() => setEditing(null)} className="px-4 py-2.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-[#0f172a] font-bold text-sm">Abbrechen</button>
                <button onClick={save} disabled={saving || !editing.name} data-testid="save-company-btn" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#E63946] hover:bg-[#c5303d] disabled:opacity-50 text-white font-bold text-sm">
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
