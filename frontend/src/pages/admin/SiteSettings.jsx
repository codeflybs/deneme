import React, { useCallback, useEffect, useState } from "react";
import { Loader2, Save, Plus, Trash2, GripVertical, ArrowUp, ArrowDown, CheckCircle2, AlertTriangle, Eye } from "lucide-react";
import api from "../../api";
import { useSiteSettings } from "../../contexts/SiteSettingsContext";

const Field = ({ label, hint, children }) => (
  <label className="block">
    <span className="block text-xs font-bold uppercase tracking-wider text-[#64748b] mb-1.5">{label}</span>
    {children}
    {hint && <span className="block text-[11px] text-[#94a3b8] mt-1">{hint}</span>}
  </label>
);

const Input = (props) => (
  <input {...props} className={`w-full px-3 py-2.5 rounded-lg border border-slate-200 focus:border-[#1E88E5] focus:outline-none text-sm bg-white text-[#0f172a] ${props.className || ""}`} />
);
const TextArea = (props) => (
  <textarea {...props} className={`w-full px-3 py-2.5 rounded-lg border border-slate-200 focus:border-[#1E88E5] focus:outline-none text-sm bg-white text-[#0f172a] resize-y ${props.className || ""}`} />
);

const TabBtn = ({ active, onClick, children, testid }) => (
  <button type="button" onClick={onClick} data-testid={testid}
    className={`px-3.5 py-2 rounded-lg text-[13px] font-bold transition whitespace-nowrap shrink-0 ${active ? "bg-[#0f172a] text-white" : "bg-slate-100 text-[#0f172a] hover:bg-slate-200"}`}>
    {children}
  </button>
);

const TABS = [
  { id: "hero", label: "Hero" },
  { id: "header", label: "Header / Nav" },
  { id: "badge", label: "Support-Badge" },
  { id: "buttons", label: "Buttons" },
  { id: "partners", label: "Partner" },
  { id: "stats", label: "Statistiken" },
  { id: "howwework", label: "Wie wir arbeiten" },
  { id: "features", label: "Features" },
  { id: "whyus", label: "Warum wir" },
  { id: "promo", label: "Promo-Video" },
  { id: "footer", label: "Footer" },
];

const moveItem = (arr, from, to) => {
  if (to < 0 || to >= arr.length) return arr;
  const next = [...arr];
  const [m] = next.splice(from, 1);
  next.splice(to, 0, m);
  return next;
};

const RowControls = ({ onUp, onDown, onDel }) => (
  <>
    <button onClick={onUp} className="w-8 h-8 rounded-lg bg-white hover:bg-slate-200 flex items-center justify-center"><ArrowUp size={14} /></button>
    <button onClick={onDown} className="w-8 h-8 rounded-lg bg-white hover:bg-slate-200 flex items-center justify-center"><ArrowDown size={14} /></button>
    <button onClick={onDel} className="w-8 h-8 rounded-lg bg-white hover:bg-[#E63946] hover:text-white flex items-center justify-center"><Trash2 size={14} /></button>
  </>
);

