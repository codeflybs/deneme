'use client';

import { useEffect, useState } from 'react';
import { useAuthStore } from '@/lib/stores/auth';

export default function AccountProfilePage() {
  const { user, token, setUser } = useAuthStore();
  const [form, setForm] = useState({ firstName: '', lastName: '', phone: '' });
  const [status, setStatus] = useState({ message: '', type: '' });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user) return;
    setForm({
      firstName: user.firstName || '',
      lastName: user.lastName || '',
      phone: user.phone || '',
    });
  }, [user]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!token) return;
    setSaving(true);
    setStatus({ message: '', type: '' });

    try {
      const res = await fetch('/api/auth/profile', {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(form),
      });
      const result = await res.json();
      if (res.ok) {
        setStatus({ message: result.message || 'Profil erfolgreich aktualisiert.', type: 'success' });
        setUser({ ...user, ...form });
      } else {
        setStatus({ message: result.error || 'Profil konnte nicht gespeichert werden.', type: 'error' });
      }
    } catch (error) {
      setStatus({ message: 'Netzwerkfehler beim Speichern des Profils.', type: 'error' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Profil</h1>
        <p className="text-sm text-white/40 mt-1">Aktualisieren Sie Ihre Kontaktdaten und persönliche Informationen.</p>
      </div>

      <div className="bg-white/[0.03] border border-white/[0.06] rounded-3xl p-6 max-w-3xl">
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm text-white/40">
              <span className="mb-2 block">Vorname</span>
              <input
                value={form.firstName}
                onChange={(event) => setForm({ ...form, firstName: event.target.value })}
                className="w-full rounded-2xl border border-white/[0.08] bg-[#0c0c10] px-4 py-3 text-white outline-none focus:border-emerald-500/40"
              />
            </label>
            <label className="block text-sm text-white/40">
              <span className="mb-2 block">Nachname</span>
              <input
                value={form.lastName}
                onChange={(event) => setForm({ ...form, lastName: event.target.value })}
                className="w-full rounded-2xl border border-white/[0.08] bg-[#0c0c10] px-4 py-3 text-white outline-none focus:border-emerald-500/40"
              />
            </label>
          </div>

          <label className="block text-sm text-white/40">
            <span className="mb-2 block">E-Mail</span>
            <input
              value={user?.email || ''}
              disabled
              className="w-full rounded-2xl border border-white/[0.08] bg-white/[0.04] px-4 py-3 text-white/60 outline-none"
            />
          </label>

          <label className="block text-sm text-white/40">
            <span className="mb-2 block">Telefon</span>
            <input
              value={form.phone}
              onChange={(event) => setForm({ ...form, phone: event.target.value })}
              className="w-full rounded-2xl border border-white/[0.08] bg-[#0c0c10] px-4 py-3 text-white outline-none focus:border-emerald-500/40"
            />
          </label>

          {status.message && (
            <div className={`rounded-2xl px-4 py-3 text-sm ${status.type === 'success' ? 'bg-emerald-500/10 text-emerald-300' : 'bg-rose-500/10 text-rose-300'}`}>
              {status.message}
            </div>
          )}

          <button
            type="submit"
            disabled={saving}
            className="w-full rounded-2xl bg-emerald-500 text-black px-4 py-3 text-sm font-semibold hover:bg-emerald-400 transition-colors disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving ? 'Speichern ...' : 'Profil speichern'}
          </button>
        </form>
      </div>
    </div>
  );
}
