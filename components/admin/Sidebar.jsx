'use client';

import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard, ShoppingCart, Package, Users, BarChart3, Tag,
  Settings, Star, FileText, Mail, Megaphone, Warehouse, ChevronLeft,
  ChevronRight, Zap, X, CreditCard, Layers, Shield, MapPin, MessageCircle
} from 'lucide-react';

const NAV_ITEMS = [
  { section: 'Übersicht' },
  { href: '/admin', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin/analytics', label: 'Analytics', icon: BarChart3 },
  { section: 'Verwaltung' },
  { href: '/admin/orders', label: 'Bestellungen', icon: ShoppingCart, badge: true },
  { href: '/admin/products', label: 'Produkte', icon: Package },
  { href: '/admin/customers', label: 'Kunden', icon: Users },
  { href: '/admin/warranty', label: 'Garantie', icon: Shield },
  { section: 'Marketing' },
  { href: '/admin/homepage', label: 'Homepage Builder', icon: FileText },
  { href: '/admin/services', label: 'Services', icon: Star },
  { href: '/admin/branches', label: 'Filialen', icon: MapPin },
  { href: '/admin/faqs', label: 'FAQ', icon: MessageCircle },
  { href: '/admin/contacts', label: 'Kontakte', icon: Mail },
  { href: '/admin/analytics', label: 'Gutscheine', icon: Tag },
  { href: '/admin/analytics', label: 'Newsletter', icon: Megaphone },
  { section: 'System' },
  { href: '/admin/settings', label: 'Einstellungen', icon: Settings },
];

export default function AdminSidebar({ open, setOpen, mobileOpen, setMobileOpen }) {
  const pathname = usePathname();

  const SidebarContent = ({ isMobile = false }) => (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className={`flex items-center h-16 px-4 border-b border-white/[0.06] ${open || isMobile ? 'justify-between' : 'justify-center'}`}>
        <Link href="/admin" className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-500 to-cyan-500 flex items-center justify-center flex-shrink-0">
            <Zap className="w-4.5 h-4.5 text-black" />
          </div>
          {(open || isMobile) && <span className="text-sm font-bold tracking-tight">VOLT<span className="text-emerald-400">RIDE</span></span>}
        </Link>
        {isMobile ? (
          <button onClick={() => setMobileOpen(false)} className="w-8 h-8 rounded-lg bg-white/[0.04] flex items-center justify-center hover:bg-white/[0.08] transition-colors">
            <X className="w-4 h-4" />
          </button>
        ) : (
          <button onClick={() => setOpen(!open)} className="hidden lg:flex w-7 h-7 rounded-md bg-white/[0.04] items-center justify-center hover:bg-white/[0.08] transition-colors">
            {open ? <ChevronLeft className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
          </button>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto py-3 px-2.5 space-y-0.5">
        {NAV_ITEMS.map((item, i) => {
          if (item.section) {
            if (!open && !isMobile) return <div key={i} className="h-px bg-white/[0.04] my-3" />;
            return <p key={i} className="text-[10px] font-semibold uppercase tracking-[0.12em] text-white/25 px-2.5 pt-4 pb-1.5">{item.section}</p>;
          }
          const isActive = pathname === item.href;
          const Icon = item.icon;
          return (
            <Link key={item.href + item.label} href={item.href} onClick={() => setMobileOpen(false)}
              className={`group flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-[13px] font-medium transition-all relative ${
                isActive ? 'bg-emerald-500/10 text-emerald-400' : 'text-white/50 hover:text-white hover:bg-white/[0.04]'
              }`}>
              {isActive && <motion.div layoutId="admin-nav" className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-5 bg-emerald-500 rounded-r-full" />}
              <Icon className={`w-[18px] h-[18px] flex-shrink-0 ${isActive ? 'text-emerald-400' : 'text-white/40 group-hover:text-white/60'}`} />
              {(open || isMobile) && <span className="flex-1 truncate">{item.label}</span>}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      {(open || isMobile) && (
        <div className="p-3 border-t border-white/[0.06]">
          <Link href="/" className="flex items-center gap-2 px-2.5 py-2 rounded-lg text-xs text-white/30 hover:text-white/60 hover:bg-white/[0.04] transition-colors">
            <Layers className="w-4 h-4" /> Zurück zum Shop
          </Link>
        </div>
      )}
    </div>
  );

  return (
    <>
      {/* Desktop */}
      <aside className={`hidden lg:block fixed left-0 top-0 bottom-0 bg-[#0c0c0e] border-r border-white/[0.06] z-40 transition-all duration-300 ${open ? 'w-64' : 'w-[72px]'}`}>
        <SidebarContent />
      </aside>

      {/* Mobile */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setMobileOpen(false)} className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 lg:hidden" />
            <motion.aside initial={{ x: -280 }} animate={{ x: 0 }} exit={{ x: -280 }} transition={{ type: 'spring', damping: 25, stiffness: 200 }} className="fixed left-0 top-0 bottom-0 w-64 bg-[#0c0c0e] border-r border-white/[0.06] z-50 lg:hidden">
              <SidebarContent isMobile />
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
