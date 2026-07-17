'use client';

import { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search, SlidersHorizontal, Grid3X3, List, X, ChevronDown,
  ArrowUpDown, Star, Battery, Gauge, Zap, Filter, Tag
} from 'lucide-react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import CartDrawer from '@/components/CartDrawer';
import ProductCard from '@/components/ProductCard';

const SORT_OPTIONS = [
  { value: 'order', label: 'Empfohlen' },
  { value: 'price_asc', label: 'Preis: Niedrig-Hoch' },
  { value: 'price_desc', label: 'Preis: Hoch-Niedrig' },
  { value: 'newest', label: 'Neueste' },
  { value: 'rating', label: 'Beste Bewertung' },
];

export default function ShopPage() {
  const searchParams = useSearchParams();
  const initialCategory = searchParams.get('category') || 'all';
  const initialSearch = searchParams.get('search') || '';

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState(initialSearch);
  const [activeCategory, setActiveCategory] = useState(initialCategory);
  const [sortBy, setSortBy] = useState('order');
  const [viewMode, setViewMode] = useState('grid');
  const [priceRange, setPriceRange] = useState([0, 25000]);
  const [showFilters, setShowFilters] = useState(false);
  const [selectedColors, setSelectedColors] = useState([]);
  const [onlyInStock, setOnlyInStock] = useState(false);
  const [onlyOnSale, setOnlyOnSale] = useState(false);
  const [sortOpen, setSortOpen] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [prodsRes, catsRes] = await Promise.all([
          fetch('/api/products'),
          fetch('/api/categories'),
        ]);
        setProducts(await prodsRes.json());
        setCategories(await catsRes.json());
      } catch (err) {
        console.error('Error fetching data:', err);
      }
      setLoading(false);
    };
    fetchData();
  }, []);

  const allColors = useMemo(() => {
    const colorSet = new Map();
    products.forEach(p => p.colors?.forEach(c => colorSet.set(c.name, c.hex)));
    return Array.from(colorSet.entries()).map(([name, hex]) => ({ name, hex }));
  }, [products]);

  const filteredProducts = useMemo(() => {
    let result = [...products];
    if (activeCategory !== 'all') result = result.filter(p => p.category === activeCategory);
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter(p =>
        p.name.toLowerCase().includes(q) ||
        p.description?.toLowerCase().includes(q) ||
        p.category?.toLowerCase().includes(q)
      );
    }
    result = result.filter(p => p.price >= priceRange[0] && p.price <= priceRange[1]);
    if (selectedColors.length > 0) {
      result = result.filter(p => p.colors?.some(c => selectedColors.includes(c.name)));
    }
    if (onlyInStock) result = result.filter(p => p.inStock);
    if (onlyOnSale) result = result.filter(p => p.originalPrice);

    switch (sortBy) {
      case 'price_asc': result.sort((a, b) => a.price - b.price); break;
      case 'price_desc': result.sort((a, b) => b.price - a.price); break;
      case 'newest': result.sort((a, b) => (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0)); break;
      case 'rating': result.sort((a, b) => (b.rating || 0) - (a.rating || 0)); break;
      default: result.sort((a, b) => (a.order || 0) - (b.order || 0));
    }
    return result;
  }, [products, activeCategory, searchQuery, priceRange, selectedColors, onlyInStock, onlyOnSale, sortBy]);

  const activeFilterCount = (activeCategory !== 'all' ? 1 : 0) + selectedColors.length + (onlyInStock ? 1 : 0) + (onlyOnSale ? 1 : 0) + (priceRange[0] > 0 || priceRange[1] < 25000 ? 1 : 0);

  const clearFilters = () => {
    setActiveCategory('all');
    setSelectedColors([]);
    setOnlyInStock(false);
    setOnlyOnSale(false);
    setPriceRange([0, 25000]);
    setSearchQuery('');
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white">
      <Header />
      <CartDrawer />

      {/* Hero */}
      <div className="pt-20 pb-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-8">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center">
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold mb-4">
              Online <span className="bg-clip-text text-transparent bg-gradient-to-r from-emerald-400 to-cyan-400">Shop</span>
            </h1>
            <p className="text-lg text-white/40 max-w-2xl mx-auto">
              Entdecken Sie unsere Premium-Kollektion an Elektrofahrzeugen und Zubehör
            </p>
          </motion.div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        {/* Toolbar */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
          {/* Search */}
          <div className="relative w-full sm:w-80">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Produkte suchen..."
              className="w-full pl-10 pr-4 py-3 bg-white/[0.04] border border-white/10 rounded-xl text-sm text-white placeholder-white/30 focus:outline-none focus:border-emerald-500/50 transition-all"
            />
            {searchQuery && (
              <button onClick={() => setSearchQuery('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto">
            {/* Filter toggle (mobile) */}
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="lg:hidden flex items-center gap-2 px-4 py-3 bg-white/[0.04] border border-white/10 rounded-xl text-sm hover:bg-white/[0.08] transition-colors"
            >
              <Filter className="w-4 h-4" />
              Filter
              {activeFilterCount > 0 && (
                <span className="w-5 h-5 bg-emerald-500 rounded-full text-[10px] text-black font-bold flex items-center justify-center">{activeFilterCount}</span>
              )}
            </button>

            {/* Sort */}
            <div className="relative">
              <button
                onClick={() => setSortOpen(!sortOpen)}
                className="flex items-center gap-2 px-4 py-3 bg-white/[0.04] border border-white/10 rounded-xl text-sm hover:bg-white/[0.08] transition-colors"
              >
                <ArrowUpDown className="w-4 h-4" />
                <span className="hidden sm:inline">{SORT_OPTIONS.find(o => o.value === sortBy)?.label}</span>
                <ChevronDown className="w-3.5 h-3.5" />
              </button>
              <AnimatePresence>
                {sortOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 8 }}
                    className="absolute right-0 top-14 w-52 bg-[#141414] border border-white/10 rounded-xl shadow-2xl overflow-hidden z-20"
                  >
                    {SORT_OPTIONS.map((opt) => (
                      <button
                        key={opt.value}
                        onClick={() => { setSortBy(opt.value); setSortOpen(false); }}
                        className={`w-full text-left px-4 py-2.5 text-sm hover:bg-white/[0.06] transition-colors ${
                          sortBy === opt.value ? 'text-emerald-400 bg-emerald-500/5' : 'text-white/60'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* View toggle */}
            <div className="flex bg-white/[0.04] border border-white/10 rounded-xl overflow-hidden">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-3 transition-colors ${viewMode === 'grid' ? 'bg-emerald-500/10 text-emerald-400' : 'text-white/40 hover:text-white'}`}
              >
                <Grid3X3 className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-3 transition-colors ${viewMode === 'list' ? 'bg-emerald-500/10 text-emerald-400' : 'text-white/40 hover:text-white'}`}
              >
                <List className="w-4 h-4" />
              </button>
            </div>

            <span className="text-sm text-white/30 ml-2 hidden sm:block">
              {filteredProducts.length} Produkte
            </span>
          </div>
        </div>

        <div className="flex gap-8">
          {/* Sidebar Filters */}
          <aside className={`w-64 flex-shrink-0 space-y-6 ${showFilters ? 'fixed inset-0 z-50 bg-[#0a0a0a] p-6 overflow-y-auto lg:relative lg:inset-auto lg:z-auto lg:bg-transparent lg:p-0' : 'hidden lg:block'}`}>
            {showFilters && (
              <div className="flex items-center justify-between lg:hidden mb-4">
                <h3 className="text-lg font-bold">Filter</h3>
                <button onClick={() => setShowFilters(false)} className="w-10 h-10 rounded-full bg-white/[0.05] flex items-center justify-center">
                  <X className="w-5 h-5" />
                </button>
              </div>
            )}

            {activeFilterCount > 0 && (
              <button onClick={clearFilters} className="text-sm text-emerald-400 hover:underline">
                Alle Filter zurücksetzen ({activeFilterCount})
              </button>
            )}

            {/* Categories */}
            <div className="p-5 bg-white/[0.03] border border-white/[0.06] rounded-2xl">
              <h4 className="text-sm font-semibold uppercase tracking-wider text-white/40 mb-3">Kategorien</h4>
              <div className="space-y-1">
                <button
                  onClick={() => setActiveCategory('all')}
                  className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                    activeCategory === 'all' ? 'bg-emerald-500/10 text-emerald-400' : 'text-white/50 hover:bg-white/[0.04] hover:text-white'
                  }`}
                >
                  Alle Produkte
                </button>
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => setActiveCategory(cat.slug)}
                    className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                      activeCategory === cat.slug ? 'bg-emerald-500/10 text-emerald-400' : 'text-white/50 hover:bg-white/[0.04] hover:text-white'
                    }`}
                  >
                    {cat.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Price */}
            <div className="p-5 bg-white/[0.03] border border-white/[0.06] rounded-2xl">
              <h4 className="text-sm font-semibold uppercase tracking-wider text-white/40 mb-3">Preis (CHF)</h4>
              <div className="flex items-center gap-3">
                <input
                  type="number"
                  value={priceRange[0]}
                  onChange={(e) => setPriceRange([Number(e.target.value), priceRange[1]])}
                  className="w-full px-3 py-2 bg-white/[0.04] border border-white/10 rounded-lg text-sm focus:outline-none focus:border-emerald-500/50"
                  placeholder="Min"
                />
                <span className="text-white/20">–</span>
                <input
                  type="number"
                  value={priceRange[1]}
                  onChange={(e) => setPriceRange([priceRange[0], Number(e.target.value)])}
                  className="w-full px-3 py-2 bg-white/[0.04] border border-white/10 rounded-lg text-sm focus:outline-none focus:border-emerald-500/50"
                  placeholder="Max"
                />
              </div>
              <input
                type="range"
                min={0}
                max={25000}
                step={500}
                value={priceRange[1]}
                onChange={(e) => setPriceRange([priceRange[0], Number(e.target.value)])}
                className="w-full mt-3 accent-emerald-500"
              />
            </div>

            {/* Colors */}
            <div className="p-5 bg-white/[0.03] border border-white/[0.06] rounded-2xl">
              <h4 className="text-sm font-semibold uppercase tracking-wider text-white/40 mb-3">Farben</h4>
              <div className="flex flex-wrap gap-2">
                {allColors.map((color) => (
                  <button
                    key={color.name}
                    onClick={() => setSelectedColors(prev => prev.includes(color.name) ? prev.filter(c => c !== color.name) : [...prev, color.name])}
                    className={`w-8 h-8 rounded-full border-2 transition-all ${
                      selectedColors.includes(color.name) ? 'border-emerald-500 scale-110' : 'border-white/10 hover:border-white/30'
                    }`}
                    style={{ backgroundColor: color.hex }}
                    title={color.name}
                  />
                ))}
              </div>
            </div>

            {/* Toggles */}
            <div className="p-5 bg-white/[0.03] border border-white/[0.06] rounded-2xl space-y-3">
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={onlyInStock}
                  onChange={(e) => setOnlyInStock(e.target.checked)}
                  className="accent-emerald-500 w-4 h-4"
                />
                <span className="text-sm text-white/60">Nur auf Lager</span>
              </label>
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={onlyOnSale}
                  onChange={(e) => setOnlyOnSale(e.target.checked)}
                  className="accent-emerald-500 w-4 h-4"
                />
                <span className="text-sm text-white/60">Nur Angebote</span>
              </label>
            </div>

            {showFilters && (
              <button
                onClick={() => setShowFilters(false)}
                className="w-full py-3 bg-emerald-500 text-black font-semibold rounded-xl lg:hidden"
              >
                {filteredProducts.length} Produkte anzeigen
              </button>
            )}
          </aside>

          {/* Products Grid */}
          <div className="flex-1 min-w-0">
            {loading ? (
              <div className={`grid gap-6 ${viewMode === 'grid' ? 'grid-cols-1 sm:grid-cols-2 xl:grid-cols-3' : 'grid-cols-1'}`}>
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="rounded-2xl bg-white/[0.03] border border-white/[0.06] animate-pulse">
                    <div className="aspect-[4/3] bg-white/[0.04] rounded-t-2xl" />
                    <div className="p-5 space-y-3">
                      <div className="h-3 bg-white/[0.06] rounded w-1/3" />
                      <div className="h-5 bg-white/[0.06] rounded w-2/3" />
                      <div className="h-3 bg-white/[0.06] rounded w-full" />
                      <div className="h-6 bg-white/[0.06] rounded w-1/2" />
                    </div>
                  </div>
                ))}
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="text-center py-20">
                <p className="text-lg text-white/40 mb-4">Keine Produkte gefunden</p>
                <button onClick={clearFilters} className="px-6 py-3 bg-emerald-500 text-black font-semibold rounded-full hover:bg-emerald-400 transition-colors">
                  Filter zurücksetzen
                </button>
              </div>
            ) : (
              <div className={`grid gap-6 ${viewMode === 'grid' ? 'grid-cols-1 sm:grid-cols-2 xl:grid-cols-3' : 'grid-cols-1'}`}>
                {filteredProducts.map((product) => (
                  <ProductCard key={product.id} product={product} viewMode={viewMode} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}
