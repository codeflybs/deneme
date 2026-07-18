'use client';

import { useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  Search, Bell, Menu, Sun, Moon, ChevronDown, LogOut, User, Settings,
  Plus, Command
} from 'lucide-react';
import { useAuthStore } from '@/lib/stores/auth';
import { useRouter } from 'next/navigation';

export default function AdminTopBar({ onToggleSidebar, onOpenCommand }) {
  const { user, logout } = useAuthStore();
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const router = useRouter();

  const handleLogout = () => { logout(); router.push('/login'); };

  return (
    <header className="sticky top-0 z-30 h-16 bg-[#09090b]/80 backdrop-blur-xl border-b border-white/[0.06] flex items-center justify-between px-4 sm:px-6 lg:px-8">
      <div className="flex items-center gap-3">
        <button onClick={onToggleSidebar} className="lg:hidden w-9 h-9 rounded-lg bg-white/[0.04] flex items-center justify-center hover:bg-white/[0.08] transition-colors">
          <Menu className="w-5 h-5" />
        </button>

        {/* Search */}
        <button onClick={onOpenCommand} className="hidden sm:flex items-center gap-3 h-9 px-3.5 bg-white/[0.04] border border-white/[0.06] rounded-lg text-sm text-white/30 hover:bg-white/[0.06] hover:text-white/50 transition-colors min-w-[240px]">
          <Search className="w-4 h-4" />
          <span>Suchen...</span>
          <kbd className="ml-auto text-[10px] px-1.5 py-0.5 bg-white/[0.06] rounded border border-white/[0.08] text-white/20 font-mono">⌘K</kbd>
        </button>
      </div>

      <div className="flex items-center gap-2">
        {/* Quick Action */}
        <button className="w-9 h-9 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 hover:bg-emerald-500/20 transition-colors">
          <Plus className="w-4 h-4" />
        </button>

        {/* Notifications */}
        <div className="relative">
          <button onClick={() => { setNotifOpen(!notifOpen); setUserMenuOpen(false); }} className="relative w-9 h-9 rounded-lg bg-white/[0.04] flex items-center justify-center hover:bg-white/[0.08] transition-colors">
            <Bell className="w-4 h-4 text-white/50" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-emerald-500 rounded-full" />
          </button>
          {notifOpen && (
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="absolute right-0 top-12 w-80 bg-[#131316] border border-white/[0.08] rounded-xl shadow-2xl overflow-hidden">
              <div className="p-4 border-b border-white/[0.06]">
                <h3 className="font-semibold text-sm">Benachrichtigungen</h3>
              </div>
              <div className="p-3 space-y-1">
                {[{ t: 'Neue Bestellung', d: 'VR-MRPIPQ43 · CHF 5\'394', time: 'vor 2 Min.' }, { t: 'Neuer Kunde', d: 'Max Muster registriert', time: 'vor 15 Min.' }, { t: 'Lagerbestand niedrig', d: 'VOLTRIDE S1 Pro', time: 'vor 1 Std.' }].map((n, i) => (
                  <div key={i} className="flex gap-3 p-2.5 rounded-lg hover:bg-white/[0.04] transition-colors cursor-pointer">
                    <div className="w-2 h-2 bg-emerald-500 rounded-full mt-1.5 flex-shrink-0" />
                    <div>
                      <p className="text-xs font-medium">{n.t}</p>
                      <p className="text-[11px] text-white/30">{n.d}</p>
                      <p className="text-[10px] text-white/20 mt-0.5">{n.time}</p>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </div>

        {/* User Menu */}
        <div className="relative">
          <button onClick={() => { setUserMenuOpen(!userMenuOpen); setNotifOpen(false); }} className="flex items-center gap-2 h-9 pl-1 pr-2.5 rounded-lg hover:bg-white/[0.04] transition-colors">
            <div className="w-7 h-7 rounded-md bg-gradient-to-br from-emerald-500 to-cyan-500 flex items-center justify-center text-[11px] font-bold text-black">
              {user?.firstName?.charAt(0)}
            </div>
            <span className="hidden sm:block text-xs font-medium text-white/60">{user?.firstName}</span>
            <ChevronDown className="w-3 h-3 text-white/30" />
          </button>
          {userMenuOpen && (
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="absolute right-0 top-12 w-52 bg-[#131316] border border-white/[0.08] rounded-xl shadow-2xl overflow-hidden">
              <div className="p-3 border-b border-white/[0.06]">
                <p className="text-xs font-medium">{user?.firstName} {user?.lastName}</p>
                <p className="text-[11px] text-white/30">{user?.email}</p>
              </div>
              <div className="p-1.5">
                <Link href="/account" onClick={() => setUserMenuOpen(false)} className="flex items-center gap-2.5 px-2.5 py-2 rounded-md text-xs text-white/50 hover:bg-white/[0.04] hover:text-white transition-colors">
                  <User className="w-3.5 h-3.5" /> Mein Konto
                </Link>
                <Link href="/admin/settings" onClick={() => setUserMenuOpen(false)} className="flex items-center gap-2.5 px-2.5 py-2 rounded-md text-xs text-white/50 hover:bg-white/[0.04] hover:text-white transition-colors">
                  <Settings className="w-3.5 h-3.5" /> Einstellungen
                </Link>
                <button onClick={handleLogout} className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-md text-xs text-rose-400/70 hover:bg-rose-500/10 hover:text-rose-400 transition-colors">
                  <LogOut className="w-3.5 h-3.5" /> Abmelden
                </button>
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </header>
  );
}
