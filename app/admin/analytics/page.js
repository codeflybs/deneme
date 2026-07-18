'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { BarChart3, TrendingUp, Users, ShoppingCart, Eye, DollarSign } from 'lucide-react';
import { useAuthStore } from '@/lib/stores/auth';
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const trafficData = [
  { name: 'Mo', visitors: 420, pageViews: 1200 }, { name: 'Di', visitors: 380, pageViews: 980 },
  { name: 'Mi', visitors: 510, pageViews: 1450 }, { name: 'Do', visitors: 470, pageViews: 1280 },
  { name: 'Fr', visitors: 620, pageViews: 1780 }, { name: 'Sa', visitors: 340, pageViews: 920 },
  { name: 'So', visitors: 280, pageViews: 750 },
];

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-[#1a1a1e] border border-white/10 rounded-lg px-3 py-2 text-xs shadow-xl">
      <p className="text-white/40 mb-1">{label}</p>
      {payload.map((p, i) => <p key={i} style={{ color: p.color }} className="font-medium">{p.name}: {p.value.toLocaleString('de-CH')}</p>)}
    </div>
  );
};

export default function AnalyticsPage() {
  const { token } = useAuthStore();
  const [data, setData] = useState(null);

  useEffect(() => {
    if (!token) return;
    fetch('/api/admin/dashboard', { headers: { Authorization: `Bearer ${token}` } })
      .then(r => r.json()).then(setData).catch(() => {});
  }, [token]);

  return (
    <div className="space-y-6">
      <div><h1 className="text-2xl font-bold">Analytics</h1><p className="text-sm text-white/40 mt-0.5">Geschäftskennzahlen und Statistiken</p></div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Seitenaufrufe', value: '12,450', icon: Eye, color: 'text-cyan-400', bg: 'bg-cyan-500/10' },
          { label: 'Besucher', value: '3,021', icon: Users, color: 'text-violet-400', bg: 'bg-violet-500/10' },
          { label: 'Konversionsrate', value: '3.2%', icon: TrendingUp, color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
          { label: 'Bounce Rate', value: '42.1%', icon: BarChart3, color: 'text-amber-400', bg: 'bg-amber-500/10' },
        ].map((s, i) => (
          <div key={i} className="p-5 bg-white/[0.02] border border-white/[0.06] rounded-xl">
            <div className={`w-9 h-9 rounded-lg ${s.bg} flex items-center justify-center mb-3`}><s.icon className={`w-[18px] h-[18px] ${s.color}`} /></div>
            <p className="text-xl font-bold">{s.value}</p>
            <p className="text-[11px] text-white/30 mt-1">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="p-5 bg-white/[0.02] border border-white/[0.06] rounded-xl">
        <h3 className="font-semibold text-sm mb-4">Traffic (Letzte 7 Tage)</h3>
        <ResponsiveContainer width="100%" height={300}>
          <AreaChart data={trafficData}>
            <defs>
              <linearGradient id="gV" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#8b5cf6" stopOpacity={0.2} /><stop offset="100%" stopColor="#8b5cf6" stopOpacity={0} /></linearGradient>
              <linearGradient id="gP" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#06b6d4" stopOpacity={0.2} /><stop offset="100%" stopColor="#06b6d4" stopOpacity={0} /></linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
            <XAxis dataKey="name" tick={{ fontSize: 11, fill: 'rgba(255,255,255,0.3)' }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 11, fill: 'rgba(255,255,255,0.3)' }} axisLine={false} tickLine={false} />
            <Tooltip content={<CustomTooltip />} />
            <Area type="monotone" dataKey="pageViews" stroke="#06b6d4" strokeWidth={2} fill="url(#gP)" name="Seitenaufrufe" />
            <Area type="monotone" dataKey="visitors" stroke="#8b5cf6" strokeWidth={2} fill="url(#gV)" name="Besucher" />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
