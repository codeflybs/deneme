import React from "react";
import { NavLink, Outlet, Navigate, useNavigate } from "react-router-dom";
import {
  LayoutDashboard, Inbox, FolderKanban, FileText, MessageSquareQuote,
  Wrench, LogOut, Mail, Loader2, ExternalLink, Settings, HelpCircle,
  FileSpreadsheet, Receipt, MessageCircle,
} from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import Logo from "../../components/Logo";

const sections = [
  {
    title: "Allgemein",
    links: [
      { to: "/admin", label: "Dashboard", icon: LayoutDashboard, end: true },
      { to: "/admin/site", label: "Website-Inhalte", icon: Settings },
    ],
  },
  {
    title: "Anfragen",
    links: [
      { to: "/admin/quotes", label: "Angebot-Anfragen", icon: Inbox },
      { to: "/admin/contacts", label: "Kontakt-Nachrichten", icon: Mail },
      { to: "/admin/email-templates", label: "Antwort-Vorlagen", icon: MessageCircle },
    ],
  },
  {
    title: "Inhalte",
    links: [
      { to: "/admin/projects", label: "Projekte", icon: FolderKanban },
      { to: "/admin/blogs", label: "Blog", icon: FileText },
      { to: "/admin/testimonials", label: "Bewertungen", icon: MessageSquareQuote },
      { to: "/admin/services", label: "Dienstleistungen", icon: Wrench },
      { to: "/admin/faqs", label: "FAQ", icon: HelpCircle },
    ],
  },
  {
    title: "Rechnungen (QR-Bill)",
    links: [
      { to: "/admin/invoices", label: "Rechnungen", icon: Receipt },
      { to: "/admin/invoice-settings", label: "Rechnungs-Einstellungen", icon: FileSpreadsheet },
    ],
  },
];

export default function AdminLayout() {
  const { user, logout, loading } = useAuth();
  const nav = useNavigate();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0a0a0a] text-white">
        <Loader2 className="animate-spin" />
      </div>
    );
  }
  if (!user) return <Navigate to="/admin/login" replace />;

  return (
    <div className="min-h-screen bg-[#f1f5fb] flex">
      <aside className="w-64 bg-[#0a0a0a] text-white min-h-screen sticky top-0 flex flex-col">
        <div className="p-5 border-b border-white/10">
          <Logo size="md" />
          <p className="text-white/50 text-[11px] mt-1 tracking-wider">ADMIN PANEL</p>
        </div>

        <nav className="flex-1 p-3 space-y-3 overflow-y-auto">
          {sections.map((section) => (
            <div key={section.title}>
              <p className="px-4 text-[10px] font-bold uppercase tracking-wider text-white/40 mb-1">{section.title}</p>
              <div className="space-y-0.5">
                {section.links.map((l) => {
                  const Icon = l.icon;
                  return (
                    <NavLink
                      key={l.to}
                      to={l.to}
                      end={l.end}
                      data-testid={`sidebar-${l.to.replace(/\//g, "-")}`}
                      className={({ isActive }) =>
                        `flex items-center gap-3 px-4 py-2 rounded-lg text-[13px] font-medium transition ${
                          isActive
                            ? "bg-[#E63946] text-white shadow-lg"
                            : "text-white/75 hover:bg-white/5 hover:text-white"
                        }`
                      }
                    >
                      <Icon size={15} />
                      {l.label}
                    </NavLink>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="p-3 border-t border-white/10 space-y-1">
          <a href="/" target="_blank" rel="noreferrer" className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm text-white/75 hover:bg-white/5 hover:text-white transition">
            <ExternalLink size={16} /> Website ansehen
          </a>
          <button onClick={logout} data-testid="admin-logout" className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm text-white/75 hover:bg-red-950/30 hover:text-red-300 transition">
            <LogOut size={16} /> Abmelden
          </button>
        </div>
      </aside>

      <main className="flex-1 p-8 overflow-x-hidden">
        <Outlet />
      </main>
    </div>
  );
}
