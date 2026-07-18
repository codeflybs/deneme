'use client';

import { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  Plus, Copy, Trash2, Save, Eye, Pencil, ArrowUpDown, EyeOff, Play,
} from 'lucide-react';
import { useAuthStore } from '@/lib/stores/auth';

const SECTION_TYPES = [
  { value: 'hero', label: 'Hero' },
  { value: 'stats', label: 'Stats' },
  { value: 'categories', label: 'Categories' },
  { value: 'products', label: 'Products' },
  { value: 'services', label: 'Services' },
  { value: 'testimonials', label: 'Testimonials' },
  { value: 'cta', label: 'CTA' },
  { value: 'contact', label: 'Contact' },
  { value: 'newsletter', label: 'Newsletter' },
];

function createDefaultSection(type) {
  const base = {
    title: type === 'hero' ? 'Neue Hero-Sektion' : 'Neue Sektion',
    subtitle: type === 'hero' ? 'Premium Abschnitt' : 'Beschreibung hier',
    type,
    enabled: true,
    status: 'draft',
    order: 0,
    content: {},
  };

  if (type === 'hero') {
    base.content = {
      slides: [
        {
          id: `slide-${Date.now()}`,
          title: 'Premium Experience',
          subtitle: 'Corporate Mobilität neu gedacht',
          description: 'Gestalten Sie Ihre Homepage mit dynamischen, datengetriebenen Hero-Slidern.',
          image: 'https://images.unsplash.com/photo-1656420731611-ffae337fab6a',
          ctaPrimary: { text: 'Mehr erfahren', link: '#produkte' },
          ctaSecondary: { text: 'Kontakt', link: '#kontakt' },
          badges: ['Enterprise', 'Smart'],
          stats: [
            { label: 'Moderne Flotten', value: '50+' },
            { label: '24/7 Support', value: 'Ja' },
          ],
        },
      ],
    };
  }

  if (type === 'products') {
    base.content = { mode: 'manual', productIds: [], layout: 'grid', limit: 6 };
  }

  if (type === 'services') {
    base.content = { description: 'Fügen Sie Ihre Service-Kacheln hinzu.', services: [] };
  }

  if (type === 'contact') {
    base.content = { description: 'Kontaktformular und Unternehmensdaten anzeigen.' };
  }

  if (type === 'newsletter') {
    base.content = { description: 'Newsletter-Sektion mit Lead-Gen.' };
  }

  if (type === 'stats') {
    base.content = { items: [{ label: 'Hochwertige Produkte', value: '150+' }] };
  }

  return base;
}

function reorder(array, fromIndex, toIndex) {
  const updated = [...array];
  const [moved] = updated.splice(fromIndex, 1);
  updated.splice(toIndex, 0, moved);
  return updated;
}

