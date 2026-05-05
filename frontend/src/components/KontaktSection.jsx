import React, { useState } from "react";
import {
  Mail, Phone, MapPin, Clock, MessageSquare, Send, Loader2, CheckCircle2,
  Shield, Zap, Users, Award, Headphones,
} from "lucide-react";
import api from "../api";
import { useSiteSettings } from "../contexts/SiteSettingsContext";

const SUBJECTS = [
  "Allgemeine Anfrage",
  "Webdesign-Projekt",
  "Online-Shop / E-Commerce",
  "Mobile App",
  "SEO & Marketing",
  "Hosting & Wartung",
  "Logo & Branding",
  "Beratung & Strategie",
  "Sonstiges",
];

const EMAIL_REGEX = /\S+@\S+\.\S+/;

const Trust = ({ Icon, title, sub }) => (
  <div className="flex items-start gap-3 group" data-testid="trust-card">
    <div className="w-12 h-12 rounded-xl bg-[#E63946]/10 group-hover:bg-[#E63946] flex items-center justify-center transition-colors shrink-0">
      <Icon size={20} className="text-[#E63946] group-hover:text-white transition-colors" strokeWidth={1.8} />
    </div>
    <div>
      <p className="text-[15px] font-bold text-[#0f172a]">{title}</p>
      <p className="text-[13px] text-[#64748b] mt-0.5 leading-relaxed">{sub}</p>
    </div>
  </div>
);

