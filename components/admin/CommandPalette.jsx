'use client';

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { Search, Package, ShoppingCart, Users, Settings, ArrowRight, LayoutDashboard, BarChart3, Tag, FileText, Star, Mail, MapPin, MessageCircle } from 'lucide-react';

const COMMANDS = [
  { section: 'Navigation' },
  { label: 'Dashboard', href: '/admin', icon: LayoutDashboard },
  { label: 'Bestellungen', href: '/admin/orders', icon: ShoppingCart },
  { label: 'Produkte', href: '/admin/products', icon: Package },
  { label: 'Kunden', href: '/admin/customers', icon: Users },
  { label: 'Homepage Builder', href: '/admin/homepage', icon: FileText },
  { label: 'Services', href: '/admin/services', icon: Star },
  { label: 'Filialen', href: '/admin/branches', icon: MapPin },
  { label: 'FAQ', href: '/admin/faqs', icon: MessageCircle },
  { label: 'Contact Einstellungen', href: '/admin/contacts', icon: Mail },
  { label: 'Analytics', href: '/admin/analytics', icon: BarChart3 },
  { label: 'Einstellungen', href: '/admin/settings', icon: Settings },
  { section: 'Aktionen' },
  { label: 'Neues Produkt erstellen', href: '/admin/products', icon: Package },
  { label: 'Gutschein erstellen', href: '/admin/settings', icon: Tag },
  { label: 'Zum Shop wechseln', href: '/', icon: ArrowRight },
];

export default function CommandPalette({ open, setOpen }) {
  const [query, setQuery] = useState('');
  const inputRef = useRef(null);
  const router = useRouter();

  useEffect(() => {
    if (open) { setTimeout(() => inputRef.current?.focus(), 100); setQuery(''); }
  }, [open]);

  const filtered = COMMANDS.filter(c => !c.section && (!query || c.label.toLowerCase().includes(query.toLowerCase())));

  const handleSelect = (href) => { setOpen(false); router.push(href); };

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)} className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[70]" />
          <motion.div initial={{ opacity: 0, scale: 0.95, y: -20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: -20 }} className="fixed top-[20%] left-1/2 -translate-x-1/2 w-full max-w-lg z-[71]">
            <div className="mx-4 bg-[#131316] border border-white/[0.08] rounded-xl shadow-2xl overflow-hidden">
              <div className="flex items-center gap-3 px-4 border-b border-white/[0.06]">
                <Search className="w-4 h-4 text-white/30" />
                <input ref={inputRef} value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Suchen oder springen zu..." className="w-full py-3.5 bg-transparent text-sm text-white placeholder-white/30 focus:outline-none" />
                <kbd className="text-[10px] px-1.5 py-0.5 bg-white/[0.06] rounded border border-white/[0.08] text-white/20">ESC</kbd>
              </div>
              <div className="max-h-[50vh] overflow-y-auto p-2">
                {filtered.length === 0 && <p className="text-sm text-white/30 text-center py-8">Keine Ergebnisse</p>}
                {filtered.map((item, i) => (
                  <button key={i} onClick={() => handleSelect(item.href)} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-white/60 hover:bg-white/[0.06] hover:text-white transition-colors">
                    <item.icon className="w-4 h-4 text-white/30" />
                    <span>{item.label}</span>
                    <ArrowRight className="w-3 h-3 ml-auto text-white/10" />
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
