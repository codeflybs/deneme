'use client';

import { useEffect, useState } from 'react';
import { useAuthStore } from '@/lib/stores/auth';
import { MessageCircle, Plus, ArrowRight, FileText } from 'lucide-react';

const initialTicket = { subject: '', category: 'general', priority: 'normal', orderNumber: '', message: '' };

export default function AccountSupportPage() {
  const { token } = useAuthStore();
  const [tickets, setTickets] = useState([]);
  const [form, setForm] = useState(initialTicket);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token) return;
    fetch('/api/support-tickets', { headers: { Authorization: `Bearer ${token}` } })
      .then((res) => res.ok ? res.json() : [])
      .then(setTickets)
      .catch(() => setTickets([]))
      .finally(() => setLoading(false));
  }, [token]);

  const submitTicket = async (event) => {
    event.preventDefault();
    if (!token) return;
    const res = await fetch('/api/support-tickets', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    if (res.ok) {
      const ticket = await res.json();
      setTickets((prev) => [ticket, ...prev]);
      setForm(initialTicket);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Support</h1>
        <p className="text-sm text-white/40 mt-1">Erstellen Sie Support-Tickets, verfolgen Sie Antworten und erhalten Sie Hilfe schnell.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="bg-white/[0.03] border border-white/[0.06] rounded-3xl p-6 space-y-4">
          <h2 className="text-lg font-semibold">Aktive Tickets</h2>
          {loading ? (
            <p className="text-white/40">Laden...</p>
          ) : tickets.length === 0 ? (
            <div className="text-white/40">Sie haben noch keine offenen Support-Anfragen.</div>
          ) : (
            <div className="space-y-3">
              {tickets.map((ticket) => (
                <div key={ticket.id} className="rounded-3xl bg-[#0f0f14] p-4 border border-white/[0.04]">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="font-semibold">{ticket.subject}</p>
                      <p className="text-xs text-white/50">Ticket #{ticket.id} • {ticket.status}</p>
                    </div>
                    <span className="text-xs text-emerald-300 uppercase">{ticket.priority}</span>
                  </div>
                  <p className="text-sm text-white/50 mt-3">{ticket.messages?.[0]?.message || ticket.message}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white/[0.03] border border-white/[0.06] rounded-3xl p-6">
          <div className="flex items-center gap-2 text-emerald-300 mb-4"><MessageCircle className="w-4 h-4" /><span className="text-sm uppercase tracking-[0.28em]">Neues Ticket</span></div>
          <form onSubmit={submitTicket} className="space-y-3">
            <label className="block text-sm text-white/40">
              <span className="mb-2 block">Betreff</span>
              <input value={form.subject} onChange={(evt) => setForm({ ...form, subject: evt.target.value })} className="w-full rounded-2xl border border-white/[0.08] bg-[#0c0c10] px-4 py-3 text-white outline-none focus:border-emerald-500/40" />
            </label>
            <label className="block text-sm text-white/40">
              <span className="mb-2 block">Kategorie</span>
              <select value={form.category} onChange={(evt) => setForm({ ...form, category: evt.target.value })} className="w-full rounded-2xl border border-white/[0.08] bg-[#0c0c10] px-4 py-3 text-white outline-none focus:border-emerald-500/40">
                <option value="general">Allgemein</option>
                <option value="order">Bestellung</option>
                <option value="warranty">Garantie</option>
                <option value="technical">Technisch</option>
              </select>
            </label>
            <label className="block text-sm text-white/40">
              <span className="mb-2 block">Bestellnummer</span>
              <input value={form.orderNumber} onChange={(evt) => setForm({ ...form, orderNumber: evt.target.value })} className="w-full rounded-2xl border border-white/[0.08] bg-[#0c0c10] px-4 py-3 text-white outline-none focus:border-emerald-500/40" />
            </label>
            <label className="block text-sm text-white/40">
              <span className="mb-2 block">Nachricht</span>
              <textarea value={form.message} onChange={(evt) => setForm({ ...form, message: evt.target.value })} rows={5} className="w-full rounded-3xl border border-white/[0.08] bg-[#0c0c10] px-4 py-3 text-white outline-none focus:border-emerald-500/40" />
            </label>
            <button type="submit" className="w-full rounded-2xl bg-emerald-500 text-black px-4 py-3 text-sm font-semibold hover:bg-emerald-400 transition-colors flex items-center justify-center gap-2">
              <Plus className="w-4 h-4" /> Ticket erstellen
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