export default function AdminHomepageBuilderPage() {
  const { token } = useAuthStore();
  const [sections, setSections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [dragIndex, setDragIndex] = useState(null);

  const fetchSections = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/homepage-sections');
      if (res.ok) {
        const data = await res.json();
        setSections(data);
        setSelected(data[0] || null);
      }
    } catch (error) {
      console.error(error);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchSections();
  }, []);

  const saveSection = async (section) => {
    if (!token || !section) return;
    const payload = { ...section };
    delete payload.isNew;
    const method = section.isNew ? 'POST' : 'PUT';
    const url = section.isNew ? '/api/admin/homepage-sections' : `/api/admin/homepage-sections/${section.id}`;
    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      await fetchSections();
    }
  };

  const saveOrder = async (updated) => {
    if (!token) return;
    const order = updated.map((item, index) => ({ id: item.id, order: index }));
    await fetch('/api/admin/homepage-sections/reorder', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ order }),
    });
    await fetchSections();
  };

  const addSection = async (type) => {
    const section = createDefaultSection(type);
    section.order = sections.length;
    section.isNew = true;
    setSections([...sections, section]);
    setSelected(section);
  };

  const duplicateSection = (section) => {
    const clone = { ...section, id: `section-${Date.now()}`, title: `${section.title} (Kopie)`, order: sections.length, isNew: true };
    setSections([...sections, clone]);
    setSelected(clone);
  };

  const deleteSection = async (section) => {
    if (section.isNew) {
      setSections(sections.filter((item) => item.id !== section.id));
      setSelected(null);
      return;
    }
    if (!token) return;
    await fetch(`/api/admin/homepage-sections/${section.id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    await fetchSections();
  };

  const handleDragStart = (index) => setDragIndex(index);
  const handleDragOver = (index) => {
    if (dragIndex === null || dragIndex === index) return;
    setSections((current) => reorder(current, dragIndex, index));
    setDragIndex(index);
  };

  const selectedIndex = useMemo(() => sections.findIndex((item) => item.id === selected?.id), [sections, selected]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-2xl font-bold">Homepage Builder</h1>
          <p className="text-sm text-white/40 mt-0.5">Visuelles Management Ihrer Homepage-Abschnitte und Inhalte.</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button onClick={() => saveOrder(sections)} className="inline-flex items-center gap-2 rounded-full bg-emerald-500 px-4 py-2 text-sm font-semibold text-black hover:bg-emerald-400 transition-colors"><Save className="w-4 h-4" /> Reihenfolge speichern</button>
          <div className="flex items-center gap-2">
            {SECTION_TYPES.map((type) => (
              <button key={type.value} onClick={() => addSection(type.value)} className="rounded-full bg-white/[0.05] px-3 py-2 text-xs text-white/70 hover:bg-white/[0.08] transition-colors">+ {type.label}</button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-[360px_1fr] gap-6">
        <div className="space-y-4">
          <div className="bg-white/[0.03] border border-white/[0.06] rounded-3xl overflow-hidden">
            <div className="px-5 py-4 border-b border-white/[0.06] flex items-center justify-between gap-4">
              <div>
                <h2 className="text-sm font-semibold">Sektionen</h2>
                <p className="text-[11px] text-white/40">Drag & Drop, aktivieren oder bearbeiten.</p>
              </div>
              <span className="text-[11px] text-white/40">{sections.length} Abschnitte</span>
            </div>
            <div className="divide-y divide-white/[0.06]">
              {loading ? (
                <div className="p-6 text-sm text-white/30">Lädt...</div>
              ) : sections.length === 0 ? (
                <div className="p-6 text-sm text-white/30">Keine Sektionen vorhanden.</div>
              ) : (
                sections.map((section, index) => (
                  <button
                    key={section.id}
                    type="button"
                    draggable
                    onDragStart={() => handleDragStart(index)}
                    onDragOver={() => handleDragOver(index)}
                    onClick={() => setSelected(section)}
                    className={`w-full text-left px-5 py-4 flex items-center justify-between gap-3 transition-colors ${selected?.id === section.id ? 'bg-emerald-500/10' : 'hover:bg-white/[0.04]'}`}
                  >
                    <div>
                      <p className="text-sm font-semibold">{section.title}</p>
                      <p className="text-[11px] text-white/40">{section.type} · {section.status}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      {section.enabled ? <Eye className="w-4 h-4 text-emerald-400" /> : <EyeOff className="w-4 h-4 text-white/30" />}
                      <span className="text-[10px] text-white/30">#{section.order + 1}</span>
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>

          <div className="bg-white/[0.03] border border-white/[0.06] rounded-3xl p-5 space-y-4">
            <h3 className="text-sm font-semibold">Quick Actions</h3>
            <div className="grid gap-3">
              <button disabled={!selected} onClick={() => selected && duplicateSection(selected)} className="w-full rounded-2xl bg-white/[0.05] px-4 py-3 text-left text-sm text-white/70 hover:bg-white/[0.08] transition-colors"> <Copy className="inline-block w-4 h-4 mr-2" /> Duplizieren</button>
              <button disabled={!selected} onClick={() => selected && deleteSection(selected)} className="w-full rounded-2xl bg-white/[0.05] px-4 py-3 text-left text-sm text-white/70 hover:bg-white/[0.08] transition-colors"> <Trash2 className="inline-block w-4 h-4 mr-2" /> Löschen</button>
              <button disabled={!selected} onClick={() => selected && saveSection(selected)} className="w-full rounded-2xl bg-emerald-500 px-4 py-3 text-sm font-semibold text-black hover:bg-emerald-400 transition-colors"><Save className="inline-block w-4 h-4 mr-2" /> Änderungen speichern</button>
            </div>
          </div>
        </div>

        <div className="bg-white/[0.03] border border-white/[0.06] rounded-3xl p-6">
          {!selected ? (
            <div className="text-center text-white/40 py-20">Wählen Sie eine Sektion aus, um sie zu bearbeiten.</div>
          ) : (
            <div className="space-y-6">
              <div className="flex flex-col gap-3">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs uppercase tracking-[0.2em] text-white/30">Sektion bearbeiten</p>
                    <h2 className="text-xl font-bold">{selected.title}</h2>
                  </div>
                  <span className={`rounded-full px-3 py-1 text-[11px] ${selected.enabled ? 'bg-emerald-500/10 text-emerald-300' : 'bg-white/[0.06] text-white/40'}`}>{selected.enabled ? 'Aktiv' : 'Deaktiviert'}</span>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block text-sm text-white/70">
                    Titel
                    <input value={selected.title} onChange={(e) => setSelected({ ...selected, title: e.target.value })} className="mt-2 w-full rounded-2xl bg-white/[0.04] border border-white/[0.06] px-4 py-3 text-sm text-white outline-none" />
                  </label>
                  <label className="block text-sm text-white/70">
                    Untertitel
                    <input value={selected.subtitle} onChange={(e) => setSelected({ ...selected, subtitle: e.target.value })} className="mt-2 w-full rounded-2xl bg-white/[0.04] border border-white/[0.06] px-4 py-3 text-sm text-white outline-none" />
                  </label>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block text-sm text-white/70">
                    Status
                    <select value={selected.status} onChange={(e) => setSelected({ ...selected, status: e.target.value })} className="mt-2 w-full rounded-2xl bg-white/[0.04] border border-white/[0.06] px-4 py-3 text-sm text-white outline-none">
                      <option value="draft">Draft</option>
                      <option value="published">Published</option>
                      <option value="scheduled">Scheduled</option>
                    </select>
                  </label>
                  <label className="flex items-center gap-3 text-sm text-white/70">
                    <input type="checkbox" checked={selected.enabled} onChange={(e) => setSelected({ ...selected, enabled: e.target.checked })} className="accent-emerald-500" /> Sektion aktiviert
                  </label>
                </div>
              </div>

              <div className="space-y-4">
                <div className="rounded-3xl border border-white/[0.06] bg-white/[0.02] p-4">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <p className="text-sm font-semibold">Sektionstyp</p>
                      <p className="text-xs text-white/40">{selected.type}</p>
                    </div>
                    <span className="text-[11px] text-white/40">{SECTION_TYPES.find((item) => item.value === selected.type)?.label}</span>
                  </div>
                  <label className="block text-sm text-white/70">
                    Beschreibung
                    <textarea value={selected.content.description || ''} onChange={(e) => setSelected({ ...selected, content: { ...selected.content, description: e.target.value } })} className="mt-2 w-full min-h-[120px] rounded-2xl bg-white/[0.04] border border-white/[0.06] px-4 py-3 text-sm text-white outline-none" />
                  </label>
                </div>

                {selected.type === 'products' && (
                  <div className="rounded-3xl border border-white/[0.06] bg-white/[0.02] p-4 space-y-4">
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-sm font-semibold">Produkt-Sektion</p>
                      <span className="text-[11px] text-white/40">{selected.content.layout} Layout</span>
                    </div>
                    <label className="block text-sm text-white/70">
                      Auswahlmodus
                      <select value={selected.content.mode} onChange={(e) => setSelected({ ...selected, content: { ...selected.content, mode: e.target.value } })} className="mt-2 w-full rounded-2xl bg-white/[0.04] border border-white/[0.06] px-4 py-3 text-sm text-white outline-none">
                        <option value="manual">Manuell</option>
                        <option value="bestseller">Beststeller</option>
                        <option value="latest">Neueste</option>
                        <option value="rating">Beste Bewertung</option>
                      </select>
                    </label>
                    <label className="block text-sm text-white/70">
                      Limit
                      <input type="number" value={selected.content.limit || 6} onChange={(e) => setSelected({ ...selected, content: { ...selected.content, limit: Number(e.target.value) } })} className="mt-2 w-full rounded-2xl bg-white/[0.04] border border-white/[0.06] px-4 py-3 text-sm text-white outline-none" />
                    </label>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
