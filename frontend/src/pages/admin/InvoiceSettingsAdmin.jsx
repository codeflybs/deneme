import React, { useEffect, useState } from "react";
import { Loader2, Save, CheckCircle2, AlertTriangle, Building2 } from "lucide-react";
import api from "../../api";

const FIELDS = [
  { k: "companyName", l: "Firmenname *", w: 12 },
  { k: "companyStreet", l: "Strasse + Nr.", w: 8 },
  { k: "companyVat", l: "MwSt-Nr (CHE-...)", w: 4 },
  { k: "companyZip", l: "PLZ", w: 3 },
  { k: "companyCity", l: "Ort", w: 6 },
  { k: "companyCountry", l: "Land", w: 3 },
  { k: "companyEmail", l: "E-Mail", w: 6 },
  { k: "companyPhone", l: "Telefon", w: 6 },
  { k: "iban", l: "IBAN / QR-IBAN *", w: 8 },
  { k: "currency", l: "Währung", w: 2 },
  { k: "defaultVatRate", l: "MwSt-Standard %", w: 2, type: "number", step: "0.1" },
  { k: "invoicePrefix", l: "Rechnungs-Präfix", w: 4 },
  { k: "nextInvoiceNumber", l: "Nächste Nummer", w: 4, type: "number" },
  { k: "language", l: "Sprache", w: 4 },
];

export default function InvoiceSettingsAdmin() {
  const [d, setD] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    api.get("/admin/invoice-settings")
      .then((r) => setD(r.data))
      .finally(() => setLoading(false));
  }, []);

  const save = async () => {
    if (!d) return;
    setSaving(true); setFeedback(null);
    try {
      const payload = { ...d };
      payload.defaultVatRate = Number(payload.defaultVatRate) || 8.1;
      payload.nextInvoiceNumber = Number(payload.nextInvoiceNumber) || 1;
      await api.put("/admin/invoice-settings", payload);
      setFeedback({ type: "ok", text: "Einstellungen gespeichert." });
    } catch (e) {
      setFeedback({ type: "err", text: e?.response?.data?.detail || e.message });
    } finally { setSaving(false); setTimeout(() => setFeedback(null), 6000); }
  };

  if (loading || !d) return <div className="p-12 text-center"><Loader2 className="animate-spin mx-auto" /></div>;

  return (
    <div data-testid="invoice-settings-page">
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div>
          <h1 className="text-3xl font-extrabold text-[#0f172a] flex items-center gap-2"><Building2 size={26} /> Rechnungs-Einstellungen</h1>
          <p className="text-[#64748b] mt-1">Schweizer QR-Bill: Firmen-, Bank- & Standardwerte</p>
        </div>
        <button onClick={save} disabled={saving} data-testid="save-invoice-settings" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#E63946] hover:bg-[#c5303d] disabled:opacity-50 text-white font-bold text-sm transition">
          {saving ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
          Speichern
        </button>
      </div>

      {feedback && (
        <div className={`mt-4 flex items-start gap-2 text-sm rounded-lg p-3 ${feedback.type === "ok" ? "bg-emerald-50 border border-emerald-200 text-emerald-800" : "bg-red-50 border border-red-200 text-red-800"}`}>
          {feedback.type === "ok" ? <CheckCircle2 size={16} className="mt-0.5 shrink-0" /> : <AlertTriangle size={16} className="mt-0.5 shrink-0" />}
          <span>{feedback.text}</span>
        </div>
      )}

      <div className="bg-white rounded-2xl shadow-card p-6 mt-6">
        <div className="grid grid-cols-12 gap-4">
          {FIELDS.map((f) => (
            <label key={f.k} className={`col-span-12 md:col-span-${f.w} block`}>
              <span className="text-xs font-bold text-[#64748b] uppercase tracking-wider">{f.l}</span>
              <input
                type={f.type || "text"}
                step={f.step}
                value={d[f.k] ?? ""}
                onChange={(e) => setD({ ...d, [f.k]: e.target.value })}
                data-testid={`inv-set-${f.k}`}
                className="w-full mt-1 px-3 py-2.5 rounded-lg border border-slate-200 focus:border-[#1E88E5] focus:outline-none text-sm bg-white text-[#0f172a]"
              />
            </label>
          ))}
          <label className="col-span-12 block">
            <span className="text-xs font-bold text-[#64748b] uppercase tracking-wider">Zahlungsbedingungen-Text</span>
            <textarea rows={2} value={d.paymentTerms || ""} onChange={(e) => setD({ ...d, paymentTerms: e.target.value })} className="w-full mt-1 px-3 py-2.5 rounded-lg border border-slate-200 focus:border-[#1E88E5] focus:outline-none text-sm" />
          </label>
        </div>

        <div className="mt-6 p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-sm">
          <p className="font-bold mb-1">💡 IBAN vs QR-IBAN</p>
          <p>Standard-IBAN (CH...) verwendet eine SCOR- oder freie Referenz. Eine QR-IBAN (Bankcode 30000–31999) erlaubt strukturierte 27-stellige QR-Referenz und automatische Bankabgleichung. Beide werden unterstützt.</p>
        </div>
      </div>
    </div>
  );
}
