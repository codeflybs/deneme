import React, { useEffect, useState } from "react";
import { NavLink, Outlet, Navigate, useNavigate, useLocation } from "react-router-dom";
import {
  LayoutDashboard, Inbox, FolderKanban, FileText, MessageSquareQuote,
  Wrench, LogOut, Mail, Loader2, ExternalLink, Settings, HelpCircle,
  FileSpreadsheet, Receipt, MessageCircle, Menu, X, Building2, Package,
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
    title: "Rechnungen & Offerten",
    links: [
      { to: "/admin/invoices", label: "Rechnungen / Offerten", icon: Receipt },
      { to: "/admin/companies", label: "Firmen", icon: Building2 },
      { to: "/admin/products", label: "Produkt-Katalog", icon: Package },
      { to: "/admin/invoice-settings", label: "Standard-Werte (legacy)", icon: FileSpreadsheet },
    ],
  },
];

export default function AdminLayout() {
  const { user, logout, loading } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  // Close mobile sidebar on navigation
  useEffect(() => { setMobileOpen(false); }, [location.pathname]);

  // Lock body scroll when sidebar is open on mobile
  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [mobileOpen]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0a0a0a] text-white">
        <Loader2 className="animate-spin" />
      </div>
    );
  }
  if (!user) return <Navigate to="/admin/login" replace />;

  const SidebarContent = (
    <>
      <div className="p-5 border-b border-white/10 flex items-center justify-between">
        <div>
          <Logo size="md" />
          <p className="text-white/50 text-[11px] mt-1 tracking-wider">ADMIN PANEL</p>
        </div>
        <button
          onClick={() => setMobileOpen(false)}
          className="lg:hidden w-9 h-9 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center"
          aria-label="Menü schliessen"
          data-testid="admin-mobile-close"
        >
          <X size={18} />
        </button>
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
    </>
  );

  return (
    <div className="min-h-screen bg-[#f1f5fb] lg:flex">
      {/* Mobile top bar */}
      <div className="lg:hidden sticky top-0 z-40 bg-[#0a0a0a] text-white flex items-center justify-between px-4 py-3 shadow-lg">
        <button
          onClick={() => setMobileOpen(true)}
          className="w-10 h-10 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center"
          aria-label="Menü öffnen"
          data-testid="admin-mobile-open"
        >
          <Menu size={20} />
        </button>
        <Logo size="sm" />
        <a href="/" target="_blank" rel="noreferrer" className="w-10 h-10 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center" aria-label="Site ansehen">
          <ExternalLink size={16} />
        </a>
      </div>

      {/* Desktop sidebar */}
      <aside className="hidden lg:flex w-64 bg-[#0a0a0a] text-white min-h-screen sticky top-0 flex-col" data-testid="admin-sidebar-desktop">
        {SidebarContent}
      </aside>

      {/* Mobile sidebar drawer */}
      {mobileOpen && (
        <>
          <div
            className="lg:hidden fixed inset-0 bg-black/60 z-40 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
            data-testid="admin-mobile-overlay"
          />
          <aside
            className="lg:hidden fixed top-0 left-0 bottom-0 w-72 max-w-[85vw] bg-[#0a0a0a] text-white z-50 flex flex-col shadow-2xl animate-slide-in"
            data-testid="admin-sidebar-mobile"
          >
            {SidebarContent}
          </aside>
        </>
      )}

      <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-x-hidden min-w-0">
        <div key={location.pathname} className="admin-page-anim">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
