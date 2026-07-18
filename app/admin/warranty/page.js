'use client';

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Shield, Search, CheckCircle2, XCircle, AlertTriangle, Clock,
  Plus, X, Save, ChevronDown, Zap, Battery, Settings, Cpu,
  Monitor, Disc, RefreshCw, Eye, Calendar, User, Mail, Hash,
  Package, FileText, ArrowRight, Sparkles, Activity
} from 'lucide-react';
import { useAuthStore } from '@/lib/stores/auth';

const TYPE_LABELS = {
  standard: { label: 'Standard', color: 'text-white/60 bg-white/[0.06]' },
  premium: { label: 'Premium', color: 'text-amber-400 bg-amber-500/10' },
  extended: { label: 'Erweitert', color: 'text-violet-400 bg-violet-500/10' },
  business: { label: 'Business', color: 'text-cyan-400 bg-cyan-500/10' },
};

const COVERAGE_ICONS = {
  Motor: Zap, Batterie: Battery, Rahmen: Shield, Elektronik: Cpu,
  Display: Monitor, Bremsen: Disc, Fahrwerk: Settings, Reifen: Disc,
  Ladefläche: Package, Wetterschutz: Shield,
};

export default function AdminWarrantyPage() {
  const { token } = useAuthStore();
  const [warranties, setWarranties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [liveCheckQuery, setLiveCheckQuery] = useState('');
  const [liveCheckResult, setLiveCheckResult] = useState(null);
  const [liveCheckLoading, setLiveCheckLoading] = useState(false);
  const [showCreate, setShowCreate] = useState(false);
  const [selectedWarranty, setSelectedWarranty] = useState(null);
  const [newWarranty, setNewWarranty] = useState({
    serialNumber: '', productName: '', customerName: '', customerEmail: '',
    orderNumber: '', type: 'standard', endDate: '',
  });
  const searchInputRef = useRef(null);

  useEffect(() => {
    if (!token) return;
    fetchWarranties();
  }, [token]);

  const fetchWarranties = async () => {
    try {
      const res = await fetch('/api/admin/warranties', { headers: { Authorization: `Bearer ${token}` } });
      if (res.ok) setWarranties(await res.json());
    } catch {}
    setLoading(false);
  };

  const seedData = async () => {
    await fetch('/api/admin/warranties/seed', { method: 'POST', headers: { Authorization: `Bearer ${token}` } });
    fetchWarranties();
  };

  const handleLiveCheck = async () => {
    if (!liveCheckQuery || liveCheckQuery.length < 3) return;
    setLiveCheckLoading(true);
    setLiveCheckResult(null);
    try {
      const res = await fetch('/api/warranty/check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: liveCheckQuery }),
      });
      const data = await res.json();
      setLiveCheckResult(data);
    } catch {
      setLiveCheckResult({ found: false, message: 'Fehler bei der Überprüfung' });
    }
    setLiveCheckLoading(false);
  };

  const handleCreateWarranty = async () => {
    const res = await fetch('/api/admin/warranties', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(newWarranty),
    });
    if (res.ok) {
      const data = await res.json();
      setWarranties([data.warranty, ...warranties]);
      setShowCreate(false);
      setNewWarranty({ serialNumber: '', productName: '', customerName: '', customerEmail: '', orderNumber: '', type: 'standard', endDate: '' });
    }
  };

  const updateWarrantyStatus = async (warrantyId, status) => {
    await fetch(`/api/admin/warranties/${warrantyId}`, {
      method: 'PUT',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    setWarranties(warranties.map(w => w.id === warrantyId ? { ...w, status } : w));
  };

  const filtered = warranties.filter(w => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return w.serialNumber?.toLowerCase().includes(q) ||
      w.productName?.toLowerCase().includes(q) ||
      w.customerName?.toLowerCase().includes(q) ||
      w.customerEmail?.toLowerCase().includes(q) ||
      w.orderNumber?.toLowerCase().includes(q);
  });

  const getStatusInfo = (w) => {
    const now = new Date();
    const end = new Date(w.endDate);
    const days = Math.ceil((end - now) / (1000 * 60 * 60 * 24));
    if (w.status === 'voided') return { label: 'Ungültig', icon: XCircle, color: 'text-rose-400', bg: 'bg-rose-500/10', border: 'border-rose-500/20' };
    if (w.status === 'expired' || days <= 0) return { label: 'Abgelaufen', icon: XCircle, color: 'text-rose-400', bg: 'bg-rose-500/10', border: 'border-rose-500/20' };
    if (days <= 90) return { label: `${days} Tage`, icon: AlertTriangle, color: 'text-amber-400', bg: 'bg-amber-500/10', border: 'border-amber-500/20' };
    return { label: 'Aktiv', icon: CheckCircle2, color: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/20' };
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Shield className="w-7 h-7 text-emerald-400" /> Garantie Live Check
          </h1>
          <p className="text-sm text-white/40 mt-0.5">Garantien verwalten und in Echtzeit überprüfen</p>
        </div>
        <div className="flex gap-2">
          {warranties.length === 0 && (
            <button onClick={seedData} className="flex items-center gap-2 h-9 px-4 bg-white/[0.04] border border-white/[0.06] rounded-lg text-xs hover:bg-white/[0.08] transition-colors">
              <RefreshCw className="w-3.5 h-3.5" /> Testdaten laden
            </button>
          )}
          <button onClick={() => setShowCreate(true)} className="flex items-center gap-2 h-9 px-4 bg-emerald-500 text-black rounded-lg text-xs font-semibold hover:bg-emerald-400 transition-colors">
            <Plus className="w-3.5 h-3.5" /> Neue Garantie
          </button>
        </div>
      </div>

      {/* Live Check Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-2xl border border-white/[0.06]"
      >
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/[0.05] via-transparent to-cyan-500/[0.05]" />
        <div className="relative p-6 sm:p-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
              <Activity className="w-5 h-5 text-emerald-400" />
            </div>
            <div>
              <h2 className="font-bold">Live Garantie-Überprüfung</h2>
              <p className="text-xs text-white/40">Seriennummer, Bestellnummer oder E-Mail eingeben</p>
            </div>
          </div>

          <div className="flex gap-3 max-w-2xl">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/25" />
              <input
                ref={searchInputRef}
                value={liveCheckQuery}
                onChange={(e) => setLiveCheckQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleLiveCheck()}
                placeholder="z.B. VR-S1P-2025-001, VR-A1B2C3 oder email@beispiel.ch"
                className="w-full h-12 pl-12 pr-4 bg-white/[0.06] border border-white/[0.08] rounded-xl text-sm text-white placeholder-white/25 focus:outline-none focus:border-emerald-500/40 transition-colors"
              />
            </div>
            <motion.button
              whileTap={{ scale: 0.96 }}
              onClick={handleLiveCheck}
              disabled={liveCheckLoading || liveCheckQuery.length < 3}
              className="h-12 px-6 bg-emerald-500 text-black font-semibold rounded-xl hover:bg-emerald-400 transition-colors disabled:opacity-40 flex items-center gap-2"
            >
              {liveCheckLoading ? (
                <div className="w-4 h-4 border-2 border-black/30 border-t-black rounded-full animate-spin" />
              ) : (
                <Shield className="w-4 h-4" />
              )}
              Prüfen
            </motion.button>
          </div>

          {/* Live Check Result */}
          <AnimatePresence mode="wait">
            {liveCheckResult && (
              <motion.div
                key={liveCheckResult.found ? 'found' : 'notfound'}
                initial={{ opacity: 0, y: 20, height: 0 }}
                animate={{ opacity: 1, y: 0, height: 'auto' }}
                exit={{ opacity: 0, y: -10, height: 0 }}
                className="mt-6 overflow-hidden"
              >
                {!liveCheckResult.found ? (
                  <div className="p-5 bg-rose-500/5 border border-rose-500/20 rounded-xl flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-rose-500/10 flex items-center justify-center flex-shrink-0">
                      <XCircle className="w-6 h-6 text-rose-400" />
                    </div>
                    <div>
                      <p className="font-semibold text-rose-400">Keine Garantie gefunden</p>
                      <p className="text-sm text-white/40 mt-0.5">{liveCheckResult.message}</p>
                    </div>
                  </div>
                ) : (
                  <div className={`p-5 rounded-xl border ${liveCheckResult.warranty.isActive ? 'bg-emerald-500/5 border-emerald-500/20' : 'bg-rose-500/5 border-rose-500/20'}`}>
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-4">
                        <motion.div
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          transition={{ type: 'spring', delay: 0.1 }}
                          className={`w-14 h-14 rounded-2xl flex items-center justify-center ${liveCheckResult.warranty.isActive ? 'bg-emerald-500/10' : 'bg-rose-500/10'}`}
                        >
                          {liveCheckResult.warranty.isActive ? (
                            <CheckCircle2 className="w-7 h-7 text-emerald-400" />
                          ) : (
                            <XCircle className="w-7 h-7 text-rose-400" />
                          )}
                        </motion.div>
                        <div>
                          <p className={`text-lg font-bold ${liveCheckResult.warranty.isActive ? 'text-emerald-400' : 'text-rose-400'}`}>
                            {liveCheckResult.warranty.isActive ? 'Garantie aktiv' : 'Garantie abgelaufen'}
                          </p>
                          <p className="text-sm text-white/40">
                            {liveCheckResult.warranty.isActive
                              ? `Noch ${liveCheckResult.warranty.daysRemaining} Tage gültig`
                              : 'Diese Garantie ist nicht mehr gültig'}
                          </p>
                        </div>
                      </div>
                      <span className={`px-3 py-1 rounded-lg text-xs font-medium ${TYPE_LABELS[liveCheckResult.warranty.type]?.color || 'bg-white/[0.06] text-white/60'}`}>
                        {TYPE_LABELS[liveCheckResult.warranty.type]?.label || liveCheckResult.warranty.type}
                      </span>
                    </div>

                    <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
                      {[
                        { icon: Hash, label: 'Seriennummer', value: liveCheckResult.warranty.serialNumber },
                        { icon: Package, label: 'Produkt', value: liveCheckResult.warranty.productName },
                        { icon: User, label: 'Kunde', value: liveCheckResult.warranty.customerName },
                        { icon: Calendar, label: 'Gültig bis', value: new Date(liveCheckResult.warranty.endDate).toLocaleDateString('de-CH') },
                      ].map((item, i) => (
                        <motion.div
                          key={i}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.15 + i * 0.05 }}
                          className="p-3 bg-white/[0.03] rounded-lg"
                        >
                          <div className="flex items-center gap-1.5 mb-1">
                            <item.icon className="w-3 h-3 text-white/25" />
                            <span className="text-[10px] text-white/25 uppercase tracking-wider">{item.label}</span>
                          </div>
                          <p className="text-xs font-semibold">{item.value}</p>
                        </motion.div>
                      ))}
                    </div>

                    {/* Coverage */}
                    <div>
                      <p className="text-[10px] text-white/25 uppercase tracking-wider mb-2">Abgedeckte Komponenten</p>
                      <div className="flex flex-wrap gap-2">
                        {liveCheckResult.warranty.coverage?.map((item, i) => {
                          const Icon = COVERAGE_ICONS[item] || Shield;
                          return (
                            <motion.span
                              key={i}
                              initial={{ opacity: 0, scale: 0.8 }}
                              animate={{ opacity: 1, scale: 1 }}
                              transition={{ delay: 0.3 + i * 0.04 }}
                              className="flex items-center gap-1.5 px-2.5 py-1.5 bg-white/[0.04] rounded-lg text-[11px] text-white/60"
                            >
                              <Icon className="w-3 h-3 text-emerald-400" />{item}
                            </motion.span>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>

      {/* Warranty List */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold">Alle Garantien ({warranties.length})</h3>
          <div className="relative w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/25" />
            <input value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Filtern..."
              className="w-full h-9 pl-9 pr-3 bg-white/[0.04] border border-white/[0.06] rounded-lg text-xs placeholder-white/25 focus:outline-none focus:border-emerald-500/40" />
          </div>
        </div>

        <div className="bg-white/[0.02] border border-white/[0.06] rounded-xl overflow-hidden">
          {loading ? (
            <div className="p-8 text-center text-white/20">Laden...</div>
          ) : filtered.length === 0 ? (
            <div className="p-12 text-center">
              <Shield className="w-10 h-10 text-white/10 mx-auto mb-3" />
              <p className="text-sm text-white/30">Keine Garantien vorhanden</p>
              <button onClick={seedData} className="text-emerald-400 text-xs hover:underline mt-2">Testdaten laden</button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-white/[0.06]">
                    <th className="text-left text-[11px] font-medium text-white/30 uppercase tracking-wider px-5 py-3">Seriennr.</th>
                    <th className="text-left text-[11px] font-medium text-white/30 uppercase tracking-wider px-5 py-3">Produkt</th>
                    <th className="text-left text-[11px] font-medium text-white/30 uppercase tracking-wider px-5 py-3">Kunde</th>
                    <th className="text-left text-[11px] font-medium text-white/30 uppercase tracking-wider px-5 py-3">Typ</th>
                    <th className="text-left text-[11px] font-medium text-white/30 uppercase tracking-wider px-5 py-3">Gültig bis</th>
                    <th className="text-left text-[11px] font-medium text-white/30 uppercase tracking-wider px-5 py-3">Status</th>
                    <th className="text-right text-[11px] font-medium text-white/30 uppercase tracking-wider px-5 py-3">Aktionen</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((w) => {
                    const status = getStatusInfo(w);
                    const StatusIcon = status.icon;
                    const typeInfo = TYPE_LABELS[w.type] || TYPE_LABELS.standard;
                    return (
                      <tr key={w.id} className="border-b border-white/[0.03] hover:bg-white/[0.02] transition-colors">
                        <td className="px-5 py-3.5">
                          <span className="text-xs font-mono font-semibold">{w.serialNumber}</span>
                        </td>
                        <td className="px-5 py-3.5"><span className="text-xs">{w.productName}</span></td>
                        <td className="px-5 py-3.5">
                          <p className="text-xs font-medium">{w.customerName}</p>
                          <p className="text-[11px] text-white/25">{w.customerEmail}</p>
                        </td>
                        <td className="px-5 py-3.5">
                          <span className={`px-2 py-0.5 rounded-md text-[10px] font-medium ${typeInfo.color}`}>{typeInfo.label}</span>
                        </td>
                        <td className="px-5 py-3.5"><span className="text-xs text-white/40">{new Date(w.endDate).toLocaleDateString('de-CH')}</span></td>
                        <td className="px-5 py-3.5">
                          <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-medium ${status.bg} ${status.color}`}>
                            <StatusIcon className="w-3 h-3" />{status.label}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          <div className="flex items-center justify-end gap-1">
                            <button
                              onClick={() => { setLiveCheckQuery(w.serialNumber); handleLiveCheck(); searchInputRef.current?.scrollIntoView({ behavior: 'smooth' }); }}
                              className="w-7 h-7 rounded-md bg-white/[0.04] inline-flex items-center justify-center hover:bg-emerald-500/20 transition-colors"
                              title="Live Check"
                            >
                              <Eye className="w-3.5 h-3.5 text-white/40" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Create Warranty Modal */}
      <AnimatePresence>
        {showCreate && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowCreate(false)} className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[60]" />
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
              className="fixed inset-4 sm:inset-auto sm:top-[10%] sm:left-1/2 sm:-translate-x-1/2 sm:w-full sm:max-w-lg bg-[#0f0f12] border border-white/[0.08] rounded-2xl shadow-2xl z-[61] overflow-y-auto max-h-[80vh]">
              <div className="sticky top-0 bg-[#0f0f12] border-b border-white/[0.06] px-6 py-4 flex items-center justify-between z-10">
                <h3 className="font-bold">Neue Garantie erstellen</h3>
                <button onClick={() => setShowCreate(false)} className="w-8 h-8 rounded-lg bg-white/[0.04] flex items-center justify-center"><X className="w-4 h-4" /></button>
              </div>
              <div className="p-6 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div><label className="text-[11px] text-white/40 block mb-1.5">Seriennummer *</label>
                    <input value={newWarranty.serialNumber} onChange={(e) => setNewWarranty({...newWarranty, serialNumber: e.target.value})} placeholder="VR-XXX-2025-001" className="w-full h-9 px-3 bg-white/[0.04] border border-white/[0.06] rounded-lg text-xs font-mono focus:outline-none focus:border-emerald-500/40" /></div>
                  <div><label className="text-[11px] text-white/40 block mb-1.5">Bestellnummer</label>
                    <input value={newWarranty.orderNumber} onChange={(e) => setNewWarranty({...newWarranty, orderNumber: e.target.value})} placeholder="VR-XXXXXX" className="w-full h-9 px-3 bg-white/[0.04] border border-white/[0.06] rounded-lg text-xs focus:outline-none focus:border-emerald-500/40" /></div>
                </div>
                <div><label className="text-[11px] text-white/40 block mb-1.5">Produktname *</label>
                  <input value={newWarranty.productName} onChange={(e) => setNewWarranty({...newWarranty, productName: e.target.value})} placeholder="VOLTRIDE S1 Pro" className="w-full h-9 px-3 bg-white/[0.04] border border-white/[0.06] rounded-lg text-xs focus:outline-none focus:border-emerald-500/40" /></div>
                <div className="grid grid-cols-2 gap-4">
                  <div><label className="text-[11px] text-white/40 block mb-1.5">Kundenname</label>
                    <input value={newWarranty.customerName} onChange={(e) => setNewWarranty({...newWarranty, customerName: e.target.value})} className="w-full h-9 px-3 bg-white/[0.04] border border-white/[0.06] rounded-lg text-xs focus:outline-none focus:border-emerald-500/40" /></div>
                  <div><label className="text-[11px] text-white/40 block mb-1.5">E-Mail *</label>
                    <input value={newWarranty.customerEmail} onChange={(e) => setNewWarranty({...newWarranty, customerEmail: e.target.value})} className="w-full h-9 px-3 bg-white/[0.04] border border-white/[0.06] rounded-lg text-xs focus:outline-none focus:border-emerald-500/40" /></div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div><label className="text-[11px] text-white/40 block mb-1.5">Garantie-Typ</label>
                    <select value={newWarranty.type} onChange={(e) => setNewWarranty({...newWarranty, type: e.target.value})} className="w-full h-9 px-3 bg-white/[0.04] border border-white/[0.06] rounded-lg text-xs focus:outline-none appearance-none">
                      <option value="standard">Standard (3 Jahre)</option>
                      <option value="premium">Premium (3 Jahre+)</option>
                      <option value="extended">Erweitert (5 Jahre)</option>
                      <option value="business">Business</option>
                    </select></div>
                  <div><label className="text-[11px] text-white/40 block mb-1.5">Gültig bis</label>
                    <input type="date" value={newWarranty.endDate} onChange={(e) => setNewWarranty({...newWarranty, endDate: e.target.value})} className="w-full h-9 px-3 bg-white/[0.04] border border-white/[0.06] rounded-lg text-xs focus:outline-none focus:border-emerald-500/40" /></div>
                </div>
                <div className="flex gap-3 pt-2">
                  <button onClick={() => setShowCreate(false)} className="flex-1 h-10 bg-white/[0.04] border border-white/[0.06] rounded-lg text-xs font-medium hover:bg-white/[0.08] transition-colors">Abbrechen</button>
                  <button onClick={handleCreateWarranty} className="flex-1 h-10 bg-emerald-500 text-black rounded-lg text-xs font-bold hover:bg-emerald-400 transition-colors flex items-center justify-center gap-2"><Save className="w-3.5 h-3.5" /> Garantie erstellen</button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
