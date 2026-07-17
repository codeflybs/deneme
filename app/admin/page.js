'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  LayoutDashboard, Package, ShoppingCart, Users, Tag, BarChart3,
  ArrowLeft, Plus, Pencil, Trash2, Eye, CheckCircle2, Clock,
  Truck as TruckIcon, AlertCircle, ChevronDown, X, Save, Mail, DollarSign
} from 'lucide-react';
import Header from '@/components/Header';
import CartDrawer from '@/components/CartDrawer';
import { useAuthStore } from '@/lib/stores/auth';

const STATUS_OPTIONS = [
  { value: 'pending', label: 'In Bearbeitung', color: 'text-amber-400 bg-amber-500/10' },
  { value: 'processing', label: 'Wird verarbeitet', color: 'text-blue-400 bg-blue-500/10' },
  { value: 'shipped', label: 'Versendet', color: 'text-cyan-400 bg-cyan-500/10' },
  { value: 'delivered', label: 'Geliefert', color: 'text-emerald-400 bg-emerald-500/10' },
  { value: 'cancelled', label: 'Storniert', color: 'text-rose-400 bg-rose-500/10' },
];

export default function AdminPage() {
  const { user, token } = useAuthStore();
  const router = useRouter();
  const [tab, setTab] = useState('dashboard');
  const [dashboard, setDashboard] = useState(null);
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editProduct, setEditProduct] = useState(null);
  const [hydrated, setHydrated] = useState(false);

  const authHeaders = { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' };

  useEffect(() => { setHydrated(true); }, []);

  useEffect(() => {
    if (!hydrated) return;
    if (!token || !user || user.role !== 'admin') { router.push('/login'); return; }
    fetchAll();
  }, [hydrated, token, user, router]);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [dashRes, ordRes, prodRes, custRes] = await Promise.all([
        fetch('/api/admin/dashboard', { headers: authHeaders }),
        fetch('/api/admin/orders', { headers: authHeaders }),
        fetch('/api/products'),
        fetch('/api/admin/customers', { headers: authHeaders }),
      ]);
      if (dashRes.ok) setDashboard(await dashRes.json());
      if (ordRes.ok) setOrders(await ordRes.json());
      if (prodRes.ok) setProducts(await prodRes.json());
      if (custRes.ok) setCustomers(await custRes.json());
    } catch {}
    setLoading(false);
  };

  const updateOrderStatus = async (orderId, status) => {
    await fetch(`/api/admin/orders/${orderId}`, {
      method: 'PUT', headers: authHeaders, body: JSON.stringify({ status }),
    });
    setOrders(orders.map(o => o.id === orderId ? { ...o, status } : o));
  };

  const deleteProduct = async (productId) => {
    if (!confirm('Produkt wirklich löschen?')) return;
    await fetch(`/api/admin/products/${productId}`, { method: 'DELETE', headers: authHeaders });
    setProducts(products.filter(p => p.id !== productId));
  };

  const saveProduct = async () => {
    if (!editProduct) return;
    if (editProduct.isNew) {
      const res = await fetch('/api/admin/products', {
        method: 'POST', headers: authHeaders, body: JSON.stringify(editProduct),
      });
      if (res.ok) { const data = await res.json(); setProducts([...products, data.product]); }
    } else {
      await fetch(`/api/admin/products/${editProduct.id}`, {
        method: 'PUT', headers: authHeaders, body: JSON.stringify(editProduct),
      });
      setProducts(products.map(p => p.id === editProduct.id ? editProduct : p));
    }
    setEditProduct(null);
  };

  if (!user || user.role !== 'admin') return null;

  const tabs = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'orders', label: 'Bestellungen', icon: ShoppingCart, count: orders.filter(o => o.status === 'pending').length },
    { id: 'products', label: 'Produkte', icon: Package, count: products.length },
    { id: 'customers', label: 'Kunden', icon: Users, count: customers.length },
  ];

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white">
      <Header /><CartDrawer />
      <div className="pt-28 pb-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4 mb-8">
            <Link href="/account" className="w-10 h-10 rounded-xl bg-white/[0.05] flex items-center justify-center hover:bg-white/10 transition-colors">
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <div>
              <h1 className="text-3xl font-bold">Admin <span className="bg-clip-text text-transparent bg-gradient-to-r from-emerald-400 to-cyan-400">Panel</span></h1>
              <p className="text-sm text-white/40">VOLTRIDE Verwaltung</p>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex gap-2 mb-8 overflow-x-auto pb-2">
            {tabs.map((t) => (
              <button key={t.id} onClick={() => setTab(t.id)}
                className={`flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-medium whitespace-nowrap transition-all ${
                  tab === t.id ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30' : 'bg-white/[0.03] text-white/50 border border-white/[0.06] hover:text-white'
                }`}>
                <t.icon className="w-4 h-4" />{t.label}
                {t.count > 0 && <span className="w-5 h-5 bg-emerald-500 rounded-full text-[10px] text-black font-bold flex items-center justify-center">{t.count}</span>}
              </button>
            ))}
          </div>

          {/* Dashboard */}
          {tab === 'dashboard' && dashboard && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { label: 'Umsatz', value: `CHF ${dashboard.totalRevenue?.toLocaleString('de-CH')}`, icon: DollarSign, color: 'text-emerald-400' },
                  { label: 'Bestellungen', value: dashboard.totalOrders, icon: ShoppingCart, color: 'text-cyan-400' },
                  { label: 'Kunden', value: dashboard.totalCustomers, icon: Users, color: 'text-amber-400' },
                  { label: 'Produkte', value: dashboard.totalProducts, icon: Package, color: 'text-purple-400' },
                ].map((s, i) => (
                  <div key={i} className="p-6 bg-white/[0.03] border border-white/[0.06] rounded-2xl">
                    <s.icon className={`w-8 h-8 ${s.color} mb-3`} />
                    <p className="text-3xl font-bold">{s.value}</p>
                    <p className="text-sm text-white/30 mt-1">{s.label}</p>
                  </div>
                ))}
              </div>
              <div className="grid lg:grid-cols-2 gap-4">
                <div className="p-6 bg-white/[0.03] border border-white/[0.06] rounded-2xl">
                  <h3 className="font-bold mb-4">Pendente Bestellungen: {dashboard.pendingOrders}</h3>
                  <p className="text-sm text-white/40">Newsletter: {dashboard.totalNewsletter} Abonnenten</p>
                  <p className="text-sm text-white/40">Kontaktanfragen: {dashboard.totalContacts}</p>
                </div>
                <div className="p-6 bg-white/[0.03] border border-white/[0.06] rounded-2xl">
                  <h3 className="font-bold mb-4">Letzte Bestellungen</h3>
                  {dashboard.recentOrders?.slice(0, 5).map((o, i) => (
                    <div key={i} className="flex items-center justify-between py-2 border-b border-white/5 last:border-0">
                      <span className="text-sm">{o.orderNumber}</span>
                      <span className="text-sm font-semibold">CHF {o.total?.toLocaleString('de-CH')}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Orders */}
          {tab === 'orders' && (
            <div className="space-y-3">
              {orders.length === 0 ? (
                <p className="text-white/40 text-center py-10">Keine Bestellungen</p>
              ) : orders.map((order) => {
                const st = STATUS_OPTIONS.find(s => s.value === order.status) || STATUS_OPTIONS[0];
                return (
                  <div key={order.id} className="p-5 bg-white/[0.03] border border-white/[0.06] rounded-2xl">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <p className="font-bold">{order.orderNumber}</p>
                        <p className="text-xs text-white/30">{order.shipping?.firstName} {order.shipping?.lastName} · {order.guestEmail}</p>
                        <p className="text-xs text-white/20">{new Date(order.createdAt).toLocaleString('de-CH')}</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <p className="text-lg font-bold">CHF {order.total?.toLocaleString('de-CH')}</p>
                        <select value={order.status} onChange={(e) => updateOrderStatus(order.id, e.target.value)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-medium border-0 ${st.color} focus:outline-none cursor-pointer`}>
                          {STATUS_OPTIONS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
                        </select>
                      </div>
                    </div>
                    <div className="flex gap-2 mt-3">
                      {order.items?.slice(0, 4).map((item, j) => (
                        <img key={j} src={item.image + '?w=40&h=40&fit=crop'} alt="" className="w-8 h-8 rounded object-cover" />
                      ))}
                      <span className="text-xs text-white/30 self-center ml-1">{order.items?.length} Artikel</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Products */}
          {tab === 'products' && (
            <div>
              <div className="flex justify-between mb-4">
                <p className="text-white/40">{products.length} Produkte</p>
                <button onClick={() => setEditProduct({ isNew: true, name: '', slug: '', category: 'e-scooter', price: 0, description: '', shortDescription: '', image: '', specs: {}, colors: [], features: [], inStock: true, monthlyPayment: 0 })}
                  className="flex items-center gap-2 px-4 py-2 bg-emerald-500 text-black rounded-xl text-sm font-semibold hover:bg-emerald-400 transition-colors">
                  <Plus className="w-4 h-4" /> Neues Produkt
                </button>
              </div>
              <div className="space-y-3">
                {products.map((p) => (
                  <div key={p.id} className="flex items-center gap-4 p-4 bg-white/[0.03] border border-white/[0.06] rounded-xl">
                    <img src={p.image + '?w=64&h=64&fit=crop'} alt="" className="w-14 h-14 rounded-lg object-cover" />
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold truncate">{p.name}</p>
                      <p className="text-xs text-white/30">{p.category} · CHF {p.price?.toLocaleString('de-CH')}</p>
                    </div>
                    <div className="flex gap-2">
                      <button onClick={() => setEditProduct({ ...p })} className="w-8 h-8 rounded-lg bg-white/[0.05] flex items-center justify-center hover:bg-white/10 text-white/40 hover:text-white"><Pencil className="w-3.5 h-3.5" /></button>
                      <button onClick={() => deleteProduct(p.id)} className="w-8 h-8 rounded-lg bg-white/[0.05] flex items-center justify-center hover:bg-rose-500/20 text-white/40 hover:text-rose-400"><Trash2 className="w-3.5 h-3.5" /></button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Product Edit Modal */}
          {editProduct && (
            <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[60] flex items-center justify-center p-4">
              <div className="w-full max-w-lg bg-[#141414] border border-white/10 rounded-2xl p-6 max-h-[80vh] overflow-y-auto">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-bold">{editProduct.isNew ? 'Neues Produkt' : 'Produkt bearbeiten'}</h3>
                  <button onClick={() => setEditProduct(null)} className="w-8 h-8 rounded-full bg-white/[0.05] flex items-center justify-center"><X className="w-4 h-4" /></button>
                </div>
                <div className="space-y-4">
                  <div><label className="text-xs text-white/40 block mb-1">Name</label>
                    <input value={editProduct.name} onChange={(e) => setEditProduct({...editProduct, name: e.target.value})} className="w-full px-4 py-2.5 bg-white/[0.04] border border-white/10 rounded-xl text-sm focus:outline-none focus:border-emerald-500/50" /></div>
                  <div><label className="text-xs text-white/40 block mb-1">Slug</label>
                    <input value={editProduct.slug} onChange={(e) => setEditProduct({...editProduct, slug: e.target.value})} className="w-full px-4 py-2.5 bg-white/[0.04] border border-white/10 rounded-xl text-sm focus:outline-none focus:border-emerald-500/50" /></div>
                  <div className="grid grid-cols-2 gap-4">
                    <div><label className="text-xs text-white/40 block mb-1">Preis (CHF)</label>
                      <input type="number" value={editProduct.price} onChange={(e) => setEditProduct({...editProduct, price: Number(e.target.value)})} className="w-full px-4 py-2.5 bg-white/[0.04] border border-white/10 rounded-xl text-sm focus:outline-none focus:border-emerald-500/50" /></div>
                    <div><label className="text-xs text-white/40 block mb-1">Kategorie</label>
                      <select value={editProduct.category} onChange={(e) => setEditProduct({...editProduct, category: e.target.value})} className="w-full px-4 py-2.5 bg-white/[0.04] border border-white/10 rounded-xl text-sm focus:outline-none">
                        <option value="e-scooter">E-Scooter</option><option value="e-motorraeder">E-Motorräder</option>
                        <option value="e-mopeds">E-Mopeds</option><option value="lieferfahrzeuge">Lieferfahrzeuge</option>
                        <option value="zubehoer">Zubehör</option><option value="ersatzteile">Ersatzteile</option>
                      </select></div>
                  </div>
                  <div><label className="text-xs text-white/40 block mb-1">Bild-URL</label>
                    <input value={editProduct.image} onChange={(e) => setEditProduct({...editProduct, image: e.target.value})} className="w-full px-4 py-2.5 bg-white/[0.04] border border-white/10 rounded-xl text-sm focus:outline-none focus:border-emerald-500/50" /></div>
                  <div><label className="text-xs text-white/40 block mb-1">Kurzbeschreibung</label>
                    <input value={editProduct.shortDescription} onChange={(e) => setEditProduct({...editProduct, shortDescription: e.target.value})} className="w-full px-4 py-2.5 bg-white/[0.04] border border-white/10 rounded-xl text-sm focus:outline-none focus:border-emerald-500/50" /></div>
                  <div><label className="text-xs text-white/40 block mb-1">Beschreibung</label>
                    <textarea value={editProduct.description} onChange={(e) => setEditProduct({...editProduct, description: e.target.value})} rows={3} className="w-full px-4 py-2.5 bg-white/[0.04] border border-white/10 rounded-xl text-sm focus:outline-none focus:border-emerald-500/50 resize-none" /></div>
                  <button onClick={saveProduct} className="w-full py-3 bg-emerald-500 text-black font-semibold rounded-xl hover:bg-emerald-400 transition-colors flex items-center justify-center gap-2">
                    <Save className="w-4 h-4" /> Speichern
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Customers */}
          {tab === 'customers' && (
            <div className="space-y-3">
              {customers.length === 0 ? (
                <p className="text-white/40 text-center py-10">Keine Kunden</p>
              ) : customers.map((c) => (
                <div key={c.id} className="flex items-center gap-4 p-4 bg-white/[0.03] border border-white/[0.06] rounded-xl">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-500 to-cyan-500 flex items-center justify-center text-black font-bold text-sm">
                    {c.firstName?.charAt(0)}
                  </div>
                  <div className="flex-1">
                    <p className="font-medium">{c.firstName} {c.lastName}</p>
                    <p className="text-xs text-white/30 flex items-center gap-1"><Mail className="w-3 h-3" />{c.email}</p>
                  </div>
                  <div className="text-right">
                    <span className={`text-xs px-2 py-1 rounded-lg ${c.role === 'admin' ? 'bg-amber-500/10 text-amber-400' : 'bg-white/[0.04] text-white/40'}`}>{c.role}</span>
                    <p className="text-xs text-white/20 mt-1">{new Date(c.createdAt).toLocaleDateString('de-CH')}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
