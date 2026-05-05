import React from "react";
import { useSiteSettings } from "../contexts/SiteSettingsContext";

const FALLBACK = [
  { title: "Erfahrenes Expertenteam", desc: "Über 10 Jahre Erfahrung, exzellente Ergebnisse pro Projekt." },
  { title: "Modernste Technologien", desc: "React, Next.js, FastAPI, WordPress – immer aktuell." },
  { title: "Originelle Designs", desc: "Markenspezifisch, wirkungsvoll, einzigartig." },
];

export default function WhyUs() {
  const { settings } = useSiteSettings();
  const reasons = settings.reasons && settings.reasons.length ? settings.reasons : FALLBACK;

  return (
    <section id="ueber" className="py-24 bg-white" data-testid="whyus-section">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6">
        <div className="text-center mb-14 max-w-3xl mx-auto">
          <h2 className="text-[26px] sm:text-[34px] md:text-[44px] font-extrabold text-[#0f172a]">
            <span className="section-title-hash">#</span> {settings.whyUsTitle || "Warum redwork.ch ?"}
          </h2>
          <p className="text-[#E63946] font-bold tracking-wider text-sm mt-2">{settings.whyUsSubtitle || "UNSERE VORTEILE"}</p>
          {settings.footerAbout && (
            <p className="text-[#475569] mt-6 leading-relaxed">{settings.footerAbout}</p>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {reasons.map((r, i) => (
            <div key={r.title || i} className="bg-[#f8fafc] rounded-2xl p-7 border border-[#e2e8f0] hover:border-[#1E88E5] hover:shadow-card transition-all duration-300">
              <div className="flex items-baseline gap-3 mb-3">
                <span className="text-[#E63946] font-extrabold text-2xl">{(i + 1).toString().padStart(2, "0")}.</span>
                <h3 className="text-[17px] font-bold text-[#0f172a]">{r.title}</h3>
              </div>
              <p className="text-[13.5px] text-[#475569] leading-relaxed">{r.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
