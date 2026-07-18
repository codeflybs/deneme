'use client';

import { useState, useEffect, useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import Link from 'next/link';
import {
  DollarSign, ShoppingCart, Users, Package, TrendingUp, TrendingDown,
  ArrowUpRight, ArrowRight, Clock, CheckCircle2, Truck, AlertCircle,
  Eye, BarChart3, Activity, Zap
} from 'lucide-react';
import { useAuthStore } from '@/lib/stores/auth';
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';

// Animated counter
function Counter({ target, prefix = '', suffix = '' }) {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true });
  useEffect(() => {
    if (!isInView) return;
    let start = 0;
    const end = typeof target === 'number' ? target : parseInt(target) || 0;
    const inc = end / 60;
    const timer = setInterval(() => {
      start += inc;
      if (start >= end) { setCount(end); clearInterval(timer); }
      else setCount(Math.floor(start));
    }, 16);
    return () => clearInterval(timer);
  }, [isInView, target]);
  return <span ref={ref}>{prefix}{count.toLocaleString('de-CH')}{suffix}</span>;
}

const STATUS_MAP = {
  pending: { label: 'Ausstehend', color: 'text-amber-400 bg-amber-500/10', icon: Clock },
  processing: { label: 'In Bearbeitung', color: 'text-blue-400 bg-blue-500/10', icon: Activity },
  shipped: { label: 'Versendet', color: 'text-cyan-400 bg-cyan-500/10', icon: Truck },
  delivered: { label: 'Geliefert', color: 'text-emerald-400 bg-emerald-500/10', icon: CheckCircle2 },
};

// Sample chart data
const revenueData = [
  { name: 'Jan', revenue: 12400, orders: 18 }, { name: 'Feb', revenue: 19800, orders: 28 },
  { name: 'Mär', revenue: 15600, orders: 22 }, { name: 'Apr', revenue: 24300, orders: 35 },
  { name: 'Mai', revenue: 31200, orders: 42 }, { name: 'Jun', revenue: 28700, orders: 38 },
  { name: 'Jul', revenue: 35400, orders: 48 },
];

const categoryData = [
  { name: 'E-Scooter', value: 42, color: '#22c55e' },
  { name: 'E-Motorräder', value: 28, color: '#06b6d4' },
  { name: 'E-Mopeds', value: 18, color: '#f59e0b' },
  { name: 'Lieferfahrzeuge', value: 12, color: '#8b5cf6' },
];

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-[#1a1a1e] border border-white/10 rounded-lg px-3 py-2 text-xs shadow-xl">
      <p className="text-white/40 mb-1">{label}</p>
      {payload.map((p, i) => (
        <p key={i} className="font-medium" style={{ color: p.color }}>
          {p.name}: {p.name === 'revenue' ? `CHF ${p.value.toLocaleString('de-CH')}` : p.value}
        </p>
      ))}
    </div>
  );
};

