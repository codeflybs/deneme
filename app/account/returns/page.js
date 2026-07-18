'use client';

import { useEffect, useState } from 'react';
import { useAuthStore } from '@/lib/stores/auth';
import { RefreshCcw, Package, ArrowRight } from 'lucide-react';

const initialReturn = { orderNumber: '', productId: '', reason: '', notes: '' };

export default function AccountReturnsPage() {
  const { token } = useAuthStore();
  const [returnsList, setReturnsList] = useState([]);
  const [form, setForm] = useState(initialReturn);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token) return;
    fetch('/api/returns', { headers: { Authorization: `Bearer ${token}` } })
      .then((res) => res.ok ? res.json() : [])
      .then(setReturnsList)
      .catch(() => setReturnsList([]))
      .finally(() => setLoading(false));
  }, [token]);

  const submitReturn = async (event) => {
    event.preventDefault();
    if (!token) return;
    const res = await fetch('/api/returns', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    if (res.ok) {
      const requestItem = await res.json();
      setReturnsList((prev) => [requestItem, ...prev]);
      setForm(initialReturn);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Retouren</h1>
        <p className="text-sm text-white/40 mt-1">Beantragen Sie Rücksendungen und verfolgen Sie den Status Ihrer Retouren.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="bg-white/[0.03] border border-white/[0.06] rounded-3xl p-6 space-y-4">
          <h2 className="text-lg font-semibold">Rücksendungen</h2>
          {loading ? (
            <p className="text-white/40">Laden...</p>
          ) : returnsList.length === 0 ? (
            <p className="text-white/40">Keine Retouren vorhanden.</p>
          ) : (
            <div className="space-y-3">
              {returnsList.map((item) => (
                <div key={item.id} className="rounded-3xl bg-[#0f0f14] border border-white/[0.04] p-4">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="font-semibold">Retouren-Anfrage #{item.id}</p>
                      <p className="text-xs text-white/50">Order {item.orderNumber}</p>
                    </div>
                    <span className="text-xs text-emerald-300 uppercase">{item.status}</span>
                  </div>
                  <p className="text-sm text-white/50 mt-3">{item.reason}</p>
                  <p className="text-sm text-white/50">{item.notes}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white/[0.03] border border-white/[0.06] rounded-3xl p-6">
          <div className="flex items-center gap-2 text-emerald-300 mb-4"><RefreshCcw className="w-4 h-4" /><span className="text-sm uppercase tracking-[0.28em]">Neue Rücksendung</span></div>
          <form onSubmit={submitReturn} className="space-y-3">
            {['orderNumber', 'productId', 'reason', 'notes'].map((field) => (
              <label key={field} className="block text-sm text-white/40">
                <span className="mb-2 block">{field === 'orderNumber' ? 'Bestellnummer' : field === 'productId' ? 'Produkt-ID' : field === 'notes' ? 'Weitere Details' : 'Grund'}</span>
                {field === 'notes' ? (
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
              <ArrowRight className="w-4 h-4" /> Rücksendung anfordern
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
