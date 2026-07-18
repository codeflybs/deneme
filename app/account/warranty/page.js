'use client';

import { useEffect, useState } from 'react';
import { useAuthStore } from '@/lib/stores/auth';
import { ShieldCheck, Wrench, ArrowRight } from 'lucide-react';

const initialClaim = { orderNumber: '', productSerial: '', issue: '', details: '' };

export default function AccountWarrantyPage() {
  const { token } = useAuthStore();
  const [claims, setClaims] = useState([]);
  const [form, setForm] = useState(initialClaim);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token) return;
    fetch('/api/warranty-claims', { headers: { Authorization: `Bearer ${token}` } })
      .then((res) => res.ok ? res.json() : [])
      .then(setClaims)
      .catch(() => setClaims([]))
      .finally(() => setLoading(false));
  }, [token]);

  const submitClaim = async (event) => {
    event.preventDefault();
    if (!token) return;
    const res = await fetch('/api/warranty-claims', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    if (res.ok) {
      const claim = await res.json();
      setClaims((prev) => [claim, ...prev]);
      setForm(initialClaim);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Garantie</h1>
        <p className="text-sm text-white/40 mt-1">Verwalten Sie Garantieansprüche und registrierte Produkte.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="bg-white/[0.03] border border-white/[0.06] rounded-3xl p-6">
          <h2 className="text-lg font-semibold">Garantieansprüche</h2>
          {loading ? (
            <p className="text-white/40">Laden...</p>
          ) : claims.length === 0 ? (
            <p className="text-white/40">Keine Garantieansprüche vorhanden.</p>
          ) : (
            <div className="space-y-3">
              {claims.map((claim) => (
                <div key={claim.id} className="rounded-3xl bg-[#0f0f14] border border-white/[0.04] p-4">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="font-semibold">Anspruch #{claim.id}</p>
                      <p className="text-xs text-white/50">Order {claim.orderNumber}</p>
                    </div>
                    <span className="text-xs text-emerald-300 uppercase">{claim.status}</span>
                  </div>
                  <p className="text-sm text-white/50 mt-3">{claim.issue}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white/[0.03] border border-white/[0.06] rounded-3xl p-6">
          <div className="flex items-center gap-2 text-emerald-300 mb-4"><ShieldCheck className="w-4 h-4" /><span className="text-sm uppercase tracking-[0.28em]">Neuen Anspruch erfassen</span></div>
          <form onSubmit={submitClaim} className="space-y-3">
            {['orderNumber', 'productSerial', 'issue', 'details'].map((field) => (
              <label key={field} className="block text-sm text-white/40">
                <span className="mb-2 block">{field === 'orderNumber' ? 'Bestellnummer' : field === 'productSerial' ? 'Seriennummer' : field === 'details' ? 'Details' : 'Problem'}</span>
                {field === 'details' ? (
                  <textarea value={form[field]} onChange={(event) => setForm({ ...form, [field]: event.target.value })} rows={4} className="w-full rounded-3xl border border-white/[0.08] bg-[#0c0c10] px-4 py-3 text-white outline-none focus:border-emerald-500/40" />
                ) : (
                  <input
                    value={form[field]}
                    onChange={(event) => setForm({ ...form, [field]: event.target.value })}
                    className="w-full rounded-2xl border border-white/[0.08] bg-[#0c0c10] px-4 py-3 text-white outline-none focus:border-emerald-500/40"
                  />
                )}
              </label>
            ))}
            <button type="submit" className="w-full rounded-2xl bg-emerald-500 text-black px-4 py-3 text-sm font-semibold hover:bg-emerald-400 transition-colors flex items-center justify-center gap-2">
              <ArrowRight className="w-4 h-4" /> Garantieanspruch einreichen
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
