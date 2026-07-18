'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search, Plus, Pencil, Trash2, Eye, ChevronLeft, ChevronRight,
  X, Save, Package, Image, DollarSign, Tag, Layers, Check
} from 'lucide-react';
import { useAuthStore } from '@/lib/stores/auth';

export default function AdminProductsPage() {
  const { token } = useAuthStore();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [editProduct, setEditProduct] = useState(null);
  const [page, setPage] = useState(1);
  const perPage = 10;

  useEffect(() => {
    fetch('/api/products').then(r => r.json()).then(setProducts).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const deleteProduct = async (id) => {
    if (!confirm('Produkt wirklich löschen?')) return;
    await fetch(`/api/admin/products/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } });
    setProducts(products.filter(p => p.id !== id));
  };

  const saveProduct = async () => {
    if (!editProduct) return;
    const headers = { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' };
    if (editProduct.isNew) {
      const res = await fetch('/api/admin/products', { method: 'POST', headers, body: JSON.stringify(editProduct) });
      if (res.ok) { const d = await res.json(); setProducts([...products, d.product]); }
    } else {
      await fetch(`/api/admin/products/${editProduct.id}`, { method: 'PUT', headers, body: JSON.stringify(editProduct) });
      setProducts(products.map(p => p.id === editProduct.id ? { ...editProduct } : p));
    }
    setEditProduct(null);
  };

  const filtered = products.filter(p => !search || p.name?.toLowerCase().includes(search.toLowerCase()) || p.category?.includes(search.toLowerCase()));
  const totalPages = Math.ceil(filtered.length / perPage);
  const paged = filtered.slice((page - 1) * perPage, page * perPage);

  const newProduct = () => setEditProduct({
    isNew: true, name: '', slug: '', category: 'e-scooter', price: 0, originalPrice: null,
    description: '', shortDescription: '', image: '', images: [], specs: {}, colors: [],
    features: [], inStock: true, monthlyPayment: 0, badge: '', rating: 0, reviews: 0, isFeatured: false
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold">Produkte</h1><p className="text-sm text-white/40 mt-0.5">{products.length} Produkte verwalten</p></div>
        <button onClick={newProduct} className="flex items-center gap-2 h-9 px-4 bg-emerald-500 text-black rounded-lg text-xs font-semibold hover:bg-emerald-400 transition-colors">
          <Plus className="w-3.5 h-3.5" /> Neues Produkt
        </button>
      </div>

      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/25" />
        <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Produkte suchen..." className="w-full h-9 pl-9 pr-3 bg-white/[0.04] border border-white/[0.06] rounded-lg text-xs placeholder-white/25 focus:outline-none focus:border-emerald-500/40" />
      </div>

      <div className="bg-white/[0.02] border border-white/[0.06] rounded-xl overflow-hidden">
        {loading ? <div className="p-8 text-center text-white/20">Laden...</div> : paged.length === 0 ? (
          <div className="p-12 text-center"><Package className="w-10 h-10 text-white/10 mx-auto mb-3" /><p className="text-sm text-white/30">Keine Produkte</p></div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-white/[0.06]">
                    <th className="text-left text-[11px] font-medium text-white/30 uppercase tracking-wider px-5 py-3">Produkt</th>
                    <th className="text-left text-[11px] font-medium text-white/30 uppercase tracking-wider px-5 py-3">Kategorie</th>
                    <th className="text-left text-[11px] font-medium text-white/30 uppercase tracking-wider px-5 py-3">Status</th>
                    <th className="text-right text-[11px] font-medium text-white/30 uppercase tracking-wider px-5 py-3">Preis</th>
                    <th className="text-right text-[11px] font-medium text-white/30 uppercase tracking-wider px-5 py-3">Bewertung</th>
                    <th className="text-right text-[11px] font-medium text-white/30 uppercase tracking-wider px-5 py-3">Aktionen</th>
                  </tr>
                </thead>
                <tbody>
                  {paged.map((p) => (
                    <tr key={p.id} className="border-b border-white/[0.03] hover:bg-white/[0.02] transition-colors">
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3">
                          <img src={p.image + '?w=48&h=48&fit=crop'} alt="" className="w-10 h-10 rounded-lg object-cover bg-white/[0.04]" />
                          <div><p className="text-xs font-semibold">{p.name}</p><p className="text-[11px] text-white/25">{p.slug}</p></div>
                        </div>
                      </td>
                      <td className="px-5 py-3"><span className="text-xs text-white/40 capitalize">{p.category?.replace('-', ' ')}</span></td>
                      <td className="px-5 py-3">
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-medium ${p.inStock ? 'text-emerald-400 bg-emerald-500/10' : 'text-rose-400 bg-rose-500/10'}`}>
                          {p.inStock ? <><Check className="w-3 h-3" /> Auf Lager</> : 'Ausverkauft'}
                        </span>
                        {p.badge && <span className="ml-1.5 px-2 py-0.5 rounded-md text-[10px] font-medium bg-white/[0.06] text-white/40">{p.badge}</span>}
                      </td>
                      <td className="px-5 py-3 text-right">
                        <span className="text-xs font-bold">CHF {p.price?.toLocaleString('de-CH')}</span>
                        {p.originalPrice && <span className="text-[10px] text-white/20 line-through ml-1">CHF {p.originalPrice?.toLocaleString('de-CH')}</span>}
                      </td>
                      <td className="px-5 py-3 text-right"><span className="text-xs text-white/40">{p.rating} ({p.reviews})</span></td>
                      <td className="px-5 py-3 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button onClick={() => setEditProduct({ ...p })} className="w-7 h-7 rounded-md bg-white/[0.04] inline-flex items-center justify-center hover:bg-white/[0.08] transition-colors"><Pencil className="w-3 h-3 text-white/40" /></button>
                          <button onClick={() => deleteProduct(p.id)} className="w-7 h-7 rounded-md bg-white/[0.04] inline-flex items-center justify-center hover:bg-rose-500/20 transition-colors"><Trash2 className="w-3 h-3 text-white/40" /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {totalPages > 1 && (
              <div className="flex items-center justify-between px-5 py-3 border-t border-white/[0.06]">
                <p className="text-xs text-white/25">{filtered.length} Produkte</p>
                <div className="flex items-center gap-1">
                  <button disabled={page <= 1} onClick={() => setPage(p => p - 1)} className="w-8 h-8 rounded-md bg-white/[0.04] flex items-center justify-center disabled:opacity-30 hover:bg-white/[0.08]"><ChevronLeft className="w-4 h-4" /></button>
                  <span className="text-xs text-white/40 px-2">{page} / {totalPages}</span>
                  <button disabled={page >= totalPages} onClick={() => setPage(p => p + 1)} className="w-8 h-8 rounded-md bg-white/[0.04] flex items-center justify-center disabled:opacity-30 hover:bg-white/[0.08]"><ChevronRight className="w-4 h-4" /></button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Edit Modal */}
      <AnimatePresence>
        {editProduct && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setEditProduct(null)} className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[60]" />
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
              className="fixed inset-4 sm:inset-auto sm:top-[10%] sm:left-1/2 sm:-translate-x-1/2 sm:w-full sm:max-w-2xl bg-[#0f0f12] border border-white/[0.08] rounded-2xl shadow-2xl z-[61] overflow-y-auto max-h-[80vh]">
              <div className="sticky top-0 bg-[#0f0f12] border-b border-white/[0.06] px-6 py-4 flex items-center justify-between z-10">
                <h3 className="font-bold">{editProduct.isNew ? 'Neues Produkt' : 'Produkt bearbeiten'}</h3>
                <button onClick={() => setEditProduct(null)} className="w-8 h-8 rounded-lg bg-white/[0.04] flex items-center justify-center"><X className="w-4 h-4" /></button>
              </div>
              <div className="p-6 space-y-5">
                <div className="grid grid-cols-2 gap-4">
                  <div><label className="text-[11px] text-white/40 block mb-1.5">Produktname *</label><input value={editProduct.name} onChange={(e) => setEditProduct({...editProduct, name: e.target.value})} className="w-full h-9 px-3 bg-white/[0.04] border border-white/[0.06] rounded-lg text-xs focus:outline-none focus:border-emerald-500/40" /></div>
                  <div><label className="text-[11px] text-white/40 block mb-1.5">Slug *</label><input value={editProduct.slug} onChange={(e) => setEditProduct({...editProduct, slug: e.target.value})} className="w-full h-9 px-3 bg-white/[0.04] border border-white/[0.06] rounded-lg text-xs focus:outline-none focus:border-emerald-500/40" /></div>
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div><label className="text-[11px] text-white/40 block mb-1.5">Preis (CHF) *</label><input type="number" value={editProduct.price} onChange={(e) => setEditProduct({...editProduct, price: Number(e.target.value)})} className="w-full h-9 px-3 bg-white/[0.04] border border-white/[0.06] rounded-lg text-xs focus:outline-none focus:border-emerald-500/40" /></div>
                  <div><label className="text-[11px] text-white/40 block mb-1.5">Originalpreis</label><input type="number" value={editProduct.originalPrice || ''} onChange={(e) => setEditProduct({...editProduct, originalPrice: Number(e.target.value) || null})} className="w-full h-9 px-3 bg-white/[0.04] border border-white/[0.06] rounded-lg text-xs focus:outline-none focus:border-emerald-500/40" /></div>
                  <div><label className="text-[11px] text-white/40 block mb-1.5">Kategorie *</label>
                    <select value={editProduct.category} onChange={(e) => setEditProduct({...editProduct, category: e.target.value})} className="w-full h-9 px-3 bg-white/[0.04] border border-white/[0.06] rounded-lg text-xs focus:outline-none appearance-none">
                      <option value="e-scooter">E-Scooter</option><option value="e-motorraeder">E-Motorräder</option>
                      <option value="e-mopeds">E-Mopeds</option><option value="lieferfahrzeuge">Lieferfahrzeuge</option>
                      <option value="zubehoer">Zubehör</option><option value="ersatzteile">Ersatzteile</option>
                    </select>
                  </div>
                </div>
                <div><label className="text-[11px] text-white/40 block mb-1.5">Bild-URL *</label><input value={editProduct.image} onChange={(e) => setEditProduct({...editProduct, image: e.target.value})} className="w-full h-9 px-3 bg-white/[0.04] border border-white/[0.06] rounded-lg text-xs focus:outline-none focus:border-emerald-500/40" /></div>
                <div><label className="text-[11px] text-white/40 block mb-1.5">Kurzbeschreibung</label><input value={editProduct.shortDescription} onChange={(e) => setEditProduct({...editProduct, shortDescription: e.target.value})} className="w-full h-9 px-3 bg-white/[0.04] border border-white/[0.06] rounded-lg text-xs focus:outline-none focus:border-emerald-500/40" /></div>
                <div><label className="text-[11px] text-white/40 block mb-1.5">Beschreibung</label><textarea value={editProduct.description} onChange={(e) => setEditProduct({...editProduct, description: e.target.value})} rows={3} className="w-full px-3 py-2 bg-white/[0.04] border border-white/[0.06] rounded-lg text-xs focus:outline-none focus:border-emerald-500/40 resize-none" /></div>
                <div className="grid grid-cols-3 gap-4">
                  <div><label className="text-[11px] text-white/40 block mb-1.5">Monatl. Rate</label><input type="number" value={editProduct.monthlyPayment} onChange={(e) => setEditProduct({...editProduct, monthlyPayment: Number(e.target.value)})} className="w-full h-9 px-3 bg-white/[0.04] border border-white/[0.06] rounded-lg text-xs focus:outline-none" /></div>
                  <div><label className="text-[11px] text-white/40 block mb-1.5">Badge</label><input value={editProduct.badge || ''} onChange={(e) => setEditProduct({...editProduct, badge: e.target.value})} className="w-full h-9 px-3 bg-white/[0.04] border border-white/[0.06] rounded-lg text-xs focus:outline-none" placeholder="z.B. Bestseller" /></div>
                  <div className="flex items-end"><label className="flex items-center gap-2 cursor-pointer"><input type="checkbox" checked={editProduct.inStock} onChange={(e) => setEditProduct({...editProduct, inStock: e.target.checked})} className="accent-emerald-500" /><span className="text-xs text-white/50">Auf Lager</span></label></div>
                </div>
                <div className="flex gap-3 pt-2">
                  <button onClick={() => setEditProduct(null)} className="flex-1 h-10 bg-white/[0.04] border border-white/[0.06] rounded-lg text-xs font-medium hover:bg-white/[0.08] transition-colors">Abbrechen</button>
                  <button onClick={saveProduct} className="flex-1 h-10 bg-emerald-500 text-black rounded-lg text-xs font-bold hover:bg-emerald-400 transition-colors flex items-center justify-center gap-2"><Save className="w-3.5 h-3.5" /> Speichern</button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
