'use client';

import { useEffect, useState } from 'react';
import { useAuthStore } from '@/lib/stores/auth';

export default function AccountSecurityPage() {
  const { token } = useAuthStore();
  const [form, setForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [status, setStatus] = useState({ message: '', type: '' });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!token) return;
    if (form.newPassword !== form.confirmPassword) {
      setStatus({ message: 'Neue Passwörter stimmen nicht überein.', type: 'error' });
      return;
    }

    setSaving(true);
    setStatus({ message: '', type: '' });

    try {
      const res = await fetch('/api/auth/change-password', {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ currentPassword: form.currentPassword, newPassword: form.newPassword }),
      });
      const result = await res.json();
      if (res.ok) {
        setStatus({ message: result.message || 'Passwort erfolgreich geändert.', type: 'success' });
        setForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      } else {
        setStatus({ message: result.error || 'Passwortänderung fehlgeschlagen.', type: 'error' });
      }
    } catch (error) {
      setStatus({ message: 'Netzwerkfehler beim Ändern des Passworts.', type: 'error' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Sicherheit</h1>
        <p className="text-sm text-white/40 mt-1">Ändern Sie Ihr Passwort und verbessern Sie die Sicherheit Ihres Kontos.</p>
      </div>

      <div className="bg-white/[0.03] border border-white/[0.06] rounded-3xl p-6 max-w-3xl">
        <form onSubmit={handleSubmit} className="space-y-5">
          <label className="block text-sm text-white/40">
            <span className="mb-2 block">Aktuelles Passwort</span>
            <input
              type="password"
              value={form.currentPassword}
              onChange={(event) => setForm({ ...form, currentPassword: event.target.value })}
              className="w-full rounded-2xl border border-white/[0.08] bg-[#0c0c10] px-4 py-3 text-white outline-none focus:border-emerald-500/40"
            />
          </label>

          <label className="block text-sm text-white/40">
            <span className="mb-2 block">Neues Passwort</span>
            <input
              type="password"
              value={form.newPassword}
              onChange={(event) => setForm({ ...form, newPassword: event.target.value })}
              className="w-full rounded-2xl border border-white/[0.08] bg-[#0c0c10] px-4 py-3 text-white outline-none focus:border-emerald-500/40"
            />
          </label>

          <label className="block text-sm text-white/40">
            <span className="mb-2 block">Neues Passwort bestätigen</span>
            <input
              type="password"
              value={form.confirmPassword}
              onChange={(event) => setForm({ ...form, confirmPassword: event.target.value })}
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
            {saving ? 'Ändern ...' : 'Passwort ändern'}
          </button>
        </form>
      </div>
    </div>
  );
}
