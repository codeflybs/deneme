'use client';

import { useEffect, useState } from 'react';
import { useAuthStore } from '@/lib/stores/auth';
import { Plus, Trash2, MapPin } from 'lucide-react';

const defaultAddress = { label: '', firstName: '', lastName: '', street: '', zip: '', city: '', country: 'Schweiz', phone: '' };

export default function AccountAddressesPage() {
  const { token } = useAuthStore();
  const [addresses, setAddresses] = useState([]);
  const [form, setForm] = useState(defaultAddress);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token) return;
    fetch('/api/addresses', { headers: { Authorization: `Bearer ${token}` } })
      .then((res) => res.ok ? res.json() : [])
      .then(setAddresses)
      .catch(() => setAddresses([]))
      .finally(() => setLoading(false));
  }, [token]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!token) return;
    const res = await fetch('/api/addresses', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    if (res.ok) {
      const address = await res.json();
      setAddresses((prev) => [address, ...prev]);
      setForm(defaultAddress);
    }
  };

  const handleDelete = async (id) => {
    if (!token) return;
    const res = await fetch(`/api/addresses/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } });
    if (res.ok) setAddresses((prev) => prev.filter((item) => item.id !== id));
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Adressen</h1>
        <p className="text-sm text-white/40 mt-1">Verwalten Sie Liefer- und Rechnungsadressen für Ihr Konto.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.4fr_0.9fr]">
        <div className="bg-white/[0.03] border border-white/[0.06] rounded-3xl p-6 space-y-4">
          <h2 className="text-lg font-semibold">Gespeicherte Adressen</h2>
          {loading ? (
            <p className="text-white/40">Laden...</p>
          ) : addresses.length === 0 ? (
            <p className="text-white/40">Sie haben noch keine Adressen gespeichert.</p>
          ) : (
            <div className="space-y-4">
              {addresses.map((address) => (
                <div key={address.id} className="rounded-3xl bg-[#0f0f14] p-4 border border-white/[0.04]">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-semibold">{address.label || `${address.firstName} ${address.lastName}`}</p>
                      <p className="text-sm text-white/50">{address.street}</p>
                      <p className="text-sm text-white/50">{address.zip} {address.city}, {address.country}</p>
                      <p className="text-sm text-white/50">{address.phone}</p>
                    </div>
                    <button onClick={() => handleDelete(address.id)} className="rounded-2xl p-2 bg-white/[0.04] text-white/50 hover:bg-rose-500/10 hover:text-rose-300 transition-colors">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white/[0.03] border border-white/[0.06] rounded-3xl p-6">
          <div className="flex items-center gap-2 text-emerald-300 mb-4"><MapPin className="w-4 h-4" /> <span className="text-sm uppercase tracking-[0.28em]">Neue Adresse</span></div>
          <form onSubmit={handleSubmit} className="space-y-3">
            {['label', 'firstName', 'lastName', 'street', 'zip', 'city', 'country', 'phone'].map((field) => (
              <label key={field} className="block text-sm text-white/40">
                <span className="mb-2 block capitalize">{field === 'firstName' ? 'Vorname' : field === 'lastName' ? 'Nachname' : field === 'zip' ? 'PLZ' : field === 'phone' ? 'Telefon' : field}</span>
                <input
                  value={form[field]}
                  onChange={(event) => setForm({ ...form, [field]: event.target.value })}
                  className="w-full rounded-2xl border border-white/[0.08] bg-[#0c0c10] px-4 py-3 text-white outline-none focus:border-emerald-500/40"
                />
              </label>
            ))}
            <button type="submit" className="w-full rounded-2xl bg-emerald-500 text-black px-4 py-3 text-sm font-semibold hover:bg-emerald-400 transition-colors flex items-center justify-center gap-2">
              <Plus className="w-4 h-4" /> Adresse hinzufügen
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