export default function AdminDashboard() {
  const { token } = useAuthStore();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token) return;
    const fetchData = async () => {
      try {
        const res = await fetch('/api/admin/dashboard', { headers: { Authorization: `Bearer ${token}` } });
        if (res.ok) setData(await res.json());
      } catch {}
      setLoading(false);
    };
    fetchData();
  }, [token]);

  const stats = [
    { label: 'Umsatz (Monat)', value: data?.totalRevenue || 0, prefix: 'CHF ', icon: DollarSign, color: 'text-emerald-400', bgColor: 'bg-emerald-500/10', change: '+12.5%', up: true },
    { label: 'Bestellungen', value: data?.totalOrders || 0, icon: ShoppingCart, color: 'text-cyan-400', bgColor: 'bg-cyan-500/10', change: '+8.2%', up: true },
    { label: 'Kunden', value: data?.totalCustomers || 0, icon: Users, color: 'text-violet-400', bgColor: 'bg-violet-500/10', change: '+5.1%', up: true },
    { label: 'Produkte', value: data?.totalProducts || 0, icon: Package, color: 'text-amber-400', bgColor: 'bg-amber-500/10', change: '0%', up: true },
    { label: 'Konversionsrate', value: 3.2, suffix: '%', icon: TrendingUp, color: 'text-rose-400', bgColor: 'bg-rose-500/10', change: '+0.8%', up: true },
    { label: 'Ø Bestellwert', value: data?.totalRevenue && data?.totalOrders ? Math.round(data.totalRevenue / data.totalOrders) : 0, prefix: 'CHF ', icon: BarChart3, color: 'text-sky-400', bgColor: 'bg-sky-500/10', change: '+3.4%', up: true },
  ];

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-32 bg-white/[0.03] border border-white/[0.06] rounded-xl animate-pulse" />
          ))}
        </div>
        <div className="grid lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2 h-80 bg-white/[0.03] border border-white/[0.06] rounded-xl animate-pulse" />
          <div className="h-80 bg-white/[0.03] border border-white/[0.06] rounded-xl animate-pulse" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Dashboard</h1>
          <p className="text-sm text-white/40 mt-0.5">Willkommen zurück, hier ist Ihre Übersicht</p>
        </div>
        <div className="flex gap-2">
          <select className="h-9 px-3 bg-white/[0.04] border border-white/[0.06] rounded-lg text-xs text-white/60 focus:outline-none">
            <option>Letzte 30 Tage</option>
            <option>Letzte 7 Tage</option>
            <option>Dieses Jahr</option>
          </select>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {stats.map((stat, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="p-4 bg-white/[0.02] border border-white/[0.06] rounded-xl hover:bg-white/[0.04] transition-colors group"
          >
            <div className="flex items-center justify-between mb-3">
              <div className={`w-9 h-9 rounded-lg ${stat.bgColor} flex items-center justify-center`}>
                <stat.icon className={`w-[18px] h-[18px] ${stat.color}`} />
              </div>
              <span className={`flex items-center gap-0.5 text-[11px] font-medium ${stat.up ? 'text-emerald-400' : 'text-rose-400'}`}>
                {stat.up ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                {stat.change}
              </span>
            </div>
            <p className="text-xl font-bold tracking-tight">
              <Counter target={stat.value} prefix={stat.prefix || ''} suffix={stat.suffix || ''} />
            </p>
            <p className="text-[11px] text-white/30 mt-1">{stat.label}</p>
          </motion.div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid lg:grid-cols-3 gap-4">
        {/* Revenue Chart */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
          className="lg:col-span-2 p-5 bg-white/[0.02] border border-white/[0.06] rounded-xl">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="font-semibold text-sm">Umsatzentwicklung</h3>
              <p className="text-xs text-white/30 mt-0.5">Umsatz und Bestellungen der letzten 7 Monate</p>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={revenueData}>
              <defs>
                <linearGradient id="gRev" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#22c55e" stopOpacity={0.2} />
                  <stop offset="100%" stopColor="#22c55e" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: 'rgba(255,255,255,0.3)' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: 'rgba(255,255,255,0.3)' }} axisLine={false} tickLine={false} tickFormatter={(v) => `${(v/1000).toFixed(0)}k`} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="revenue" stroke="#22c55e" strokeWidth={2} fill="url(#gRev)" name="revenue" />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Category Pie */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
          className="p-5 bg-white/[0.02] border border-white/[0.06] rounded-xl">
          <h3 className="font-semibold text-sm mb-1">Verkäufe nach Kategorie</h3>
          <p className="text-xs text-white/30 mb-4">Anteil pro Produktkategorie</p>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={categoryData} cx="50%" cy="50%" innerRadius={55} outerRadius={80} paddingAngle={4} dataKey="value">
                {categoryData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
            </PieChart>
          </ResponsiveContainer>
          <div className="space-y-2 mt-2">
            {categoryData.map((c, i) => (
              <div key={i} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: c.color }} />
                  <span className="text-white/50">{c.name}</span>
                </div>
                <span className="font-medium">{c.value}%</span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Orders + Activity */}
      <div className="grid lg:grid-cols-5 gap-4">
        {/* Recent Orders */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}
          className="lg:col-span-3 bg-white/[0.02] border border-white/[0.06] rounded-xl overflow-hidden">
          <div className="flex items-center justify-between p-5 pb-0">
            <h3 className="font-semibold text-sm">Letzte Bestellungen</h3>
            <Link href="/admin/orders" className="text-xs text-emerald-400 hover:underline flex items-center gap-1">Alle anzeigen <ArrowRight className="w-3 h-3" /></Link>
          </div>
          <div className="mt-4">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/[0.06]">
                  <th className="text-left text-[11px] font-medium text-white/30 uppercase tracking-wider px-5 py-2.5">Bestellung</th>
                  <th className="text-left text-[11px] font-medium text-white/30 uppercase tracking-wider px-5 py-2.5">Kunde</th>
                  <th className="text-left text-[11px] font-medium text-white/30 uppercase tracking-wider px-5 py-2.5">Status</th>
                  <th className="text-right text-[11px] font-medium text-white/30 uppercase tracking-wider px-5 py-2.5">Betrag</th>
                </tr>
              </thead>
              <tbody>
                {(data?.recentOrders || []).slice(0, 5).map((order, i) => {
                  const st = STATUS_MAP[order.status] || STATUS_MAP.pending;
                  const StIcon = st.icon;
                  return (
                    <tr key={i} className="border-b border-white/[0.03] hover:bg-white/[0.02] transition-colors">
                      <td className="px-5 py-3"><span className="text-xs font-mono font-medium">{order.orderNumber}</span></td>
                      <td className="px-5 py-3"><span className="text-xs text-white/50">{order.shipping?.firstName} {order.shipping?.lastName}</span></td>
                      <td className="px-5 py-3">
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-medium ${st.color}`}>
                          <StIcon className="w-3 h-3" />{st.label}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-right"><span className="text-xs font-semibold">CHF {order.total?.toLocaleString('de-CH')}</span></td>
                    </tr>
                  );
                })}
                {(!data?.recentOrders || data.recentOrders.length === 0) && (
                  <tr><td colSpan={4} className="text-center py-8 text-sm text-white/20">Noch keine Bestellungen</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </motion.div>

        {/* Quick Stats */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
          className="lg:col-span-2 space-y-4">
          {/* Pending Orders */}
          <div className="p-5 bg-white/[0.02] border border-white/[0.06] rounded-xl">
            <h3 className="font-semibold text-sm mb-4">Warteschlange</h3>
            <div className="space-y-3">
              {[
                { label: 'Ausstehende Bestellungen', value: data?.pendingOrders || 0, color: 'text-amber-400', icon: Clock },
                { label: 'Newsletter Abonnenten', value: data?.totalNewsletter || 0, color: 'text-emerald-400', icon: Zap },
                { label: 'Kontaktanfragen', value: data?.totalContacts || 0, color: 'text-cyan-400', icon: Eye },
              ].map((item, i) => (
                <div key={i} className="flex items-center justify-between py-2 border-b border-white/[0.04] last:border-0">
                  <div className="flex items-center gap-2.5">
                    <item.icon className={`w-4 h-4 ${item.color}`} />
                    <span className="text-xs text-white/50">{item.label}</span>
                  </div>
                  <span className="text-sm font-bold">{item.value}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Orders Bar Chart */}
          <div className="p-5 bg-white/[0.02] border border-white/[0.06] rounded-xl">
            <h3 className="font-semibold text-sm mb-3">Bestellungen (Woche)</h3>
            <ResponsiveContainer width="100%" height={140}>
              <BarChart data={revenueData.slice(-7)}>
                <Bar dataKey="orders" fill="#22c55e" radius={[4, 4, 0, 0]} />
                <XAxis dataKey="name" tick={{ fontSize: 10, fill: 'rgba(255,255,255,0.25)' }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
