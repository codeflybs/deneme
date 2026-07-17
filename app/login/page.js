'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Mail, Lock, Eye, EyeOff, Zap, ArrowRight, User } from 'lucide-react';
import Header from '@/components/Header';
import CartDrawer from '@/components/CartDrawer';
import { useAuthStore } from '@/lib/stores/auth';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState('');
  const login = useAuthStore((s) => s.login);
  const isLoading = useAuthStore((s) => s.isLoading);
  const router = useRouter();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const result = await login(email, password);
    if (result.success) {
      router.push('/account');
    } else {
      setError(result.error);
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white">
      <Header />
      <CartDrawer />
      <div className="pt-28 pb-20 flex items-center justify-center">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md px-4">
          <div className="text-center mb-8">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-500 to-cyan-500 flex items-center justify-center mx-auto mb-4">
              <Zap className="w-8 h-8 text-black" />
            </div>
            <h1 className="text-3xl font-bold">Willkommen zurück</h1>
            <p className="text-white/40 mt-2">Melden Sie sich bei Ihrem Konto an</p>
          </div>

          <form onSubmit={handleSubmit} className="p-8 bg-white/[0.03] border border-white/[0.06] rounded-2xl space-y-5">
            {error && <div className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl text-sm text-rose-400">{error}</div>}

            <div>
              <label className="text-sm text-white/40 mb-2 block">E-Mail</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-white/[0.04] border border-white/10 rounded-xl text-white placeholder-white/20 focus:outline-none focus:border-emerald-500/50"
                  placeholder="ihre@email.ch" required />
              </div>
            </div>

            <div>
              <label className="text-sm text-white/40 mb-2 block">Passwort</label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
                <input type={showPw ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-12 py-3 bg-white/[0.04] border border-white/10 rounded-xl text-white placeholder-white/20 focus:outline-none focus:border-emerald-500/50"
                  placeholder="Passwort" required />
                <button type="button" onClick={() => setShowPw(!showPw)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-white/30 hover:text-white">
                  {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <motion.button whileTap={{ scale: 0.97 }} type="submit" disabled={isLoading}
              className="w-full py-3.5 bg-emerald-500 text-black font-semibold rounded-xl hover:bg-emerald-400 transition-colors disabled:opacity-50 flex items-center justify-center gap-2">
              {isLoading ? 'Wird angemeldet...' : 'Anmelden'} <ArrowRight className="w-4 h-4" />
            </motion.button>

            <p className="text-sm text-center text-white/30">
              Noch kein Konto? <Link href="/register" className="text-emerald-400 hover:underline">Jetzt registrieren</Link>
            </p>
          </form>

          <div className="mt-6 p-4 bg-white/[0.02] border border-white/[0.04] rounded-xl">
            <p className="text-xs text-white/30 text-center">Admin-Login: admin@voltride.ch / admin123</p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
