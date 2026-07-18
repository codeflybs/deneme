'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Store, CreditCard, Truck, FileText, Shield, Globe, Mail, Bell, Key, Database, Save, Check } from 'lucide-react';

const TABS = [
  { id: 'general', label: 'Allgemein', icon: Store },
  { id: 'payments', label: 'Zahlungen', icon: CreditCard },
  { id: 'shipping', label: 'Versand', icon: Truck },
  { id: 'taxes', label: 'Steuern', icon: FileText },
  { id: 'security', label: 'Sicherheit', icon: Shield },
  { id: 'seo', label: 'SEO', icon: Globe },
  { id: 'email', label: 'E-Mail', icon: Mail },
  { id: 'notifications', label: 'Benachrichtigungen', icon: Bell },
];

export default function AdminSettingsPage() {
  const [tab, setTab] = useState('general');
  const [saved, setSaved] = useState(false);

  const handleSave = () => { setSaved(true); setTimeout(() => setSaved(false), 2000); };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold">Einstellungen</h1><p className="text-sm text-white/40 mt-0.5">Shop-Konfiguration verwalten</p></div>
        <button onClick={handleSave} className={`flex items-center gap-2 h-9 px-4 rounded-lg text-xs font-semibold transition-all ${
          saved ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-emerald-500 text-black hover:bg-emerald-400'
        }`}>
          {saved ? <><Check className="w-3.5 h-3.5" /> Gespeichert</> : <><Save className="w-3.5 h-3.5" /> Speichern</>}
        </button>
      </div>

      <div className="flex gap-6">
        <nav className="hidden md:block w-48 flex-shrink-0 space-y-0.5">
          {TABS.map(t => (
            <button key={t.id} onClick={() => setTab(t.id)} className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium transition-colors text-left ${
              tab === t.id ? 'bg-white/[0.06] text-white' : 'text-white/40 hover:text-white/60 hover:bg-white/[0.03]'
            }`}><t.icon className="w-4 h-4" />{t.label}</button>
          ))}
        </nav>

        <div className="flex-1 min-w-0">
          {tab === 'general' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
              <div className="p-6 bg-white/[0.02] border border-white/[0.06] rounded-xl space-y-5">
                <h3 className="font-semibold text-sm">Shop-Informationen</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div><label className="text-[11px] text-white/40 block mb-1.5">Shop-Name</label><input defaultValue="VOLTRIDE" className="w-full h-9 px-3 bg-white/[0.04] border border-white/[0.06] rounded-lg text-xs focus:outline-none focus:border-emerald-500/40" /></div>
                  <div><label className="text-[11px] text-white/40 block mb-1.5">Währung</label><input defaultValue="CHF" className="w-full h-9 px-3 bg-white/[0.04] border border-white/[0.06] rounded-lg text-xs focus:outline-none" /></div>
                  <div><label className="text-[11px] text-white/40 block mb-1.5">E-Mail</label><input defaultValue="info@voltride.ch" className="w-full h-9 px-3 bg-white/[0.04] border border-white/[0.06] rounded-lg text-xs focus:outline-none" /></div>
                  <div><label className="text-[11px] text-white/40 block mb-1.5">Telefon</label><input defaultValue="+41 44 123 45 67" className="w-full h-9 px-3 bg-white/[0.04] border border-white/[0.06] rounded-lg text-xs focus:outline-none" /></div>
                </div>
                <div><label className="text-[11px] text-white/40 block mb-1.5">Adresse</label><input defaultValue="Bahnhofstrasse 42, 8001 Zürich" className="w-full h-9 px-3 bg-white/[0.04] border border-white/[0.06] rounded-lg text-xs focus:outline-none" /></div>
              </div>
              <div className="p-6 bg-white/[0.02] border border-white/[0.06] rounded-xl space-y-5">
                <h3 className="font-semibold text-sm">Regionale Einstellungen</h3>
                <div className="grid grid-cols-3 gap-4">
                  <div><label className="text-[11px] text-white/40 block mb-1.5">Sprache</label><select defaultValue="de" className="w-full h-9 px-3 bg-white/[0.04] border border-white/[0.06] rounded-lg text-xs focus:outline-none"><option value="de">Deutsch</option><option value="en">English</option><option value="fr">Français</option><option value="it">Italiano</option></select></div>
                  <div><label className="text-[11px] text-white/40 block mb-1.5">Zeitzone</label><input defaultValue="Europe/Zurich" className="w-full h-9 px-3 bg-white/[0.04] border border-white/[0.06] rounded-lg text-xs focus:outline-none" /></div>
                  <div><label className="text-[11px] text-white/40 block mb-1.5">Land</label><input defaultValue="Schweiz" className="w-full h-9 px-3 bg-white/[0.04] border border-white/[0.06] rounded-lg text-xs focus:outline-none" /></div>
                </div>
              </div>
            </motion.div>
          )}
          {tab === 'payments' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
              <div className="p-6 bg-white/[0.02] border border-white/[0.06] rounded-xl">
                <h3 className="font-semibold text-sm mb-4">Zahlungsmethoden</h3>
                {[{ name: 'Stripe', desc: 'Kreditkarten, Apple Pay, Google Pay', active: false }, { name: 'TWINT', desc: 'Schweizer Bezahl-App', active: false }, { name: 'PayPal', desc: 'PayPal Zahlungen', active: false }, { name: 'Rechnung', desc: 'Zahlung auf Rechnung (30 Tage)', active: true }, { name: 'Vorkasse', desc: 'Banküberweisung', active: true }].map((m, i) => (
                  <div key={i} className="flex items-center justify-between py-3 border-b border-white/[0.04] last:border-0">
                    <div><p className="text-xs font-medium">{m.name}</p><p className="text-[11px] text-white/30">{m.desc}</p></div>
                    <label className="relative inline-flex cursor-pointer"><input type="checkbox" defaultChecked={m.active} className="sr-only peer" /><div className="w-9 h-5 bg-white/10 rounded-full peer peer-checked:bg-emerald-500 after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:after:translate-x-4"></div></label>
                  </div>
                ))}
              </div>
              <div className="p-6 bg-white/[0.02] border border-white/[0.06] rounded-xl">
                <h3 className="font-semibold text-sm mb-3">Stripe API</h3>
                <div className="space-y-3">
                  <div><label className="text-[11px] text-white/40 block mb-1.5">Publishable Key</label><input type="password" placeholder="pk_live_..." className="w-full h-9 px-3 bg-white/[0.04] border border-white/[0.06] rounded-lg text-xs focus:outline-none font-mono" /></div>
                  <div><label className="text-[11px] text-white/40 block mb-1.5">Secret Key</label><input type="password" placeholder="sk_live_..." className="w-full h-9 px-3 bg-white/[0.04] border border-white/[0.06] rounded-lg text-xs focus:outline-none font-mono" /></div>
                </div>
              </div>
            </motion.div>
          )}
          {tab === 'shipping' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="p-6 bg-white/[0.02] border border-white/[0.06] rounded-xl space-y-5">
              <h3 className="font-semibold text-sm">Versandoptionen</h3>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="text-[11px] text-white/40 block mb-1.5">Gratis Versand ab (CHF)</label><input type="number" defaultValue={500} className="w-full h-9 px-3 bg-white/[0.04] border border-white/[0.06] rounded-lg text-xs focus:outline-none" /></div>
                <div><label className="text-[11px] text-white/40 block mb-1.5">Standard-Versandkosten (CHF)</label><input type="number" defaultValue={29} className="w-full h-9 px-3 bg-white/[0.04] border border-white/[0.06] rounded-lg text-xs focus:outline-none" /></div>
                <div><label className="text-[11px] text-white/40 block mb-1.5">Express-Versand (CHF)</label><input type="number" defaultValue={49} className="w-full h-9 px-3 bg-white/[0.04] border border-white/[0.06] rounded-lg text-xs focus:outline-none" /></div>
                <div><label className="text-[11px] text-white/40 block mb-1.5">Lieferzeit (Tage)</label><input defaultValue="3-5" className="w-full h-9 px-3 bg-white/[0.04] border border-white/[0.06] rounded-lg text-xs focus:outline-none" /></div>
              </div>
              <h4 className="text-xs font-medium text-white/50 pt-2">Versandländer</h4>
              {['Schweiz', 'Deutschland', 'Österreich'].map((c, i) => (
                <label key={i} className="flex items-center gap-2"><input type="checkbox" defaultChecked className="accent-emerald-500" /><span className="text-xs">{c}</span></label>
              ))}
            </motion.div>
          )}
          {tab === 'taxes' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="p-6 bg-white/[0.02] border border-white/[0.06] rounded-xl space-y-4">
              <h3 className="font-semibold text-sm">Steuer-Einstellungen</h3>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="text-[11px] text-white/40 block mb-1.5">MwSt. Satz (%)</label><input type="number" defaultValue={8.1} step={0.1} className="w-full h-9 px-3 bg-white/[0.04] border border-white/[0.06] rounded-lg text-xs focus:outline-none" /></div>
                <div><label className="text-[11px] text-white/40 block mb-1.5">MwSt. Nummer</label><input defaultValue="CHE-123.456.789" className="w-full h-9 px-3 bg-white/[0.04] border border-white/[0.06] rounded-lg text-xs focus:outline-none" /></div>
              </div>
              <label className="flex items-center gap-2"><input type="checkbox" defaultChecked className="accent-emerald-500" /><span className="text-xs text-white/50">Preise inkl. MwSt. anzeigen</span></label>
            </motion.div>
          )}
          {!['general', 'payments', 'shipping', 'taxes'].includes(tab) && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="p-12 bg-white/[0.02] border border-white/[0.06] rounded-xl text-center">
              <p className="text-sm text-white/30">Einstellungen für \"{TABS.find(t => t.id === tab)?.label}\" werden bald verfügbar sein.</p>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