export default function KontaktSection() {
  const { settings } = useSiteSettings();
  const [data, setData] = useState({
    fullName: "", email: "", phone: "", subject: SUBJECTS[0], message: "",
    accept: false, hp: "", // honeypot
  });
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  const valid =
    data.fullName.trim().length >= 2 &&
    EMAIL_REGEX.test(data.email) &&
    data.message.trim().length >= 10 &&
    data.accept &&
    !data.hp;

  const submit = async (e) => {
    e.preventDefault();
    if (!valid) return;
    setSubmitting(true);
    setError("");
    try {
      await api.post("/contacts", {
        fullName: data.fullName,
        email: data.email,
        phone: data.phone,
        subject: data.subject,
        message: data.message,
      });
      setSuccess(true);
      setData({ fullName: "", email: "", phone: "", subject: SUBJECTS[0], message: "", accept: false, hp: "" });
    } catch {
      setError("Ein Fehler ist aufgetreten. Bitte versuchen Sie es erneut oder rufen Sie uns an.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="kontakt" className="py-24 bg-white relative overflow-hidden" data-testid="kontakt-section">
      {/* Background ornament */}
      <div className="absolute -top-32 -right-32 w-96 h-96 rounded-full bg-[#E63946]/5 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-32 -left-32 w-96 h-96 rounded-full bg-[#1E88E5]/5 blur-3xl pointer-events-none" />

      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 relative">
        <div className="text-center max-w-3xl mx-auto mb-14">
          <p className="text-[#E63946] font-bold tracking-[0.2em] text-xs uppercase">Kontakt</p>
          <h2 className="text-[26px] sm:text-[34px] md:text-[52px] font-extrabold text-[#0f172a] mt-3 leading-tight">
            <span className="section-title-hash">#</span> Lassen Sie uns
            <span className="text-[#E63946]"> reden</span>.
          </h2>
          <p className="text-[#475569] mt-4 text-[16px] leading-relaxed">
            Eine Antwort innerhalb von <span className="font-bold text-[#0f172a]">24 Stunden</span> garantiert.
            Beratung kostenlos & unverbindlich. Wir freuen uns auf Ihr Projekt.
          </p>
        </div>

        {/* Trust Bar */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-5 mb-14 max-w-5xl mx-auto">
          <Trust Icon={Zap} title="< 24h Antwort" sub="Auch am Wochenende" />
          <Trust Icon={Award} title="10+ Jahre" sub="Erfahrung" />
          <Trust Icon={Users} title="2'100+ Kunden" sub="Glücklich gemacht" />
          <Trust Icon={Shield} title="DSG-konform" sub="Schweizer Datenschutz" />
          <Trust Icon={Headphones} title="12 Mt. Support" sub="Inklusive" />
        </div>

        <div className="grid lg:grid-cols-5 gap-8 lg:gap-12 max-w-6xl mx-auto">
          {/* Left: Channels */}
          <aside className="lg:col-span-2 space-y-5">
            <div className="bg-[#0a0a0a] text-white rounded-3xl p-7 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-40 h-40 bg-[#E63946]/30 rounded-full blur-3xl" />
              <h3 className="relative text-xl font-extrabold">Schnellster Weg zu uns.</h3>
              <p className="relative text-white/70 text-sm mt-2 leading-relaxed">
                Wählen Sie den Kanal, der für Sie am bequemsten ist. Wir antworten in jedem.
              </p>

              <div className="relative mt-6 space-y-3">
                <a
                  href={`mailto:${settings.footerEmail || "info@redwork.ch"}`}
                  className="flex items-center gap-3 p-3 rounded-xl bg-white/5 hover:bg-white/10 transition group"
                  data-testid="kontakt-email"
                >
                  <div className="w-10 h-10 rounded-lg bg-[#E63946] flex items-center justify-center shrink-0">
                    <Mail size={17} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[10px] text-white/50 uppercase tracking-wider">E-Mail</p>
                    <p className="text-sm font-semibold truncate">{settings.footerEmail || "info@redwork.ch"}</p>
                  </div>
                </a>

                <a
                  href={`tel:${(settings.footerPhone || "").replace(/\s/g, "")}`}
                  className="flex items-center gap-3 p-3 rounded-xl bg-white/5 hover:bg-white/10 transition"
                  data-testid="kontakt-phone"
                >
                  <div className="w-10 h-10 rounded-lg bg-[#1E88E5] flex items-center justify-center shrink-0">
                    <Phone size={17} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[10px] text-white/50 uppercase tracking-wider">Telefon</p>
                    <p className="text-sm font-semibold">{settings.footerPhone || "+41 44 000 00 00"}</p>
                  </div>
                </a>

                <a
                  href={`https://wa.me/${(settings.footerPhone || "+41440000000").replace(/[^\d]/g, "")}`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-3 p-3 rounded-xl bg-white/5 hover:bg-white/10 transition"
                  data-testid="kontakt-whatsapp"
                >
                  <div className="w-10 h-10 rounded-lg bg-[#22C55E] flex items-center justify-center shrink-0">
                    <MessageSquare size={17} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[10px] text-white/50 uppercase tracking-wider">WhatsApp</p>
                    <p className="text-sm font-semibold">Direkt schreiben</p>
                  </div>
                </a>
              </div>

              <div className="relative border-t border-white/10 mt-6 pt-5 space-y-3">
                <div className="flex items-start gap-3">
                  <MapPin size={16} className="text-[#FFC107] mt-0.5 shrink-0" />
                  <p className="text-sm text-white/85">{settings.footerAddress || "Bahnhofstrasse 1, 8001 Zürich"}</p>
                </div>
                <div className="flex items-start gap-3">
                  <Clock size={16} className="text-[#FFC107] mt-0.5 shrink-0" />
                  <div className="text-sm text-white/85">
                    <p>Mo – Fr: 08:00 – 18:00</p>
                    <p className="text-white/60 text-xs">Sa: nach Vereinbarung · So: geschlossen</p>
                  </div>
                </div>
              </div>
            </div>

            {/* FAQ link */}
            <a
              href="/faq"
              className="block bg-gradient-to-br from-[#E63946] to-[#a8202e] text-white rounded-2xl p-5 hover:shadow-2xl transition group"
              data-testid="kontakt-faq-link"
            >
              <p className="text-xs text-white/80 uppercase tracking-wider font-bold">Vor dem Anruf?</p>
              <p className="text-lg font-extrabold mt-1">800+ Fragen schon beantwortet</p>
              <p className="text-sm text-white/85 mt-2">→ Zur FAQ-Wissensdatenbank</p>
            </a>
          </aside>

          {/* Right: Form */}
          <div className="lg:col-span-3">
            {success ? (
              <div className="bg-white border-2 border-emerald-200 rounded-3xl p-12 text-center" data-testid="kontakt-success">
                <div className="w-20 h-20 mx-auto bg-emerald-50 rounded-full flex items-center justify-center mb-5">
                  <CheckCircle2 size={50} className="text-emerald-500" />
                </div>
                <h3 className="text-2xl font-extrabold text-[#0f172a]">Nachricht angekommen!</h3>
                <p className="text-[#475569] mt-3 leading-relaxed max-w-md mx-auto">
                  Vielen Dank, {/* eslint-disable-next-line */} wir haben Ihre Anfrage erhalten und melden uns innerhalb von 24 Stunden.
                </p>
                <button
                  onClick={() => setSuccess(false)}
                  className="mt-6 inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#0f172a] text-white font-bold text-sm hover:bg-[#1e293b] transition"
                >
                  Neue Nachricht senden
                </button>
              </div>
            ) : (
              <form onSubmit={submit} className="bg-white border border-slate-200 rounded-3xl p-6 md:p-8 shadow-card">
                <div className="grid md:grid-cols-2 gap-4">
                  <label className="block">
                    <span className="text-xs font-bold text-[#64748b] uppercase tracking-wider">Name *</span>
                    <input
                      value={data.fullName}
                      onChange={(e) => setData({ ...data, fullName: e.target.value })}
                      placeholder="Max Mustermann"
                      data-testid="kontakt-fullName"
                      className="w-full mt-1.5 px-4 py-3 rounded-xl border-2 border-slate-200 focus:border-[#E63946] focus:outline-none text-sm transition"
                    />
                  </label>
                  <label className="block">
                    <span className="text-xs font-bold text-[#64748b] uppercase tracking-wider">E-Mail *</span>
                    <input
                      type="email"
                      value={data.email}
                      onChange={(e) => setData({ ...data, email: e.target.value })}
                      placeholder="max@firma.ch"
                      data-testid="kontakt-email-input"
                      className="w-full mt-1.5 px-4 py-3 rounded-xl border-2 border-slate-200 focus:border-[#E63946] focus:outline-none text-sm transition"
                    />
                  </label>
                </div>

                <div className="grid md:grid-cols-2 gap-4 mt-4">
                  <label className="block">
                    <span className="text-xs font-bold text-[#64748b] uppercase tracking-wider">Telefon (optional)</span>
                    <input
                      value={data.phone}
                      onChange={(e) => setData({ ...data, phone: e.target.value })}
                      placeholder="+41 79 ..."
                      data-testid="kontakt-phone-input"
                      className="w-full mt-1.5 px-4 py-3 rounded-xl border-2 border-slate-200 focus:border-[#E63946] focus:outline-none text-sm transition"
                    />
                  </label>
                  <label className="block">
                    <span className="text-xs font-bold text-[#64748b] uppercase tracking-wider">Anliegen *</span>
                    <select
                      value={data.subject}
                      onChange={(e) => setData({ ...data, subject: e.target.value })}
                      data-testid="kontakt-subject"
                      className="w-full mt-1.5 px-4 py-3 rounded-xl border-2 border-slate-200 focus:border-[#E63946] focus:outline-none text-sm bg-white transition"
                    >
                      {SUBJECTS.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </label>
                </div>

                <label className="block mt-4">
                  <span className="text-xs font-bold text-[#64748b] uppercase tracking-wider">Ihre Nachricht *</span>
                  <textarea
                    rows={6}
                    value={data.message}
                    onChange={(e) => setData({ ...data, message: e.target.value })}
                    placeholder="Beschreiben Sie kurz Ihr Projekt, Ihre Ziele und allfällige Termine..."
                    data-testid="kontakt-message"
                    className="w-full mt-1.5 px-4 py-3 rounded-xl border-2 border-slate-200 focus:border-[#E63946] focus:outline-none text-sm transition resize-y"
                  />
                  <span className="text-[11px] text-[#94a3b8] mt-1 block">{data.message.length} Zeichen · min. 10</span>
                </label>

                {/* Honeypot (versteckt) */}
                <input
                  type="text"
                  name="website"
                  value={data.hp}
                  onChange={(e) => setData({ ...data, hp: e.target.value })}
                  className="hidden"
                  tabIndex="-1"
                  autoComplete="off"
                  aria-hidden="true"
                />

                <label className="flex items-start gap-2.5 mt-5 cursor-pointer select-none" data-testid="kontakt-accept">
                  <input
                    type="checkbox"
                    checked={data.accept}
                    onChange={(e) => setData({ ...data, accept: e.target.checked })}
                    className="mt-1 w-4 h-4 accent-[#E63946]"
                  />
                  <span className="text-xs text-[#475569] leading-relaxed">
                    Ich habe die <a href="#datenschutz" className="text-[#E63946] underline font-semibold">Datenschutzerklärung</a> gelesen und akzeptiere die Verarbeitung meiner Daten zur Bearbeitung meiner Anfrage.
                  </span>
                </label>

                {error && (
                  <div className="mt-4 p-3 rounded-xl bg-red-50 text-red-700 text-sm border border-red-200" data-testid="kontakt-error">
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={!valid || submitting}
                  data-testid="kontakt-submit"
                  className="mt-6 w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full font-bold text-white bg-[#E63946] hover:bg-[#d22c39] disabled:opacity-40 disabled:cursor-not-allowed transition shadow-lg hover:shadow-xl"
                >
                  {submitting ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
                  {submitting ? "Wird gesendet..." : "Nachricht senden"}
                </button>

                <p className="mt-3 text-center text-[11px] text-[#94a3b8]">
                  Wir antworten innerhalb von <span className="font-bold text-[#0f172a]">24 Stunden</span> · Anfrage 100% unverbindlich
                </p>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
