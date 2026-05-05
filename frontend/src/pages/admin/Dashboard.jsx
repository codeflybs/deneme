import React, { useCallback, useEffect, useState } from "react";
import { Inbox, Mail, FolderKanban, FileText, MessageSquareQuote, Wrench, AlertCircle } from "lucide-react";
import api from "../../api";
import { Link } from "react-router-dom";

const cards = [
  { key: "newQuotes", total: "quotes", label: "Angebot-Anfragen", icon: Inbox, color: "#E63946", to: "/admin/quotes" },
  { key: "newContacts", total: "contacts", label: "Kontakt-Nachrichten", icon: Mail, color: "#1E88E5", to: "/admin/contacts" },
  { key: "projects", label: "Projekte", icon: FolderKanban, color: "#22C55E", to: "/admin/projects" },
  { key: "blogs", label: "Blog-Beiträge", icon: FileText, color: "#F59E0B", to: "/admin/blogs" },
  { key: "testimonials", label: "Bewertungen", icon: MessageSquareQuote, color: "#A855F7", to: "/admin/testimonials" },
  { key: "services", label: "Dienstleistungen", icon: Wrench, color: "#06B6D4", to: "/admin/services" },
];

export default function Dashboard() {
  const [stats, setStats] = useState({});

  const loadStats = useCallback(async () => {
    try {
      const r = await api.get("/admin/stats");
      setStats(r.data);
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  return (
    <div>
      <h1 className="text-3xl font-extrabold text-[#0f172a]">Dashboard</h1>
      <p className="text-[#64748b] mt-1">Überblick über alle Aktivitäten</p>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mt-8">
        {cards.map((c) => {
          const Icon = c.icon;
          const value = stats[c.key] ?? "—";
          const total = c.total ? stats[c.total] : null;
          return (
            <Link
              key={c.key}
              to={c.to}
              className="bg-white rounded-2xl p-6 shadow-card hover:-translate-y-1 transition-transform"
            >
              <div className="flex items-start justify-between">
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center"
                  style={{ background: `${c.color}15`, color: c.color }}
                >
                  <Icon size={24} />
                </div>
                {c.total && stats[c.key] > 0 && (
                  <span className="bg-[#E63946] text-white text-xs font-bold px-2 py-1 rounded-full flex items-center gap-1">
                    <AlertCircle size={12} /> NEU
                  </span>
                )}
              </div>
              <div className="mt-4">
                <div className="text-3xl font-extrabold text-[#0f172a]">
                  {value}
                  {total !== null && <span className="text-[#94a3b8] text-base font-medium"> / {total}</span>}
                </div>
                <p className="text-sm text-[#64748b] mt-1">{c.label}</p>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
