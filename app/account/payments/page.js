'use client';

import { useEffect, useState } from 'react';
import { useAuthStore } from '@/lib/stores/auth';
import { CreditCard, Plus, Trash2 } from 'lucide-react';

const emptyPayment = { type: 'credit_card', provider: 'Visa', last4: '', expiry: '', nickname: '' };

export default function AccountPaymentsPage() {
  const { token } = useAuthStore();
  const [methods, setMethods] = useState([]);
  const [form, setForm] = useState(emptyPayment);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token) return;
    fetch('/api/payment-methods', { headers: { Authorization: `Bearer ${token}` } })
      .then((res) => res.ok ? res.json() : [])
      .then(setMethods)
      .catch(() => setMethods([]))
      .finally(() => setLoading(false));
  }, [token]);

  const addMethod = async (event) => {
    event.preventDefault();
    if (!token) return;
    const res = await fetch('/api/payment-methods', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    if (res.ok) {
      const payment = await res.json();
      setMethods((prev) => [payment, ...prev]);
      setForm(emptyPayment);
    }
  };

  const removeMethod = (id) => {
    // Future: DELETE endpoint available
    setMethods((prev) => prev.filter((item) => item.id !== id));
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Zahlungsmethoden</h1>
        <p className="text-sm text-white/40 mt-1">Speichern Sie Karteninformationen sicher und nutzen Sie sie für zukünftige Bestellungen.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.3fr_0.9fr]">
        <div className="bg-white/[0.03] border border-white/[0.06] rounded-3xl p-6">
          <h2 className="text-lg font-semibold mb-4">Verfügbare Zahlungsmethoden</h2>
          {loading ? (
            <p className="text-white/40">Laden...</p>
          ) : methods.length === 0 ? (
            <p className="text-white/40">Keine Zahlungsmethoden gespeichert.</p>
          ) : (
            <div className="space-y-4">
              {methods.map((method) => (
                <div key={method.id} className="rounded-3xl bg-[#0f0f14] border border-white/[0.04] p-4 flex items-center justify-between gap-4">
                  <div>
                    <p className="font-semibold">{method.provider} • • •• {method.last4}</p>
                    <p className="text-sm text-white/50">Gültig bis {method.expiry}</p>
                    <p className="text-xs text-white/40">{method.nickname}</p>
                  </div>
                  <button onClick={() => removeMethod(method.id)} className="rounded-2xl p-2 bg-white/[0.04] text-white/50 hover:bg-rose-500/10 hover:text-rose-300 transition-colors">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white/[0.03] border border-white/[0.06] rounded-3xl p-6">
          <div className="flex items-center gap-2 text-emerald-300 mb-4"><CreditCard className="w-4 h-4" /><span className="text-sm uppercase tracking-[0.28em]">Neue Zahlungsmethode</span></div>
          <form onSubmit={addMethod} className="space-y-3">
            {['provider', 'last4', 'expiry', 'nickname'].map((field) => (
              <label key={field} className="block text-sm text-white/40">
                <span className="mb-2 block capitalize">{field === 'last4' ? 'Letzte 4 Ziffern' : field}</span>
                <input
                  value={form[field]}
                  onChange={(event) => setForm({ ...form, [field]: event.target.value })}
                  className="w-full rounded-2xl border border-white/[0.08] bg-[#0c0c10] px-4 py-3 text-white outline-none focus:border-emerald-500/40"
                />
              </label>
            ))}
            <button type="submit" className="w-full rounded-2xl bg-emerald-500 text-black px-4 py-3 text-sm font-semibold hover:bg-emerald-400 transition-colors flex items-center justify-center gap-2">
              <Plus className="w-4 h-4" /> Zahlungsmethode hinzufügen
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
