import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Search, ChevronDown, ChevronUp, Loader2, ArrowLeft, MessageSquare } from "lucide-react";
import { API } from "../api";

export default function FaqPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [activeCat, setActiveCat] = useState("Alle");
  const [expanded, setExpanded] = useState({});

  useEffect(() => {
    fetch(`${API}/faqs`)
      .then((r) => r.json())
      .then((d) => setItems(d || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const categories = useMemo(() => {
    const set = new Set(items.map((i) => i.category));
    return ["Alle", ...Array.from(set).sort()];
  }, [items]);

  const filtered = useMemo(() => {
    let list = items;
    if (activeCat !== "Alle") list = list.filter((i) => i.category === activeCat);
    if (query.trim()) {
      const q = query.toLowerCase();
      list = list.filter(
        (i) => i.question.toLowerCase().includes(q) || i.answer.toLowerCase().includes(q)
      );
    }
    return list;
  }, [items, query, activeCat]);

  const grouped = useMemo(() => {
    const g = {};
    for (const f of filtered) {
      if (!g[f.category]) g[f.category] = [];
      g[f.category].push(f);
    }
    return g;
  }, [filtered]);

  const toggle = (id) => setExpanded((e) => ({ ...e, [id]: !e[id] }));

  return (
    <div className="min-h-screen bg-[#f1f5fb]">
      {/* Hero */}
      <header className="bg-[#0a0a0a] text-white py-20 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10" style={{
          backgroundImage: 'radial-gradient(circle at 20% 50%, #E63946 0%, transparent 40%), radial-gradient(circle at 80% 50%, #1E88E5 0%, transparent 40%)'
        }} />
        <div className="max-w-5xl mx-auto px-6 relative">
          <Link to="/" className="inline-flex items-center gap-2 text-white/70 hover:text-white text-sm mb-4">
            <ArrowLeft size={16} /> Zurück zur Startseite
          </Link>
          <p className="text-[#FFC107] text-xs tracking-[0.3em] font-bold uppercase">Wissensdatenbank</p>
          <h1 className="text-4xl md:text-6xl font-extrabold mt-3">
            Antworten auf <span className="text-[#E63946]">{items.length}+</span> Fragen
          </h1>
          <p className="text-white/75 mt-4 text-lg max-w-2xl leading-relaxed">
            Webdesign, SEO, Hosting, Sicherheit, Datenschutz, KI – die meistgestellten Fragen, ehrlich und klar beantwortet.
          </p>

          {/* Search */}
          <div className="mt-8 relative max-w-2xl">
            <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-[#64748b]" size={20} />
            <input
              type="text"
              placeholder="Suche nach 'SEO', 'Hosting', 'Logo'..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              data-testid="faq-search"
              className="w-full pl-14 pr-5 py-4 rounded-2xl text-[#0f172a] focus:outline-none focus:ring-4 focus:ring-[#E63946]/40 text-base"
            />
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-12">
        {/* Categories */}
        <div className="flex flex-wrap gap-2 mb-8" data-testid="faq-categories">
          {categories.map((c) => (
            <button
              key={c}
              onClick={() => setActiveCat(c)}
              data-testid={`faq-cat-${c}`}
              className={`px-4 py-2 rounded-full text-sm font-bold transition ${
                activeCat === c
                  ? "bg-[#E63946] text-white shadow-lg"
                  : "bg-white text-[#0f172a] border border-slate-200 hover:border-[#E63946]"
              }`}
            >
              {c}
              {c !== "Alle" && (
                <span className="ml-2 text-[11px] opacity-70">
                  ({items.filter((i) => i.category === c).length})
                </span>
              )}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="py-20 text-center"><Loader2 className="animate-spin mx-auto text-[#64748b]" size={32} /></div>
        ) : filtered.length === 0 ? (
          <div className="py-20 text-center text-[#64748b]" data-testid="faq-empty">
            <p className="text-lg">Keine Fragen für "{query}" gefunden.</p>
            <p className="text-sm mt-2">Schreiben Sie uns gerne direkt — wir beantworten persönlich.</p>
          </div>
        ) : (
          <div className="space-y-10">
            {Object.entries(grouped).map(([cat, list]) => (
              <section key={cat} data-testid={`faq-section-${cat}`}>
                <h2 className="text-2xl font-extrabold text-[#0f172a] mb-4 flex items-baseline gap-3">
                  <span className="text-[#E63946]">#</span>
                  {cat}
                  <span className="text-sm font-normal text-[#64748b]">({list.length})</span>
                </h2>
                <div className="space-y-2">
                  {list.map((f) => (
                    <div
                      key={f.id}
                      className="bg-white border border-slate-200 rounded-2xl overflow-hidden hover:border-[#E63946]/50 transition"
                      data-testid={`faq-item-${f.id}`}
                    >
                      <button
                        onClick={() => toggle(f.id)}
                        className="w-full text-left flex items-center justify-between gap-4 p-5 hover:bg-slate-50 transition"
                      >
                        <span className="font-semibold text-[#0f172a] flex-1">{f.question}</span>
                        {expanded[f.id] ? (
                          <ChevronUp className="text-[#E63946] shrink-0" size={20} />
                        ) : (
                          <ChevronDown className="text-[#64748b] shrink-0" size={20} />
                        )}
                      </button>
                      {expanded[f.id] && (
                        <div className="px-5 pb-5 text-[15px] text-[#475569] leading-relaxed border-t border-slate-100 pt-4 whitespace-pre-line">
                          {f.answer}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}

        {/* CTA */}
        <div className="mt-16 bg-gradient-to-br from-[#E63946] to-[#a8202e] rounded-3xl p-10 text-center text-white">
          <MessageSquare size={36} className="mx-auto text-[#FFC107]" />
          <h3 className="text-2xl font-extrabold mt-3">Ihre Frage nicht dabei?</h3>
          <p className="text-white/85 mt-2 max-w-xl mx-auto">
            Wir antworten persönlich innerhalb von 24 Stunden — schnell, ehrlich, kompetent.
          </p>
          <Link
            to="/#kontakt"
            className="inline-flex items-center gap-2 mt-5 px-6 py-3 rounded-full bg-white text-[#0f172a] font-bold hover:bg-[#FFC107] transition"
          >
            Direkt fragen <ArrowLeft className="rotate-180" size={16} />
          </Link>
        </div>
      </main>
    </div>
  );
}
