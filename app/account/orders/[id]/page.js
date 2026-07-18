'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuthStore } from '@/lib/stores/auth';
import { Clock, CheckCircle2, Package, MapPin, CreditCard, ArrowLeft, Truck } from 'lucide-react';
import Link from 'next/link';

const STATUS_MAP = {
  pending: { label: 'In Bearbeitung' },
  processing: { label: 'Wird verarbeitet' },
  shipped: { label: 'Versendet' },
  delivered: { label: 'Zugestellt' },
  cancelled: { label: 'Storniert' },
};

export default function AccountOrderDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const { token } = useAuthStore();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token) return;
    fetch(`/api/orders/${id}`, { headers: { Authorization: `Bearer ${token}` } })
      .then((res) => res.ok ? res.json() : null)
      .then(setOrder)
      .catch(() => setOrder(null))
      .finally(() => setLoading(false));
  }, [id, token]);

  if (!token) {
    router.push('/login');
    return null;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold">Bestellung {order?.orderNumber || id}</h1>
          <p className="text-sm text-white/40">Details, Versandstatus und Dokumente zur Bestellung.</p>
        </div>
        <Link href="/account/orders" className="text-emerald-400 text-sm hover:underline flex items-center gap-2"><ArrowLeft className="w-4 h-4" />Zurück zur Übersicht</Link>
      </div>
      {loading ? (
        <div className="p-10 bg-white/[0.03] border border-white/[0.06] rounded-3xl text-center text-white/40">Laden...</div>
      ) : !order ? (
        <div className="p-10 bg-white/[0.03] border border-white/[0.06] rounded-3xl text-center text-white/40">Bestellung nicht gefunden.</div>
      ) : (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-3xl bg-white/[0.03] border border-white/[0.06] p-6">
              <p className="text-xs uppercase tracking-[0.28em] text-white/30 mb-3">Status</p>
              <p className="text-lg font-semibold">{STATUS_MAP[order.status]?.label || order.status}</p>
            </div>
            <div className="rounded-3xl bg-white/[0.03] border border-white/[0.06] p-6">
              <p className="text-xs uppercase tracking-[0.28em] text-white/30 mb-3">Gesamt</p>
              <p className="text-lg font-semibold">CHF {order.total?.toLocaleString('de-CH')}</p>
            </div>
            <div className="rounded-3xl bg-white/[0.03] border border-white/[0.06] p-6">
              <p className="text-xs uppercase tracking-[0.28em] text-white/30 mb-3">Zahlung</p>
              <p className="text-lg font-semibold capitalize">{order.paymentMethod}</p>
            </div>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <div className="rounded-3xl bg-white/[0.03] border border-white/[0.06] p-6 space-y-4">
              <div className="flex items-center gap-3 text-white/40"><Package className="w-4 h-4" /> <span>Bestelldatum</span></div>
              <p>{new Date(order.createdAt).toLocaleDateString('de-CH')}</p>
              <div className="flex items-center gap-3 text-white/40"><MapPin className="w-4 h-4" /> <span>Lieferadresse</span></div>
              <p>{order.shipping?.firstName} {order.shipping?.lastName}</p>
              <p>{order.shipping?.street}</p>
              <p>{order.shipping?.zip} {order.shipping?.city}</p>
            </div>
            <div className="rounded-3xl bg-white/[0.03] border border-white/[0.06] p-6 space-y-4">
              <div className="flex items-center gap-3 text-white/40"><CreditCard className="w-4 h-4" /> <span>Zahlungsmethode</span></div>
              <p className="capitalize">{order.paymentMethod}</p>
              <div className="flex items-center gap-3 text-white/40"><Truck className="w-4 h-4" /> <span>Versand</span></div>
              <p>{order.shippingCost === 0 ? 'Gratisversand' : `CHF ${order.shippingCost}`}</p>
            </div>
          </div>

          <div className="rounded-3xl bg-white/[0.03] border border-white/[0.06] p-6">
            <h2 className="text-lg font-semibold mb-4">Artikel</h2>
            <div className="space-y-4">
              {order.items?.map((item, index) => (
                <div key={index} className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between rounded-3xl bg-[#0f0f14] p-4">
                  <div className="flex items-center gap-4">
                    <img src={item.image + '?w=80&h=80&fit=crop'} alt={item.name} className="w-20 h-20 rounded-3xl object-cover" />
                    <div>
                      <p className="font-semibold">{item.name}</p>
                      <p className="text-sm text-white/50">{item.quantity} × CHF {item.price?.toLocaleString('de-CH')}</p>
                    </div>
                  </div>
                  <p className="text-sm font-semibold">CHF {(item.price * item.quantity).toLocaleString('de-CH')}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-3xl bg-white/[0.03] border border-white/[0.06] p-6 grid gap-2 text-sm text-white/40">
            <div className="flex justify-between"><span>Zwischensumme</span><span>CHF {order.subtotal?.toLocaleString('de-CH')}</span></div>
            {order.discount > 0 && <div className="flex justify-between text-emerald-300"><span>Rabatt</span><span>-CHF {order.discount?.toLocaleString('de-CH')}</span></div>}
            <div className="flex justify-between"><span>Versand</span><span>{order.shippingCost === 0 ? 'Gratis' : `CHF ${order.shippingCost}`}</span></div>
            <div className="flex justify-between"><span>Steuern</span><span>CHF {order.tax?.toLocaleString('de-CH')}</span></div>
            <div className="flex justify-between text-white text-base font-semibold border-t border-white/[0.06] pt-3"><span>Gesamt</span><span>CHF {order.total?.toLocaleString('de-CH')}</span></div>
          </div>
        </div>
      )}
    </div>
  );
}
