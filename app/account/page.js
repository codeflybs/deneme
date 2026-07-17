'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  User, Package, Heart, MapPin, LogOut, Settings, ShoppingBag,
  ChevronRight, Clock, CheckCircle2, Truck as TruckIcon, AlertCircle
} from 'lucide-react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import CartDrawer from '@/components/CartDrawer';
import { useAuthStore } from '@/lib/stores/auth';
import { useWishlistStore } from '@/lib/stores/wishlist';

const STATUS_MAP = {
  pending: { label: 'In Bearbeitung', color: 'text-amber-400', icon: Clock },
  processing: { label: 'Wird verarbeitet', color: 'text-blue-400', icon: AlertCircle },
  shipped: { label: 'Versendet', color: 'text-cyan-400', icon: TruckIcon },
  delivered: { label: 'Geliefert', color: 'text-emerald-400', icon: CheckCircle2 },
  cancelled: { label: 'Storniert', color: 'text-rose-400', icon: AlertCircle },
};

export default function AccountPage() {
  const { user, token, logout } = useAuthStore();
  const wishlistItems = useWishlistStore((s) => s.items);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [hydrated, setHydrated] = useState(false);
  const router = useRouter();

  useEffect(() => { setHydrated(true); }, []);

  useEffect(() => {
    if (!hydrated) return;
    if (!token) { router.push('/login'); return; }
    const fetchOrders = async () => {
      try {
        const res = await fetch('/api/orders', { headers: { Authorization: `Bearer ${token}` } });
        if (res.ok) setOrders(await res.json());
      } catch {}
      setLoading(false);
    };
    fetchOrders();
  }, [hydrated, token, router]);

  const handleLogout = () => { logout(); router.push('/'); };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white">
      <Header /><CartDrawer />
      <div className="pt-28 pb-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-10">
            <div>
              <h1 className="text-3xl font-bold">Hallo, {user.firstName}!</h1>
              <p className="text-white/40 mt-1">{user.email}</p>
            </div>
            <div className="flex gap-3">
              {user.role === 'admin' && (
                <Link href="/admin" className="px-5 py-2.5 bg-amber-500/10 border border-amber-500/30 text-amber-400 rounded-xl text-sm font-medium hover:bg-amber-500/20 transition-colors">
                  Admin Panel
                </Link>
              )}
              <button onClick={handleLogout} className="flex items-center gap-2 px-5 py-2.5 bg-white/[0.05] border border-white/10 rounded-xl text-sm text-white/60 hover:text-white hover:bg-white/10 transition-colors">
                <LogOut className="w-4 h-4" /> Abmelden
              </button>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
            {[
              { label: 'Bestellungen', value: orders.length, icon: Package, color: 'text-emerald-400' },
              { label: 'Wunschliste', value: wishlistItems.length, icon: Heart, color: 'text-rose-400' },
              { label: 'Ausgegeben', value: `CHF ${orders.reduce((s, o) => s + (o.total || 0), 0).toLocaleString('de-CH')}`, icon: ShoppingBag, color: 'text-cyan-400' },
              { label: 'Mitglied seit', value: new Date(user.createdAt).toLocaleDateString('de-CH', { month: 'short', year: 'numeric' }), icon: User, color: 'text-amber-400' },
            ].map((s, i) => (
              <div key={i} className="p-5 bg-white/[0.03] border border-white/[0.06] rounded-2xl">
                <s.icon className={`w-6 h-6 ${s.color} mb-3`} />
                <p className="text-2xl font-bold">{s.value}</p>
                <p className="text-xs text-white/30 mt-1">{s.label}</p>
              </div>
            ))}
          </div>

          {/* Orders */}
          <h2 className="text-xl font-bold mb-4">Meine Bestellungen</h2>
          {orders.length === 0 ? (
            <div className="p-10 bg-white/[0.03] border border-white/[0.06] rounded-2xl text-center">
              <Package className="w-12 h-12 text-white/10 mx-auto mb-3" />
              <p className="text-white/40">Noch keine Bestellungen</p>
              <Link href="/shop" className="text-emerald-400 text-sm hover:underline mt-2 inline-block">Jetzt einkaufen</Link>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => {
                const status = STATUS_MAP[order.status] || STATUS_MAP.pending;
                const StatusIcon = status.icon;
                return (
                  <div key={order.id} className="p-5 bg-white/[0.03] border border-white/[0.06] rounded-2xl">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <span className="text-sm font-bold">{order.orderNumber}</span>
                        <span className={`flex items-center gap-1 text-xs ${status.color}`}>
                          <StatusIcon className="w-3.5 h-3.5" /> {status.label}
                        </span>
                      </div>
                      <span className="text-sm text-white/30">{new Date(order.createdAt).toLocaleDateString('de-CH')}</span>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="flex -space-x-2">
                        {order.items?.slice(0, 3).map((item, j) => (
                          <img key={j} src={item.image + '?w=48&h=48&fit=crop'} alt="" className="w-10 h-10 rounded-lg object-cover border-2 border-[#0a0a0a]" />
                        ))}
                      </div>
                      <div className="flex-1">
                        <p className="text-sm text-white/50">{order.items?.length} Artikel</p>
                      </div>
                      <p className="text-lg font-bold">CHF {order.total?.toLocaleString('de-CH')}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
      <Footer />
    </div>
  );
}
