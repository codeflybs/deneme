'use client';

import { useEffect, useState } from 'react';
import { useAuthStore } from '@/lib/stores/auth';
import { Loader2, Package, Clock, CheckCircle2, Truck, AlertCircle, Search, ChevronRight } from 'lucide-react';
import Link from 'next/link';

const STATUS_MAP = {
  pending: { label: 'In Bearbeitung', icon: Clock, color: 'text-amber-400' },
  processing: { label: 'Wird verarbeitet', icon: AlertCircle, color: 'text-sky-400' },
  shipped: { label: 'Versendet', icon: Truck, color: 'text-cyan-400' },
  delivered: { label: 'Geliefert', icon: CheckCircle2, color: 'text-emerald-400' },
  cancelled: { label: 'Storniert', icon: AlertCircle, color: 'text-rose-400' },
};

export default function AccountOrdersPage() {
  const { token } = useAuthStore();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    if (!token) return;
    fetch('/api/orders', { headers: { Authorization: `Bearer ${token}` } })
      .then((res) => res.ok ? res.json() : [])
      .then(setOrders)
      .catch(() => setOrders([]))
      .finally(() => setLoading(false));
  }, [token]);

  const filtered = orders.filter((order) => filter === 'all' || order.status === filter);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold">Meine Bestellungen</h1>
          <p className="text-sm text-white/40 mt-1">Verwalten Sie Ihre Bestellungen, Lieferungen und Rechnungen.</p>
        </div>
        <div className="flex flex-wrap gap-3 text-xs text-white/70">
          {['all', 'pending', 'processing', 'shipped', 'delivered', 'cancelled'].map((status) => (
            <button key={status} onClick={() => setFilter(status)} className={`rounded-full px-4 py-2 transition ${filter === status ? 'bg-emerald-500/15 text-emerald-300' : 'bg-white/[0.04] hover:bg-white/[0.08]'}`}>
              {status === 'all' ? 'Alle' : STATUS_MAP[status]?.label || status}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white/[0.03] border border-white/[0.06] rounded-3xl overflow-hidden">
        {loading ? (
          <div className="p-10 text-center text-white/40"><Loader2 className="w-8 h-8 animate-spin mx-auto" /></div>
        ) : filtered.length === 0 ? (
          <div className="p-10 text-center">
            <Package className="w-12 h-12 text-white/10 mx-auto mb-3" />
            <p className="text-white/50">Keine Bestellungen gefunden.</p>
            <Link href="/shop" className="mt-4 inline-flex items-center gap-2 text-emerald-400 hover:underline">Jetzt einkaufen <ChevronRight className="w-4 h-4" /></Link>
          </div>
        ) : (
          <div className="divide-y divide-white/[0.06]">
            {filtered.map((order) => {
              const status = STATUS_MAP[order.status] || STATUS_MAP.pending;
              const Icon = status.icon;
              return (
                <div key={order.id} className="p-6 grid gap-4 sm:grid-cols-[1fr_auto] items-center">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-3 text-sm text-white/40">
                      <span className="font-semibold">{order.orderNumber}</span>
                      <span>{new Date(order.createdAt).toLocaleDateString('de-CH')}</span>
                      <span className={`${status.color} inline-flex items-center gap-2`}><Icon className="w-3.5 h-3.5" />{status.label}</span>
                    </div>
                    <p className="text-sm text-white/60">{order.items?.length} Artikel • CHF {order.total?.toLocaleString('de-CH')}</p>
                    <p className="text-sm text-white/50">Lieferung an {order.shipping?.street}, {order.shipping?.zip} {order.shipping?.city}</p>
                  </div>
                  <div className="flex flex-col items-start gap-3 sm:items-end">
                    <Link href={`/account/orders/${order.id}`} className="text-emerald-400 text-sm hover:underline">Details ansehen</Link>
                    <Link href="/account/tracking" className="text-white/50 text-xs hover:text-white">Sendungsverfolgung</Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
