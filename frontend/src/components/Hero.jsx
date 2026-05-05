import React, { useEffect, useMemo, useState } from "react";
import { ChevronsDown, ShieldCheck } from "lucide-react";
import { useModals } from "../contexts/ModalContext";
import { useSiteSettings } from "../contexts/SiteSettingsContext";

function MatrixBg() {
  const cols = useMemo(() => {
    const arr = [];
    const chars = "アイウエオカキクケコサシスセソ0123456789ABCDEF";
    const count = typeof window !== "undefined" && window.innerWidth < 768 ? 18 : 40;
    for (let i = 0; i < count; i++) {
      let s = "";
      for (let j = 0; j < 28; j++) s += chars[Math.floor(Math.random() * chars.length)];
      arr.push({
        id: `mc-${i}`,
        text: s,
        left: `${(i / count) * 100 + Math.random() * 2}%`,
        duration: 8 + Math.random() * 12,
        delay: -Math.random() * 10,
      });
    }
    return arr;
  }, []);

  return (
    <div className="matrix-bg">
      {cols.map((c) => (
        <div
          key={c.id}
          className="matrix-column"
          style={{
            left: c.left,
            animationDuration: `${c.duration}s`,
            animationDelay: `${c.delay}s`,
          }}
        >
          {c.text}
        </div>
      ))}
    </div>
  );
}

function renderRich(text) {
  if (!text) return null;
  const parts = String(text).split(/(<y>.*?<\/y>|<b>.*?<\/b>|\n)/g);
  return parts.map((p, i) => {
    if (p === "\n") return <br key={i} className="hidden md:block" />;
    const y = p.match(/^<y>(.*?)<\/y>$/);
    if (y) return <span key={i} className="text-[#FFC107] font-semibold">{y[1]}</span>;
    const b = p.match(/^<b>(.*?)<\/b>$/);
    if (b) return <b key={i}>{b[1]}</b>;
    return <React.Fragment key={i}>{p}</React.Fragment>;
  });
}

const FALLBACK_SLIDES = [{ highlight: "Reise", word: "Webdesign" }];

export default function Hero() {
  const { settings: s } = useSiteSettings();
  const [idx, setIdx] = useState(0);
  const { openQuote, openContact } = useModals();

  const slides = s.heroSlides && s.heroSlides.length ? s.heroSlides : FALLBACK_SLIDES;

  useEffect(() => {
    if (slides.length <= 1) return;
    const id = setInterval(() => setIdx((i) => (i + 1) % slides.length), 3500);
    return () => clearInterval(id);
  }, [slides.length]);

  const slide = slides[idx % slides.length];

  return (
    <section id="top" className="relative min-h-[100svh] bg-[#020617] overflow-hidden flex items-center justify-center pt-24 pb-32 md:pt-0 md:pb-0" data-testid="hero-section">
      <MatrixBg />
      <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/60 pointer-events-none" />

      {/* Support Badge — moved to corner on small screens, larger on desktop */}
      {s.badgeEnabled && (
        <div className="absolute top-20 right-3 sm:top-24 sm:right-6 md:top-28 md:right-10 z-20 scale-75 sm:scale-90 md:scale-100 origin-top-right">
          <div className="relative">
            <div className="absolute inset-0 bg-[#E63946] rounded-full blur-2xl opacity-30 animate-pulse" />
            <div className="relative w-36 h-36 sm:w-44 sm:h-44 md:w-52 md:h-52 rounded-full bg-gradient-to-br from-[#E63946] to-[#a8202e] border-2 border-white/20 flex flex-col items-center justify-center text-center text-white px-4 sm:px-5 shadow-2xl hover:scale-105 transition-transform duration-500">
              <ShieldCheck size={22} className="text-[#FFC107] mb-1 sm:size-[26px]" />
              <div className="text-[#FFC107] font-extrabold text-[22px] sm:text-[26px] leading-none">{s.badgeNumber}</div>
              <div className="text-[10px] sm:text-[11px] font-bold tracking-wider mt-1">{s.badgeUnit}</div>
              <div className="text-[11px] sm:text-[12px] font-semibold mt-1 leading-tight">
                {s.badgeText1}
                <br />
                <span className="text-[#FFC107]">{s.badgeText2}</span>
              </div>
              <div className="text-[9px] sm:text-[10px] mt-1 opacity-80 leading-tight">{s.badgeFooter1}</div>
              <div className="text-[9px] sm:text-[10px] mt-0.5 opacity-80 font-bold">{s.badgeFooter2}</div>
            </div>
          </div>
        </div>
      )}

      <div className="relative z-10 text-center px-4 sm:px-6 max-w-5xl w-full">
        <div className="min-h-[100px] md:min-h-[160px] flex items-center justify-center">
          <h1 key={idx} className="fade-in text-[28px] sm:text-[40px] md:text-[68px] font-extrabold tracking-tight text-balance leading-tight">
            <span className="text-[#1E88E5]">{slide.highlight}</span>
            <span className="text-white"> {slide.word}</span>
          </h1>
        </div>

        <p className="text-white/85 text-[14px] sm:text-[16px] md:text-[20px] mt-3 sm:mt-4 leading-relaxed max-w-3xl mx-auto px-2">
          {renderRich(s.heroSubtitle)}
        </p>
        {s.heroTagline && (
          <p className="text-[#FFC107] font-semibold text-[13px] sm:text-[15px] md:text-[18px] mt-2 px-2">
            {s.heroTagline}
          </p>
        )}

        <div className="mt-6 sm:mt-8 flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center items-center px-2">
          <button onClick={openContact} className="btn-cta btn-red w-full sm:w-auto" data-testid="hero-cta-contact">
            <span className="text-[10px] sm:text-[11px] font-normal opacity-90">{s.btnContactSmall}</span>
            <span className="text-[15px] sm:text-[17px]">{s.btnContactLarge}</span>
          </button>
          <button onClick={() => openQuote()} className="btn-cta btn-blue w-full sm:w-auto" data-testid="hero-cta-quote">
            <span className="text-[10px] sm:text-[11px] font-normal opacity-90">{s.btnQuoteSmall}</span>
            <span className="text-[15px] sm:text-[17px]">{s.btnQuoteLarge}</span>
          </button>
        </div>
      </div>

      <div
        className="hidden md:block absolute bottom-16 left-1/2 -translate-x-1/2 z-10 text-white/70 bouncing-arrow cursor-pointer"
        onClick={() => document.getElementById("stats")?.scrollIntoView({ behavior: "smooth" })}
      >
        <ChevronsDown size={36} />
      </div>

      <div className="absolute bottom-0 left-0 right-0 bg-black/90 py-2 sm:py-3 px-4 sm:px-6 z-10">
        <div className="max-w-[1400px] mx-auto flex flex-wrap items-center justify-center md:justify-between gap-2 sm:gap-4 text-white text-xs">
          <div className="hidden sm:flex items-center gap-2 md:gap-4 flex-wrap">
            {(s.partners || []).map((p, i) => (
              <span key={i} className="font-bold text-[9px] md:text-[10px] tracking-wider opacity-80">{p}</span>
            ))}
          </div>
          {s.ratingText && (
            <div className="flex items-center gap-2 text-[10px] sm:text-xs">
              <span className="text-[#4285F4] font-bold">G</span>
              <span className="text-[#FFC107]">{s.ratingStars}</span>
              <span className="text-white/90">{renderRich(s.ratingText)}</span>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
