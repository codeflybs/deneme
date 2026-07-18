'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search, Filter, Download, MoreHorizontal, Eye, Clock, CheckCircle2,
  Truck, AlertCircle, Activity, ChevronDown, ChevronLeft, ChevronRight,
  ArrowUpDown, X, Package, MapPin, CreditCard, FileText
} from 'lucide-react';
import { useAuthStore } from '@/lib/stores/auth';

const STATUS_OPTIONS = [
  { value: 'pending', label: 'Ausstehend', color: 'text-amber-400 bg-amber-500/10', icon: Clock },
  { value: 'processing', label: 'In Bearbeitung', color: 'text-blue-400 bg-blue-500/10', icon: Activity },
  { value: 'shipped', label: 'Versendet', color: 'text-cyan-400 bg-cyan-500/10', icon: Truck },
  { value: 'delivered', label: 'Geliefert', color: 'text-emerald-400 bg-emerald-500/10', icon: CheckCircle2 },
  { value: 'cancelled', label: 'Storniert', color: 'text-rose-400 bg-rose-500/10', icon: AlertCircle },
];

export default function AdminOrdersPage() {
  const { token } = useAuthStore();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [page, setPage] = useState(1);
  const perPage = 10;

  useEffect(() => {
    if (!token) return;
    fetch('/api/admin/orders', { headers: { Authorization: `Bearer ${token}` } })
      .then(r => r.json()).then(setOrders).catch(() => {}).finally(() => setLoading(false));
  }, [token]);

  const updateStatus = async (orderId, status) => {
    await fetch(`/api/admin/orders/${orderId}`, {
      method: 'PUT',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    setOrders(orders.map(o => o.id === orderId ? { ...o, status } : o));
    if (selectedOrder?.id === orderId) setSelectedOrder({ ...selectedOrder, status });
  };

  const filtered = orders.filter(o => {
    if (statusFilter !== 'all' && o.status !== statusFilter) return false;
    if (search) {
      const q = search.toLowerCase();
      return o.orderNumber?.toLowerCase().includes(q) || o.guestEmail?.toLowerCase().includes(q) || o.shipping?.firstName?.toLowerCase().includes(q);
    }
    return true;
  });

  const totalPages = Math.ceil(filtered.length / perPage);
  const paged = filtered.slice((page - 1) * perPage, page * perPage);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Bestellungen</h1>
          <p className="text-sm text-white/40 mt-0.5">{orders.length} Bestellungen insgesamt</p>
        </div>
        <button className="flex items-center gap-2 h-9 px-4 bg-white/[0.04] border border-white/[0.06] rounded-lg text-xs hover:bg-white/[0.08] transition-colors">
          <Download className="w-3.5 h-3.5" /> Export
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px] max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/25" />
          <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Bestellnummer, Kunde..." className="w-full h-9 pl-9 pr-3 bg-white/[0.04] border border-white/[0.06] rounded-lg text-xs text-white placeholder-white/25 focus:outline-none focus:border-emerald-500/40" />
        </div>
        <div className="flex gap-1.5 bg-white/[0.03] border border-white/[0.06] rounded-lg p-1">
          <button onClick={() => { setStatusFilter('all'); setPage(1); }} className={`px-3 py-1.5 rounded-md text-[11px] font-medium transition-colors ${statusFilter === 'all' ? 'bg-white/[0.08] text-white' : 'text-white/40 hover:text-white/60'}`}>Alle</button>
          {STATUS_OPTIONS.map(s => (
            <button key={s.value} onClick={() => { setStatusFilter(s.value); setPage(1); }} className={`px-3 py-1.5 rounded-md text-[11px] font-medium transition-colors ${statusFilter === s.value ? 'bg-white/[0.08] text-white' : 'text-white/40 hover:text-white/60'}`}>{s.label}</button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="bg-white/[0.02] border border-white/[0.06] rounded-xl overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-white/20">Laden...</div>
        ) : paged.length === 0 ? (
          <div className="p-12 text-center"><Package className="w-10 h-10 text-white/10 mx-auto mb-3" /><p className="text-sm text-white/30">Keine Bestellungen gefunden</p></div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-white/[0.06]">
                    <th className="text-left text-[11px] font-medium text-white/30 uppercase tracking-wider px-5 py-3">Bestellung</th>
                    <th className="text-left text-[11px] font-medium text-white/30 uppercase tracking-wider px-5 py-3">Datum</th>
                    <th className="text-left text-[11px] font-medium text-white/30 uppercase tracking-wider px-5 py-3">Kunde</th>
                    <th className="text-left text-[11px] font-medium text-white/30 uppercase tracking-wider px-5 py-3">Zahlung</th>
                    <th className="text-left text-[11px] font-medium text-white/30 uppercase tracking-wider px-5 py-3">Status</th>
                    <th className="text-right text-[11px] font-medium text-white/30 uppercase tracking-wider px-5 py-3">Betrag</th>
                    <th className="text-right text-[11px] font-medium text-white/30 uppercase tracking-wider px-5 py-3">Aktionen</th>
                  </tr>
                </thead>
                <tbody>
                  {paged.map((order) => {
                    const st = STATUS_OPTIONS.find(s => s.value === order.status) || STATUS_OPTIONS[0];
                    const StIcon = st.icon;
                    return (
                      <tr key={order.id} className="border-b border-white/[0.03] hover:bg-white/[0.02] transition-colors">
                        <td className="px-5 py-3.5"><span className="text-xs font-mono font-semibold">{order.orderNumber}</span></td>
                        <td className="px-5 py-3.5"><span className="text-xs text-white/40">{new Date(order.createdAt).toLocaleDateString('de-CH')}</span></td>
                        <td className="px-5 py-3.5">
                          <p className="text-xs font-medium">{order.shipping?.firstName} {order.shipping?.lastName}</p>
                          <p className="text-[11px] text-white/25">{order.guestEmail}</p>
                        </td>
                        <td className="px-5 py-3.5"><span className="text-xs text-white/40 capitalize">{order.paymentMethod}</span></td>
                        <td className="px-5 py-3.5">
                          <select value={order.status} onChange={(e) => updateStatus(order.id, e.target.value)}
                            className={`px-2.5 py-1 rounded-md text-[11px] font-medium border-0 ${st.color} focus:outline-none cursor-pointer appearance-none`}>
                            {STATUS_OPTIONS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
                          </select>
                        </td>
                        <td className="px-5 py-3.5 text-right"><span className="text-xs font-bold">CHF {order.total?.toLocaleString('de-CH')}</span></td>
                        <td className="px-5 py-3.5 text-right">
                          <button onClick={() => setSelectedOrder(order)} className="w-7 h-7 rounded-md bg-white/[0.04] inline-flex items-center justify-center hover:bg-white/[0.08] transition-colors">
                            <Eye className="w-3.5 h-3.5 text-white/40" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            {totalPages > 1 && (
              <div className="flex items-center justify-between px-5 py-3 border-t border-white/[0.06]">
                <p className="text-xs text-white/25">{filtered.length} Ergebnisse</p>
                <div className="flex items-center gap-1">
                  <button disabled={page <= 1} onClick={() => setPage(p => p - 1)} className="w-8 h-8 rounded-md bg-white/[0.04] flex items-center justify-center disabled:opacity-30 hover:bg-white/[0.08] transition-colors"><ChevronLeft className="w-4 h-4" /></button>
                  <span className="text-xs text-white/40 px-2">{page} / {totalPages}</span>
                  <button disabled={page >= totalPages} onClick={() => setPage(p => p + 1)} className="w-8 h-8 rounded-md bg-white/[0.04] flex items-center justify-center disabled:opacity-30 hover:bg-white/[0.08] transition-colors"><ChevronRight className="w-4 h-4" /></button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Order Detail Modal */}
      <AnimatePresence>
        {selectedOrder && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setSelectedOrder(null)} className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[60]" />
            <motion.div initial={{ opacity: 0, x: 300 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 300 }} transition={{ type: 'spring', damping: 25 }}
              className="fixed right-0 top-0 bottom-0 w-full max-w-lg bg-[#0c0c0e] border-l border-white/[0.06] z-[61] overflow-y-auto">
              <div className="sticky top-0 bg-[#0c0c0e] border-b border-white/[0.06] px-6 py-4 flex items-center justify-between">
                <div>
                  <h2 className="font-bold">{selectedOrder.orderNumber}</h2>
                  <p className="text-xs text-white/30">{new Date(selectedOrder.createdAt).toLocaleString('de-CH')}</p>
                </div>
                <button onClick={() => setSelectedOrder(null)} className="w-8 h-8 rounded-lg bg-white/[0.04] flex items-center justify-center hover:bg-white/[0.08]"><X className="w-4 h-4" /></button>
              </div>
              <div className="p-6 space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 bg-white/[0.03] rounded-xl">
                    <p className="text-[10px] uppercase tracking-wider text-white/25 mb-1">Status</p>
                    <select value={selectedOrder.status} onChange={(e) => updateStatus(selectedOrder.id, e.target.value)}
                      className={`px-2.5 py-1 rounded-md text-xs font-medium border-0 ${(STATUS_OPTIONS.find(s => s.value === selectedOrder.status) || STATUS_OPTIONS[0]).color} focus:outline-none cursor-pointer`}>
                      {STATUS_OPTIONS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
                    </select>
                  </div>
                  <div className="p-4 bg-white/[0.03] rounded-xl">
                    <p className="text-[10px] uppercase tracking-wider text-white/25 mb-1">Gesamt</p>
                    <p className="text-lg font-bold">CHF {selectedOrder.total?.toLocaleString('de-CH')}</p>
                  </div>
                </div>
                <div className="p-4 bg-white/[0.03] rounded-xl">
                  <p className="text-xs font-medium flex items-center gap-2 mb-3"><MapPin className="w-4 h-4 text-emerald-400" /> Lieferadresse</p>
                  <p className="text-sm">{selectedOrder.shipping?.firstName} {selectedOrder.shipping?.lastName}</p>
                  <p className="text-xs text-white/40">{selectedOrder.shipping?.street}</p>
                  <p className="text-xs text-white/40">{selectedOrder.shipping?.zip} {selectedOrder.shipping?.city}</p>
                  <p className="text-xs text-white/40">{selectedOrder.guestEmail}</p>
                </div>
                <div className="p-4 bg-white/[0.03] rounded-xl">
                  <p className="text-xs font-medium flex items-center gap-2 mb-3"><CreditCard className="w-4 h-4 text-cyan-400" /> Zahlung</p>
                  <p className="text-sm capitalize">{selectedOrder.paymentMethod}</p>
                </div>
                <div className="p-4 bg-white/[0.03] rounded-xl">
                  <p className="text-xs font-medium flex items-center gap-2 mb-3"><Package className="w-4 h-4 text-amber-400" /> Artikel ({selectedOrder.items?.length})</p>
                  <div className="space-y-3">
                    {selectedOrder.items?.map((item, i) => (
                      <div key={i} className="flex items-center gap-3">
                        <img src={item.image + '?w=60&h=60&fit=crop'} alt="" className="w-10 h-10 rounded-md object-cover bg-white/[0.04]" />
                        <div className="flex-1"><p className="text-xs font-medium">{item.name}</p><p className="text-[11px] text-white/30">{item.color} × {item.quantity}</p></div>
                        <p className="text-xs font-semibold">CHF {(item.price * item.quantity).toLocaleString('de-CH')}</p>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="p-4 bg-white/[0.03] rounded-xl space-y-2 text-xs">
                  <div className="flex justify-between text-white/40"><span>Zwischensumme</span><span>CHF {selectedOrder.subtotal?.toLocaleString('de-CH')}</span></div>
                  {selectedOrder.discount > 0 && <div className="flex justify-between text-emerald-400"><span>Rabatt</span><span>-CHF {selectedOrder.discount?.toLocaleString('de-CH')}</span></div>}
                  <div className="flex justify-between text-white/40"><span>Versand</span><span>{selectedOrder.shippingCost === 0 ? 'Gratis' : `CHF ${selectedOrder.shippingCost}`}</span></div>
                  <div className="flex justify-between text-white/40"><span>MwSt.</span><span>CHF {selectedOrder.tax?.toLocaleString('de-CH')}</span></div>
                  <div className="border-t border-white/[0.06] pt-2 flex justify-between font-bold text-sm"><span>Gesamt</span><span>CHF {selectedOrder.total?.toLocaleString('de-CH')}</span></div>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
