'use client';

import { useState, useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuthStore } from '@/lib/stores/auth';
import {
  LayoutDashboard, ShoppingBag, Heart, Clock, Star, MapPin, CreditCard,
  FileText, ArrowLeftRight, ShieldCheck, MessageCircle, Bell, User,
  Settings, Lock, Shield, Eye, LogOut
} from 'lucide-react';

const NAV_ITEMS = [
  { section: 'Konto' },
  { href: '/account', label: 'Übersicht', icon: LayoutDashboard },
  { href: '/account/orders', label: 'Meine Bestellungen', icon: ShoppingBag },
  { href: '/account/tracking', label: 'Sendungsverfolgung', icon: Clock },
  { href: '/account/shop', label: 'Online Einkaufen', icon: Star },
  { href: '/account/wishlist', label: 'Wunschliste', icon: Heart },
  { href: '/account/recently-viewed', label: 'Zuletzt angesehen', icon: Eye },
  { href: '/account/addresses', label: 'Adressen', icon: MapPin },
  { href: '/account/payments', label: 'Zahlungsmethoden', icon: CreditCard },
  { href: '/account/documents', label: 'Dokumente', icon: FileText },
  { href: '/account/returns', label: 'Retouren', icon: ArrowLeftRight },
  { href: '/account/warranty', label: 'Garantie', icon: ShieldCheck },
  { href: '/account/support', label: 'Support', icon: MessageCircle },
  { href: '/account/notifications', label: 'Benachrichtigungen', icon: Bell },
  { section: 'Einstellungen' },
  { href: '/account/profile', label: 'Profil', icon: User },
  { href: '/account/security', label: 'Sicherheit', icon: Lock },
  { href: '/account/privacy', label: 'Datenschutz', icon: Shield },
];

export default function AccountLayout({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, token, logout } = useAuthStore();
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => { setHydrated(true); }, []);

  useEffect(() => {
    if (!hydrated) return;
    if (!token) router.push('/login');
  }, [hydrated, token, router]);

  if (!hydrated || !user) {
    return <div className="min-h-screen bg-[#09090b] flex items-center justify-center"><div className="w-8 h-8 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" /></div>;
  }

  return (
    <div className="min-h-screen bg-[#09090b] text-white">
      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid gap-8 lg:grid-cols-[320px_1fr]">
          <div className="space-y-6">
            <div className="rounded-3xl border border-white/[0.06] bg-white/[0.03] p-6 space-y-4">
              <div className="flex items-center gap-4">
                <div className="h-14 w-14 rounded-3xl bg-emerald-500/10 flex items-center justify-center text-emerald-300 text-xl font-bold">{user.firstName?.[0] || 'V'}</div>
                <div>
                  <p className="text-sm text-white/40 uppercase tracking-[0.24em]">Guten Tag</p>
                  <h2 className="text-2xl font-semibold">{user.firstName} {user.lastName}</h2>
                  <p className="text-sm text-white/50">{user.email}</p>
                </div>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl bg-[#0f0f14] p-4"> <p className="text-[10px] uppercase tracking-[0.24em] text-white/30">Mitglied seit</p> <p className="mt-2 text-sm text-white/80">{new Date(user.createdAt).toLocaleDateString('de-CH')}</p> </div>
                <div className="rounded-2xl bg-[#0f0f14] p-4"> <p className="text-[10px] uppercase tracking-[0.24em] text-white/30">Rolle</p> <p className="mt-2 text-sm text-white/80 capitalize">{user.role}</p> </div>
              </div>
            </div>
            <div className="rounded-3xl border border-white/[0.06] bg-white/[0.03] p-6">
              <p className="text-xs uppercase tracking-[0.28em] text-white/30 mb-4">Navigation</p>
              <nav className="space-y-1">
                {NAV_ITEMS.map((item) => (
                  item.section ? (
                    <div key={item.section} className="pt-4 text-[10px] uppercase tracking-[0.28em] text-white/30">{item.section}</div>
                  ) : (
                    <Link key={item.href} href={item.href} className={`flex items-center gap-3 rounded-2xl px-4 py-3 text-sm transition-colors ${pathname === item.href ? 'bg-emerald-500/10 text-emerald-300' : 'text-white/70 hover:bg-white/[0.04] hover:text-white'}`}>
                      <item.icon className="w-4 h-4" />
                      <span>{item.label}</span>
                    </Link>
                  )
                ))}
              </nav>
            </div>
            <button onClick={() => { logout(); router.push('/'); }} className="w-full rounded-2xl bg-rose-500/10 border border-rose-500/20 px-4 py-3 text-sm text-rose-300 hover:bg-rose-500/20 transition-colors">Abmelden</button>
          </div>
          <div className="space-y-6">{children}</div>
        </div>
      </div>
    </div>
  );
}
