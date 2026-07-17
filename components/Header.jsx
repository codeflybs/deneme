'use client';

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Zap, Heart, ShoppingCart, Menu, X, Globe, Search,
  ChevronDown, User, ArrowRight
} from 'lucide-react';
import { useCartStore } from '@/lib/stores/cart';
import { useWishlistStore } from '@/lib/stores/wishlist';
import { useAuthStore } from '@/lib/stores/auth';

export default function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const searchRef = useRef(null);
  const pathname = usePathname();
  const isHome = pathname === '/';

  const cartItems = useCartStore((s) => s.items);
  const openCart = useCartStore((s) => s.openCart);
  const wishlistItems = useWishlistStore((s) => s.items);
  const authUser = useAuthStore((s) => s.user);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (searchQuery.length >= 2) {
      const timer = setTimeout(async () => {
        try {
          const res = await fetch(`/api/products?search=${encodeURIComponent(searchQuery)}&limit=5`);
          const data = await res.json();
          setSearchResults(data);
        } catch { setSearchResults([]); }
      }, 300);
      return () => clearTimeout(timer);
    } else {
      setSearchResults([]);
    }
  }, [searchQuery]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setSearchOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const navItems = [
    { label: 'Home', href: '/' },
    { label: 'Shop', href: '/shop' },
    { label: 'Konfigurator', href: '/#konfigurator' },
    { label: 'Über uns', href: '/#ueber-uns' },
    { label: 'Kontakt', href: '/#kontakt' },
  ];

  const cartItemCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <>
      <motion.header
        initial={false}
        animate={{
          backgroundColor: scrolled || !isHome ? 'rgba(10,10,10,0.95)' : 'rgba(10,10,10,0)',
        }}
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${scrolled || !isHome ? 'backdrop-blur-xl border-b border-white/5' : ''}`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            <Link href="/" className="flex items-center gap-2 group">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-cyan-500 flex items-center justify-center group-hover:scale-105 transition-transform">
                <Zap className="w-6 h-6 text-black" />
              </div>
              <span className="text-xl font-bold tracking-tight">
                VOLT<span className="text-emerald-400">RIDE</span>
              </span>
            </Link>

            <nav className="hidden lg:flex items-center gap-8">
              {navItems.map((item) => (
                <Link
                  key={item.label}
                  href={item.href}
                  className={`text-sm font-medium transition-colors relative group ${
                    pathname === item.href ? 'text-emerald-400' : 'text-white/60 hover:text-white'
                  }`}
                >
                  {item.label}
                  <span className={`absolute -bottom-1 left-0 h-[2px] bg-emerald-500 transition-all duration-300 ${
                    pathname === item.href ? 'w-full' : 'w-0 group-hover:w-full'
                  }`} />
                </Link>
              ))}
            </nav>

            <div className="hidden lg:flex items-center gap-3">
              {/* Search */}
              <div ref={searchRef} className="relative">
                <button
                  onClick={() => setSearchOpen(!searchOpen)}
                  className="w-10 h-10 rounded-full bg-white/[0.05] border border-white/[0.08] flex items-center justify-center hover:bg-white/10 transition-colors"
                >
                  <Search className="w-4.5 h-4.5 text-white/60" />
                </button>

                <AnimatePresence>
                  {searchOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 8, scale: 0.95 }}
                      className="absolute right-0 top-14 w-96 bg-[#141414] border border-white/10 rounded-2xl shadow-2xl overflow-hidden"
                    >
                      <div className="p-4">
                        <div className="relative">
                          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
                          <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Produkte suchen..."
                            className="w-full pl-10 pr-4 py-3 bg-white/[0.04] border border-white/10 rounded-xl text-white placeholder-white/30 focus:outline-none focus:border-emerald-500/50 text-sm"
                            autoFocus
                          />
                        </div>
                      </div>

                      {searchResults.length > 0 && (
                        <div className="border-t border-white/5 max-h-80 overflow-y-auto">
                          {searchResults.map((product) => (
                            <Link
                              key={product.id}
                              href={`/product/${product.slug}`}
                              onClick={() => { setSearchOpen(false); setSearchQuery(''); }}
                              className="flex items-center gap-3 p-3 hover:bg-white/[0.04] transition-colors"
                            >
                              <img
                                src={product.image + '?w=80&h=80&fit=crop'}
                                alt={product.name}
                                className="w-12 h-12 rounded-lg object-cover"
                              />
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium truncate">{product.name}</p>
                                <p className="text-xs text-white/40">{product.category}</p>
                              </div>
                              <span className="text-sm font-semibold text-emerald-400">
                                CHF {product.price?.toLocaleString('de-CH')}
                              </span>
                            </Link>
                          ))}
                          <Link
                            href={`/shop?search=${encodeURIComponent(searchQuery)}`}
                            onClick={() => { setSearchOpen(false); setSearchQuery(''); }}
                            className="flex items-center justify-center gap-2 p-3 text-sm text-emerald-400 hover:bg-white/[0.04] transition-colors border-t border-white/5"
                          >
                            Alle Ergebnisse anzeigen <ArrowRight className="w-4 h-4" />
                          </Link>
                        </div>
                      )}

                      {searchQuery.length >= 2 && searchResults.length === 0 && (
                        <div className="p-6 text-center text-sm text-white/30 border-t border-white/5">
                          Keine Produkte gefunden
                        </div>
                      )}

                      {searchQuery.length < 2 && (
                        <div className="p-4 border-t border-white/5">
                          <p className="text-xs text-white/30 mb-2">Beliebte Suchen</p>
                          <div className="flex flex-wrap gap-2">
                            {['E-Scooter', 'E-Motorrad', 'Premium', 'Enduro'].map((term) => (
                              <button
                                key={term}
                                onClick={() => setSearchQuery(term)}
                                className="px-3 py-1.5 bg-white/[0.04] rounded-lg text-xs text-white/50 hover:text-white hover:bg-white/[0.08] transition-colors"
                              >
                                {term}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <button className="flex items-center gap-2 text-sm text-white/60 hover:text-white transition-colors">
                <Globe className="w-4 h-4" />
                DE
              </button>

              <Link href="/wishlist" className="relative w-10 h-10 rounded-full bg-white/[0.05] border border-white/[0.08] flex items-center justify-center hover:bg-white/10 transition-colors">
                <Heart className="w-4.5 h-4.5 text-white/60" />
                {wishlistItems.length > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 bg-rose-500 rounded-full flex items-center justify-center text-[10px] font-bold text-white">
                    {wishlistItems.length}
                  </span>
                )}
              </Link>

              <button
                onClick={openCart}
                className="relative w-10 h-10 rounded-full bg-white/[0.05] border border-white/[0.08] flex items-center justify-center hover:bg-white/10 transition-colors"
              >
                <ShoppingCart className="w-4.5 h-4.5 text-white/60" />
                {cartItemCount > 0 && (
                  <motion.span
                    key={cartItemCount}
                    initial={{ scale: 0.5 }}
                    animate={{ scale: 1 }}
                    className="absolute -top-1 -right-1 w-5 h-5 bg-emerald-500 rounded-full flex items-center justify-center text-[10px] font-bold text-black"
                  >
                    {cartItemCount}
                  </motion.span>
                )}
              </button>

              <Link
                href={authUser ? '/account' : '/login'}
                className="w-10 h-10 rounded-full bg-white/[0.05] border border-white/[0.08] flex items-center justify-center hover:bg-white/10 transition-colors"
                title={authUser ? authUser.firstName : 'Anmelden'}
              >
                {authUser ? (
                  <span className="text-sm font-bold text-emerald-400">{authUser.firstName?.charAt(0)}</span>
                ) : (
                  <User className="w-4.5 h-4.5 text-white/60" />
                )}
              </Link>

              <Link
                href="/shop"
                className="px-5 py-2.5 bg-emerald-500 text-black text-sm font-semibold rounded-full hover:bg-emerald-400 transition-colors"
              >
                Jetzt kaufen
              </Link>
            </div>

            {/* Mobile menu button */}
            <div className="flex lg:hidden items-center gap-2">
              <button
                onClick={openCart}
                className="relative w-10 h-10 rounded-full bg-white/[0.05] flex items-center justify-center"
              >
                <ShoppingCart className="w-5 h-5" />
                {cartItemCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 bg-emerald-500 rounded-full flex items-center justify-center text-[10px] font-bold text-black">
                    {cartItemCount}
                  </span>
                )}
              </button>
              <button
                onClick={() => setMenuOpen(!menuOpen)}
                className="w-10 h-10 rounded-full bg-white/[0.05] flex items-center justify-center"
              >
                {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile menu */}
        <AnimatePresence>
          {menuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="lg:hidden bg-[#0a0a0a]/98 backdrop-blur-xl border-t border-white/5"
            >
              <div className="px-6 py-6 space-y-3">
                {navItems.map((item) => (
                  <Link
                    key={item.label}
                    href={item.href}
                    onClick={() => setMenuOpen(false)}
                    className={`block text-lg font-medium py-2 transition-colors ${
                      pathname === item.href ? 'text-emerald-400' : 'text-white/80 hover:text-emerald-400'
                    }`}
                  >
                    {item.label}
                  </Link>
                ))}
                <div className="flex gap-3 pt-4">
                  <Link href="/wishlist" onClick={() => setMenuOpen(false)} className="flex-1 py-3 bg-white/[0.05] text-white text-center font-semibold rounded-full">
                    Wishlist ({wishlistItems.length})
                  </Link>
                  <Link href="/shop" onClick={() => setMenuOpen(false)} className="flex-1 py-3 bg-emerald-500 text-black text-center font-semibold rounded-full">
                    Shop
                  </Link>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.header>
    </>
  );
}
