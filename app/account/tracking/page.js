'use client';

import { useEffect, useState } from 'react';
import { useAuthStore } from '@/lib/stores/auth';
import { Truck, Clock, CheckCircle2, AlertCircle, MapPin, Navigation2 } from 'lucide-react';

const STATUS_STEPS = {
  pending: ['Bestellung erhalten', 'In Vorbereitung', 'Versand vorbereitet', 'Unterwegs', 'Zugestellt'],
  processing: ['Bestellung geprüft', 'In Vorbereitung', 'Versand vorbereitet', 'Unterwegs', 'Zugestellt'],
  shipped: ['Bestellung geprüft', 'In Vorbereitung', 'Versand vorbereitet', 'Unterwegs', 'Zugestellt'],
  delivered: ['Bestellung geprüft', 'In Vorbereitung', 'Versand vorbereitet', 'Unterwegs', 'Zugestellt'],
  cancelled: ['Bestellung storniert'],
};

export default function AccountTrackingPage() {
  const { token } = useAuthStore();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token) return;
    fetch('/api/tracking', { headers: { Authorization: `Bearer ${token}` } })
      .then((res) => res.ok ? res.json() : [])
      .then(setOrders)
      .catch(() => setOrders([]))
      .finally(() => setLoading(false));
  }, [token]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Sendungsverfolgung</h1>
        <p className="text-sm text-white/40 mt-1">Aktuelle Lieferungen und Versandstatus Ihrer Bestellungen.</p>
      </div>

      <div className="grid gap-4">
        {loading ? (
          <div className="p-10 bg-white/[0.03] border border-white/[0.06] rounded-3xl text-center text-white/40">Laden...</div>
        ) : orders.length === 0 ? (
          <div className="p-10 bg-white/[0.03] border border-white/[0.06] rounded-3xl text-center text-white/40">Keine laufenden Lieferungen.</div>
        ) : orders.map((order) => {
          const steps = STATUS_STEPS[order.status] || STATUS_STEPS.pending;
          return (
            <div key={order.id} className="p-6 bg-white/[0.03] border border-white/[0.06] rounded-3xl">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm text-white/40">Bestellung</p>
                  <h2 className="text-lg font-semibold">{order.orderNumber}</h2>
                </div>
                <div className="text-sm text-white/50 flex items-center gap-2"><Truck className="w-4 h-4" />{order.status === 'delivered' ? 'Zugestellt' : order.status === 'cancelled' ? 'Storniert' : 'In Arbeit'}</div>
              </div>
              <div className="mt-6 space-y-3">
                {steps.map((step, index) => {
                  const isActive = index <= Math.min(steps.length - 1, ['pending', 'processing', 'shipped', 'delivered'].indexOf(order.status));
                  return (
                    <div key={step} className={`flex items-center gap-3 ${isActive ? 'text-white' : 'text-white/30'}`}>
                      <span className={`w-9 h-9 rounded-full flex items-center justify-center border ${isActive ? 'border-emerald-400 bg-emerald-500/10' : 'border-white/[0.08]'}`}>
                        {isActive ? <CheckCircle2 className="w-4 h-4" /> : <Clock className="w-4 h-4" />}
                      </span>
                      <span>{step}</span>
                    </div>
                  );
                })}
              </div>
              <div className="mt-6 grid gap-3 sm:grid-cols-2 text-sm text-white/50 border-t border-white/[0.06] pt-4">
                <div className="flex items-center gap-2"><MapPin className="w-4 h-4" />{order.shipping?.street}, {order.shipping?.zip} {order.shipping?.city}</div>
                <div className="flex items-center gap-2"><Navigation2 className="w-4 h-4" />Geschätzter Lieferstatus</div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
