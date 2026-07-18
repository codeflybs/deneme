'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Search, Mail, Users, ChevronLeft, ChevronRight, Eye, ShoppingCart } from 'lucide-react';
import { useAuthStore } from '@/lib/stores/auth';

export default function AdminCustomersPage() {
  const { token } = useAuthStore();
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const perPage = 10;

  useEffect(() => {
    if (!token) return;
    fetch('/api/admin/customers', { headers: { Authorization: `Bearer ${token}` } })
      .then(r => r.json()).then(setCustomers).catch(() => {}).finally(() => setLoading(false));
  }, [token]);

  const filtered = customers.filter(c => !search || c.firstName?.toLowerCase().includes(search.toLowerCase()) || c.email?.toLowerCase().includes(search.toLowerCase()));
  const totalPages = Math.ceil(filtered.length / perPage);
  const paged = filtered.slice((page - 1) * perPage, page * perPage);

  return (
    <div className="space-y-6">
      <div><h1 className="text-2xl font-bold">Kunden</h1><p className="text-sm text-white/40 mt-0.5">{customers.length} registrierte Kunden</p></div>

      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/25" />
        <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Kunden suchen..." className="w-full h-9 pl-9 pr-3 bg-white/[0.04] border border-white/[0.06] rounded-lg text-xs placeholder-white/25 focus:outline-none focus:border-emerald-500/40" />
      </div>

      <div className="bg-white/[0.02] border border-white/[0.06] rounded-xl overflow-hidden">
        {loading ? <div className="p-8 text-center text-white/20">Laden...</div> : paged.length === 0 ? (
          <div className="p-12 text-center"><Users className="w-10 h-10 text-white/10 mx-auto mb-3" /><p className="text-sm text-white/30">Keine Kunden</p></div>
        ) : (
          <>
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/[0.06]">
                  <th className="text-left text-[11px] font-medium text-white/30 uppercase tracking-wider px-5 py-3">Kunde</th>
                  <th className="text-left text-[11px] font-medium text-white/30 uppercase tracking-wider px-5 py-3">E-Mail</th>
                  <th className="text-left text-[11px] font-medium text-white/30 uppercase tracking-wider px-5 py-3">Rolle</th>
                  <th className="text-left text-[11px] font-medium text-white/30 uppercase tracking-wider px-5 py-3">Registriert</th>
                </tr>
              </thead>
              <tbody>
                {paged.map((c) => (
                  <tr key={c.id} className="border-b border-white/[0.03] hover:bg-white/[0.02] transition-colors">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-emerald-500 to-cyan-500 flex items-center justify-center text-[11px] font-bold text-black">{c.firstName?.charAt(0)}</div>
                        <span className="text-xs font-medium">{c.firstName} {c.lastName}</span>
                      </div>
                    </td>
                    <td className="px-5 py-3.5"><span className="text-xs text-white/40">{c.email}</span></td>
                    <td className="px-5 py-3.5"><span className={`px-2 py-0.5 rounded-md text-[10px] font-medium ${c.role === 'admin' ? 'bg-amber-500/10 text-amber-400' : 'bg-white/[0.04] text-white/40'}`}>{c.role}</span></td>
                    <td className="px-5 py-3.5"><span className="text-xs text-white/30">{new Date(c.createdAt).toLocaleDateString('de-CH')}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
            {totalPages > 1 && (
              <div className="flex items-center justify-between px-5 py-3 border-t border-white/[0.06]">
                <p className="text-xs text-white/25">{filtered.length} Kunden</p>
                <div className="flex items-center gap-1">
                  <button disabled={page <= 1} onClick={() => setPage(p => p - 1)} className="w-8 h-8 rounded-md bg-white/[0.04] flex items-center justify-center disabled:opacity-30"><ChevronLeft className="w-4 h-4" /></button>
                  <span className="text-xs text-white/40 px-2">{page} / {totalPages}</span>
                  <button disabled={page >= totalPages} onClick={() => setPage(p => p + 1)} className="w-8 h-8 rounded-md bg-white/[0.04] flex items-center justify-center disabled:opacity-30"><ChevronRight className="w-4 h-4" /></button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
