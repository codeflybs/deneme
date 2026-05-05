import React from "react";
import { Sparkles, Smartphone, FileCode, Zap, Globe, Search, ShieldCheck, Award, Rocket, Layers, MessageSquare, Presentation } from "lucide-react";
import { useSiteSettings } from "../contexts/SiteSettingsContext";

const ICONS = [Sparkles, Smartphone, FileCode, Zap, Globe, Search, ShieldCheck, Award, Rocket, Layers, MessageSquare, Presentation];
const BGS = ["#3B82F6", "#F59E0B", "#10B981", "#EF4444", "#8B5CF6", "#06B6D4", "#EC4899", "#0EA5E9", "#F97316", "#84CC16", "#A855F7", "#14B8A6"];

export default function Features() {
  const { settings } = useSiteSettings();
  const features = settings.features && settings.features.length ? settings.features : [];
  if (features.length === 0) return null;

  return (
    <section className="py-24 bg-[#f1f5fb]" data-testid="features-section">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6">
        <div className="text-center mb-16">
          <h2 className="text-[26px] sm:text-[34px] md:text-[44px] font-extrabold text-[#0f172a]">
            <span className="section-title-hash">#</span> {settings.featuresTitle || "Wie wir es machen ?"}
          </h2>
          <p className="text-[#E63946] font-bold tracking-wider text-sm mt-2">{settings.featuresSubtitle || "PROJEKTMERKMALE"}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
          {features.map((f, i) => {
            const Icon = ICONS[i % ICONS.length];
            const bg = BGS[i % BGS.length];
            return (
              <div key={f.title} className="flex gap-5 items-start group">
                <div className="w-20 h-20 rounded-2xl flex items-center justify-center shrink-0 shadow-card group-hover:scale-105 transition-transform" style={{ background: bg }}>
                  <Icon size={36} className="text-white" strokeWidth={1.8} />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-[#0f172a]">{f.title}</h3>
                  <p className="text-[14px] text-[#475569] mt-2 leading-relaxed">{f.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
