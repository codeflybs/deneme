'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Mail, Lock, Eye, EyeOff, Zap, ArrowRight, User } from 'lucide-react';
import Header from '@/components/Header';
import CartDrawer from '@/components/CartDrawer';
import { useAuthStore } from '@/lib/stores/auth';

export default function RegisterPage() {
  const [form, setForm] = useState({ firstName: '', lastName: '', email: '', password: '', confirmPassword: '' });
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState('');
  const register = useAuthStore((s) => s.register);
  const isLoading = useAuthStore((s) => s.isLoading);
  const router = useRouter();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password !== form.confirmPassword) { setError('Passwörter stimmen nicht überein'); return; }
    if (form.password.length < 6) { setError('Passwort muss mindestens 6 Zeichen lang sein'); return; }
    const result = await register(form);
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
            <h1 className="text-3xl font-bold">Konto erstellen</h1>
            <p className="text-white/40 mt-2">Werden Sie Teil der VOLTRIDE Familie</p>
          </div>

          <form onSubmit={handleSubmit} className="p-8 bg-white/[0.03] border border-white/[0.06] rounded-2xl space-y-4">
            {error && <div className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl text-sm text-rose-400">{error}</div>}

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm text-white/40 mb-1.5 block">Vorname *</label>
                <input type="text" value={form.firstName} onChange={(e) => setForm({...form, firstName: e.target.value})}
                  className="w-full px-4 py-3 bg-white/[0.04] border border-white/10 rounded-xl text-white placeholder-white/20 focus:outline-none focus:border-emerald-500/50 text-sm" placeholder="Max" required />
              </div>
              <div>
                <label className="text-sm text-white/40 mb-1.5 block">Nachname</label>
                <input type="text" value={form.lastName} onChange={(e) => setForm({...form, lastName: e.target.value})}
                  className="w-full px-4 py-3 bg-white/[0.04] border border-white/10 rounded-xl text-white placeholder-white/20 focus:outline-none focus:border-emerald-500/50 text-sm" placeholder="Muster" />
              </div>
            </div>

            <div>
              <label className="text-sm text-white/40 mb-1.5 block">E-Mail *</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
                <input type="email" value={form.email} onChange={(e) => setForm({...form, email: e.target.value})}
                  className="w-full pl-10 pr-4 py-3 bg-white/[0.04] border border-white/10 rounded-xl text-white placeholder-white/20 focus:outline-none focus:border-emerald-500/50 text-sm" placeholder="ihre@email.ch" required />
              </div>
            </div>

            <div>
              <label className="text-sm text-white/40 mb-1.5 block">Passwort *</label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
                <input type={showPw ? 'text' : 'password'} value={form.password} onChange={(e) => setForm({...form, password: e.target.value})}
                  className="w-full pl-10 pr-12 py-3 bg-white/[0.04] border border-white/10 rounded-xl text-white placeholder-white/20 focus:outline-none focus:border-emerald-500/50 text-sm" placeholder="Min. 6 Zeichen" required />
                <button type="button" onClick={() => setShowPw(!showPw)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-white/30">
                  {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div>
              <label className="text-sm text-white/40 mb-1.5 block">Passwort bestätigen *</label>
              <input type="password" value={form.confirmPassword} onChange={(e) => setForm({...form, confirmPassword: e.target.value})}
                className="w-full px-4 py-3 bg-white/[0.04] border border-white/10 rounded-xl text-white placeholder-white/20 focus:outline-none focus:border-emerald-500/50 text-sm" placeholder="Passwort wiederholen" required />
            </div>

            <motion.button whileTap={{ scale: 0.97 }} type="submit" disabled={isLoading}
              className="w-full py-3.5 bg-emerald-500 text-black font-semibold rounded-xl hover:bg-emerald-400 transition-colors disabled:opacity-50 flex items-center justify-center gap-2">
              {isLoading ? 'Wird erstellt...' : 'Konto erstellen'} <ArrowRight className="w-4 h-4" />
            </motion.button>

            <p className="text-sm text-center text-white/30">
              Bereits ein Konto? <Link href="/login" className="text-emerald-400 hover:underline">Anmelden</Link>
            </p>
          </form>
        </motion.div>
      </div>
    </div>
  );
}