export default function SiteSettings() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [tab, setTab] = useState("hero");
  const { reload } = useSiteSettings();

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const r = await api.get("/site-settings");
      setData(r.data);
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  const update = (k, v) => setData((d) => ({ ...d, [k]: v }));

  const save = async () => {
    setSaving(true);
    setFeedback(null);
    try {
      await api.put("/admin/site-settings", data);
      setFeedback({ type: "ok", text: "Einstellungen gespeichert. Lade die Startseite neu, um die Änderungen zu sehen." });
      reload();
    } catch (e) {
      setFeedback({ type: "err", text: e?.response?.data?.detail || e.message || "Fehler beim Speichern" });
    } finally {
      setSaving(false);
      setTimeout(() => setFeedback(null), 6000);
    }
  };

  if (loading || !data) return <div className="p-12 text-center"><Loader2 className="animate-spin mx-auto" /></div>;

  // Generic helpers
  const arrUpd = (key, idx, mod) => update(key, data[key].map((it, i) => (i === idx ? (typeof mod === "function" ? mod(it) : mod) : it)));
  const arrAdd = (key, def) => update(key, [...(data[key] || []), def]);
  const arrDel = (key, idx) => update(key, data[key].filter((_, i) => i !== idx));
  const arrMov = (key, idx, dir) => update(key, moveItem(data[key], idx, idx + dir));

  return (
    <div data-testid="site-settings-page">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-3xl font-extrabold text-[#0f172a]">Website-Inhalte</h1>
          <p className="text-[#64748b] mt-1">Komplette Site bearbeiten – von Header bis Footer</p>
        </div>
        <div className="flex gap-2">
          <a href="/" target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-[#0f172a] font-bold text-sm transition">
            <Eye size={15} /> Vorschau
          </a>
          <button onClick={save} disabled={saving} data-testid="save-settings-button"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#E63946] hover:bg-[#c5303d] disabled:opacity-50 text-white font-bold text-sm transition">
            {saving ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
            {saving ? "Speichern..." : "Speichern"}
          </button>
        </div>
      </div>

      {feedback && (
        <div className={`mt-4 flex items-start gap-2 text-sm rounded-lg p-3 ${
          feedback.type === "ok" ? "bg-emerald-50 border border-emerald-200 text-emerald-800" : "bg-red-50 border border-red-200 text-red-800"
        }`}>
          {feedback.type === "ok" ? <CheckCircle2 size={16} className="mt-0.5 shrink-0" /> : <AlertTriangle size={16} className="mt-0.5 shrink-0" />}
          <span>{feedback.text}</span>
        </div>
      )}

      <div className="mt-6 flex gap-2 overflow-x-auto pb-1 scrollbar-hide -mx-4 px-4 sm:mx-0 sm:px-0 sm:flex-wrap">
        {TABS.map((t) => (
          <TabBtn key={t.id} active={tab === t.id} onClick={() => setTab(t.id)} testid={`tab-${t.id}`}>{t.label}</TabBtn>
        ))}
      </div>

      <div className="bg-white rounded-2xl shadow-card p-4 sm:p-6 mt-4 space-y-5">
        {/* HERO */}
        {tab === "hero" && (
          <>
            <Field label="Hero Untertitel" hint="Markiere gelbe Highlights mit <y>...</y>. Zeilenumbrüche mit Enter.">
              <TextArea rows={4} value={data.heroSubtitle} onChange={(e) => update("heroSubtitle", e.target.value)} data-testid="hero-subtitle-input" />
            </Field>
            <Field label="Hero Tagline"><Input value={data.heroTagline} onChange={(e) => update("heroTagline", e.target.value)} /></Field>
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-bold uppercase tracking-wider text-[#64748b]">Slides ({data.heroSlides?.length || 0})</span>
                <button onClick={() => arrAdd("heroSlides", { highlight: "Neu", word: "Webdesign" })} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#1E88E5] text-white text-xs font-bold"><Plus size={13} /> Slide</button>
              </div>
              <div className="space-y-2">
                {(data.heroSlides || []).map((sl, i) => (
                  <div key={i} className="flex gap-2 items-center bg-slate-50 rounded-xl p-3">
                    <GripVertical size={16} className="text-[#94a3b8]" />
                    <Input placeholder="Highlight" value={sl.highlight} onChange={(e) => arrUpd("heroSlides", i, { ...sl, highlight: e.target.value })} />
                    <Input placeholder="Word" value={sl.word} onChange={(e) => arrUpd("heroSlides", i, { ...sl, word: e.target.value })} />
                    <RowControls onUp={() => arrMov("heroSlides", i, -1)} onDown={() => arrMov("heroSlides", i, 1)} onDel={() => arrDel("heroSlides", i)} />
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        {/* HEADER / NAV */}
        {tab === "header" && (
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-[#64748b]">Navigations-Menü ({data.navItems?.length || 0})</span>
              <button onClick={() => arrAdd("navItems", { label: "neu", href: "#neu" })} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#1E88E5] text-white text-xs font-bold"><Plus size={13} /> Eintrag</button>
            </div>
            <div className="space-y-2">
              {(data.navItems || []).map((n, i) => (
                <div key={i} className="flex gap-2 items-center bg-slate-50 rounded-xl p-3">
                  <Input placeholder="Label (z.B. start)" value={n.label} onChange={(e) => arrUpd("navItems", i, { ...n, label: e.target.value })} data-testid={`nav-label-${i}`} />
                  <Input placeholder="Link (#start oder /faq)" value={n.href} onChange={(e) => arrUpd("navItems", i, { ...n, href: e.target.value })} data-testid={`nav-href-${i}`} />
                  <RowControls onUp={() => arrMov("navItems", i, -1)} onDown={() => arrMov("navItems", i, 1)} onDel={() => arrDel("navItems", i)} />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* BADGE */}
        {tab === "badge" && (
          <>
            <label className="flex items-center gap-3 select-none">
              <input type="checkbox" checked={data.badgeEnabled} onChange={(e) => update("badgeEnabled", e.target.checked)} className="w-4 h-4 accent-[#E63946]" />
              <span className="text-sm font-semibold text-[#0f172a]">Badge anzeigen</span>
            </label>
            <div className="grid md:grid-cols-2 gap-4">
              <Field label="Zahl"><Input value={data.badgeNumber} onChange={(e) => update("badgeNumber", e.target.value)} /></Field>
              <Field label="Einheit"><Input value={data.badgeUnit} onChange={(e) => update("badgeUnit", e.target.value)} /></Field>
              <Field label="Text 1"><Input value={data.badgeText1} onChange={(e) => update("badgeText1", e.target.value)} /></Field>
              <Field label="Text 2 (gelb)"><Input value={data.badgeText2} onChange={(e) => update("badgeText2", e.target.value)} /></Field>
              <Field label="Footer 1"><Input value={data.badgeFooter1} onChange={(e) => update("badgeFooter1", e.target.value)} /></Field>
              <Field label="Footer 2"><Input value={data.badgeFooter2} onChange={(e) => update("badgeFooter2", e.target.value)} /></Field>
            </div>
          </>
        )}

        {/* BUTTONS */}
        {tab === "buttons" && (
          <div className="grid md:grid-cols-2 gap-5">
            <div className="bg-slate-50 rounded-xl p-4 space-y-3">
              <p className="text-xs font-bold uppercase tracking-wider text-[#E63946]">Roter Button (Kontakt)</p>
              <Field label="Klein"><Input value={data.btnContactSmall} onChange={(e) => update("btnContactSmall", e.target.value)} /></Field>
              <Field label="Gross"><Input value={data.btnContactLarge} onChange={(e) => update("btnContactLarge", e.target.value)} /></Field>
            </div>
            <div className="bg-slate-50 rounded-xl p-4 space-y-3">
              <p className="text-xs font-bold uppercase tracking-wider text-[#1E88E5]">Blauer Button (Angebot)</p>
              <Field label="Klein"><Input value={data.btnQuoteSmall} onChange={(e) => update("btnQuoteSmall", e.target.value)} /></Field>
              <Field label="Gross"><Input value={data.btnQuoteLarge} onChange={(e) => update("btnQuoteLarge", e.target.value)} /></Field>
            </div>
          </div>
        )}

        {/* PARTNERS */}
        {tab === "partners" && (
          <>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-[#64748b]">Partner ({data.partners?.length || 0})</span>
              <button onClick={() => arrAdd("partners", "NEUER PARTNER")} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#1E88E5] text-white text-xs font-bold"><Plus size={13} /> Partner</button>
            </div>
            <div className="space-y-2">
              {(data.partners || []).map((p, i) => (
                <div key={i} className="flex gap-2 items-center bg-slate-50 rounded-xl p-3">
                  <Input value={p} onChange={(e) => arrUpd("partners", i, e.target.value)} />
                  <RowControls onUp={() => arrMov("partners", i, -1)} onDown={() => arrMov("partners", i, 1)} onDel={() => arrDel("partners", i)} />
                </div>
              ))}
            </div>
            <div className="border-t pt-4 grid md:grid-cols-2 gap-4">
              <Field label="Sterne"><Input value={data.ratingStars} onChange={(e) => update("ratingStars", e.target.value)} /></Field>
              <Field label="Bewertungstext"><Input value={data.ratingText} onChange={(e) => update("ratingText", e.target.value)} /></Field>
            </div>
          </>
        )}

        {/* STATS */}
        {tab === "stats" && (
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-[#64748b]">Statistiken ({data.stats?.length || 0})</span>
              <button onClick={() => arrAdd("stats", { number: "100", suffix: "+", label: "Neu" })} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#1E88E5] text-white text-xs font-bold"><Plus size={13} /> Stat</button>
            </div>
            <div className="space-y-2">
              {(data.stats || []).map((st, i) => (
                <div key={i} className="grid grid-cols-12 gap-2 items-center bg-slate-50 rounded-xl p-3">
                  <div className="col-span-3"><Input placeholder="Zahl" value={st.number} onChange={(e) => arrUpd("stats", i, { ...st, number: e.target.value })} /></div>
                  <div className="col-span-1"><Input placeholder="+" value={st.suffix} onChange={(e) => arrUpd("stats", i, { ...st, suffix: e.target.value })} /></div>
                  <div className="col-span-6"><Input placeholder="Label" value={st.label} onChange={(e) => arrUpd("stats", i, { ...st, label: e.target.value })} /></div>
                  <div className="col-span-2 flex gap-1 justify-end"><RowControls onUp={() => arrMov("stats", i, -1)} onDown={() => arrMov("stats", i, 1)} onDel={() => arrDel("stats", i)} /></div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* HOWWEWORK */}
        {tab === "howwework" && (
          <>
            <div className="grid md:grid-cols-2 gap-4">
              <Field label="Titel"><Input value={data.howWeWorkTitle} onChange={(e) => update("howWeWorkTitle", e.target.value)} /></Field>
              <Field label="Untertitel"><Input value={data.howWeWorkSubtitle} onChange={(e) => update("howWeWorkSubtitle", e.target.value)} /></Field>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-[#64748b]">Schritte ({data.workSteps?.length || 0})</span>
              <button onClick={() => arrAdd("workSteps", { color: "#22C55E", title: "Neuer Schritt", desc: "", icon: "code" })} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#1E88E5] text-white text-xs font-bold"><Plus size={13} /> Schritt</button>
            </div>
            <div className="space-y-3">
              {(data.workSteps || []).map((s, i) => (
                <div key={i} className="bg-slate-50 rounded-xl p-3 space-y-2">
                  <div className="grid grid-cols-12 gap-2">
                    <Input className="col-span-2" placeholder="#hex" value={s.color} onChange={(e) => arrUpd("workSteps", i, { ...s, color: e.target.value })} />
                    <Input className="col-span-3" placeholder="Icon (presentation, palette, code, rocket, shield-check, globe)" value={s.icon} onChange={(e) => arrUpd("workSteps", i, { ...s, icon: e.target.value })} />
                    <Input className="col-span-5" placeholder="Titel" value={s.title} onChange={(e) => arrUpd("workSteps", i, { ...s, title: e.target.value })} />
                    <div className="col-span-2 flex gap-1 justify-end"><RowControls onUp={() => arrMov("workSteps", i, -1)} onDown={() => arrMov("workSteps", i, 1)} onDel={() => arrDel("workSteps", i)} /></div>
                  </div>
                  <TextArea rows={2} placeholder="Beschreibung" value={s.desc} onChange={(e) => arrUpd("workSteps", i, { ...s, desc: e.target.value })} />
                </div>
              ))}
            </div>
          </>
        )}

        {/* FEATURES */}
        {tab === "features" && (
          <>
            <div className="grid md:grid-cols-2 gap-4">
              <Field label="Titel"><Input value={data.featuresTitle} onChange={(e) => update("featuresTitle", e.target.value)} /></Field>
              <Field label="Untertitel"><Input value={data.featuresSubtitle} onChange={(e) => update("featuresSubtitle", e.target.value)} /></Field>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-[#64748b]">Features ({data.features?.length || 0})</span>
              <button onClick={() => arrAdd("features", { title: "Neu", desc: "" })} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#1E88E5] text-white text-xs font-bold"><Plus size={13} /> Feature</button>
            </div>
            <div className="space-y-3">
              {(data.features || []).map((f, i) => (
                <div key={i} className="bg-slate-50 rounded-xl p-3 space-y-2">
                  <div className="flex gap-2">
                    <Input placeholder="Titel" value={f.title} onChange={(e) => arrUpd("features", i, { ...f, title: e.target.value })} />
                    <RowControls onUp={() => arrMov("features", i, -1)} onDown={() => arrMov("features", i, 1)} onDel={() => arrDel("features", i)} />
                  </div>
                  <TextArea rows={2} placeholder="Beschreibung" value={f.desc} onChange={(e) => arrUpd("features", i, { ...f, desc: e.target.value })} />
                </div>
              ))}
            </div>
          </>
        )}

        {/* WHYUS / REASONS */}
        {tab === "whyus" && (
          <>
            <div className="grid md:grid-cols-2 gap-4">
              <Field label="Titel"><Input value={data.whyUsTitle} onChange={(e) => update("whyUsTitle", e.target.value)} /></Field>
              <Field label="Untertitel"><Input value={data.whyUsSubtitle} onChange={(e) => update("whyUsSubtitle", e.target.value)} /></Field>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-[#64748b]">Gründe ({data.reasons?.length || 0})</span>
              <button onClick={() => arrAdd("reasons", { title: "Neuer Grund", desc: "" })} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#1E88E5] text-white text-xs font-bold"><Plus size={13} /> Grund</button>
            </div>
            <div className="space-y-3">
              {(data.reasons || []).map((r, i) => (
                <div key={i} className="bg-slate-50 rounded-xl p-3 space-y-2">
                  <div className="flex gap-2">
                    <Input placeholder="Titel" value={r.title} onChange={(e) => arrUpd("reasons", i, { ...r, title: e.target.value })} />
                    <RowControls onUp={() => arrMov("reasons", i, -1)} onDown={() => arrMov("reasons", i, 1)} onDel={() => arrDel("reasons", i)} />
                  </div>
                  <TextArea rows={2} placeholder="Beschreibung" value={r.desc} onChange={(e) => arrUpd("reasons", i, { ...r, desc: e.target.value })} />
                </div>
              ))}
            </div>
          </>
        )}

        {/* PROMO VIDEO */}
        {tab === "promo" && (
          <div className="space-y-4">
            <Field label="YouTube/Vimeo URL"><Input value={data.promoVideoUrl} onChange={(e) => update("promoVideoUrl", e.target.value)} /></Field>
            <Field label="Titel"><Input value={data.promoVideoTitle} onChange={(e) => update("promoVideoTitle", e.target.value)} /></Field>
            <Field label="Untertitel"><Input value={data.promoVideoSubtitle} onChange={(e) => update("promoVideoSubtitle", e.target.value)} /></Field>
          </div>
        )}

        {/* FOOTER */}
        {tab === "footer" && (
          <>
            <Field label="Über-Text" hint="Erscheint zentriert im Footer."><TextArea rows={3} value={data.footerAbout} onChange={(e) => update("footerAbout", e.target.value)} /></Field>
            <div className="grid md:grid-cols-2 gap-4">
              <Field label="Adresse"><Input value={data.footerAddress} onChange={(e) => update("footerAddress", e.target.value)} /></Field>
              <Field label="Telefon"><Input value={data.footerPhone} onChange={(e) => update("footerPhone", e.target.value)} /></Field>
              <Field label="E-Mail"><Input value={data.footerEmail} onChange={(e) => update("footerEmail", e.target.value)} /></Field>
              <Field label="Copyright"><Input value={data.footerCopyright} onChange={(e) => update("footerCopyright", e.target.value)} /></Field>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold uppercase tracking-wider text-[#64748b]">Service-Links ({data.footerLinks?.length || 0})</span>
                <button onClick={() => arrAdd("footerLinks", "Neuer Link")} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#1E88E5] text-white text-xs font-bold"><Plus size={13} /> Link</button>
              </div>
              <div className="space-y-2">
                {(data.footerLinks || []).map((l, i) => (
                  <div key={i} className="flex gap-2 items-center bg-slate-50 rounded-xl p-2">
                    <Input value={l} onChange={(e) => arrUpd("footerLinks", i, e.target.value)} />
                    <RowControls onUp={() => arrMov("footerLinks", i, -1)} onDown={() => arrMov("footerLinks", i, 1)} onDel={() => arrDel("footerLinks", i)} />
                  </div>
                ))}
              </div>
            </div>

            <div className="border-t pt-4">
              <p className="text-xs font-bold uppercase tracking-wider text-[#64748b] mb-3">Social Media URLs</p>
              <div className="grid md:grid-cols-2 gap-3">
                {["facebook", "instagram", "linkedin", "twitter", "youtube"].map((k) => (
                  <Field key={k} label={k}>
                    <Input
                      placeholder={`https://${k}.com/...`}
                      value={(data.footerSocial || {})[k] || ""}
                      onChange={(e) => update("footerSocial", { ...(data.footerSocial || {}), [k]: e.target.value })}
                    />
                  </Field>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
