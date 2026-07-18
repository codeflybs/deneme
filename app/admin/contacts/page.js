'use client';

import { useState, useEffect } from 'react';
import { Save } from 'lucide-react';
import { useAuthStore } from '@/lib/stores/auth';

const FIELDS = [
  { key: 'companyName', label: 'Firmenname' },
  { key: 'legalName', label: 'Rechtlicher Name' },
  { key: 'taxNumber', label: 'Steuernummer' },
  { key: 'vatNumber', label: 'MwSt. Nummer' },
  { key: 'commercialRegister', label: 'Handelsregister' },
  { key: 'phone', label: 'Telefon' },
  { key: 'mobile', label: 'Mobile' },
  { key: 'whatsapp', label: 'WhatsApp' },
  { key: 'emergencyNumber', label: 'Notfallnummer' },
  { key: 'supportEmail', label: 'Support E-Mail' },
  { key: 'salesEmail', label: 'Verkauf E-Mail' },
  { key: 'generalEmail', label: 'Allgemeine E-Mail' },
  { key: 'website', label: 'Website' },
  { key: 'businessHours', label: 'Geschäftszeiten' },
  { key: 'holidayHours', label: 'Ferienzeiten' },
];

export default function AdminContactsPage() {
  const { token } = useAuthStore();
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saved, setSaved] = useState(false);

  const fetchSettings = async () => {
    setLoading(true);
    const res = await fetch('/api/contact-settings');
    if (res.ok) setSettings(await res.json());
    setLoading(false);
  };

  useEffect(() => { fetchSettings(); }, []);

  const handleSave = async () => {
    if (!token || !settings) return;
    const res = await fetch('/api/admin/contact-settings', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify(settings),
    });
    if (res.ok) {
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-2xl font-bold">Kontaktverwaltung</h1>
          <p className="text-sm text-white/40 mt-0.5">Verwalten Sie alle Unternehmens- und Kommunikationsdaten zentral.</p>
        </div>
        <button onClick={handleSave} className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-colors ${saved ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' : 'bg-emerald-500 text-black hover:bg-emerald-400'}`}><Save className="w-4 h-4" /> {saved ? 'Gespeichert' : 'Speichern'}</button>
      </div>
      {loading ? (
        <div className="rounded-3xl bg-white/[0.03] border border-white/[0.06] p-8 text-center text-white/30">Lädt...</div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-2">
          {FIELDS.map((field) => (
            <label key={field.key} className="block text-sm text-white/70">
              {field.label}
              <input value={settings[field.key] || ''} onChange={(e) => setSettings({ ...settings, [field.key]: e.target.value })} className="mt-2 w-full rounded-2xl bg-white/[0.04] border border-white/[0.06] px-4 py-3 text-sm text-white outline-none" />
            </label>
          ))}
          <div className="lg:col-span-2">
            <h2 className="text-sm font-semibold text-white">Soziale Netzwerke</h2>
            <div className="grid gap-4 lg:grid-cols-2 mt-4">
              {Object.entries(settings.social || {}).map(([key, value]) => (
                <label key={key} className="block text-sm text-white/70">
                  {key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                  <input value={value || ''} onChange={(e) => setSettings({ ...settings, social: { ...settings.social, [key]: e.target.value } })} className="mt-2 w-full rounded-2xl bg-white/[0.04] border border-white/[0.06] px-4 py-3 text-sm text-white outline-none" />
                </label>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
