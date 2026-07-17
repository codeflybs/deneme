'use client';

import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import { Heart, ShoppingCart, Trash2, ArrowLeft, ArrowRight } from 'lucide-react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import CartDrawer from '@/components/CartDrawer';
import ProductCard from '@/components/ProductCard';
import { useWishlistStore } from '@/lib/stores/wishlist';
import { useCartStore } from '@/lib/stores/cart';

export default function WishlistPage() {
  const { items, removeItem } = useWishlistStore();
  const addToCart = useCartStore((s) => s.addItem);
  const openCart = useCartStore((s) => s.openCart);

  const handleMoveToCart = (product) => {
    addToCart(product, 1, product.colors?.[0]?.name || null);
    removeItem(product.id);
    openCart();
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white">
      <Header />
      <CartDrawer />

      <div className="pt-28 pb-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl sm:text-4xl font-bold mb-8">
            Meine <span className="bg-clip-text text-transparent bg-gradient-to-r from-emerald-400 to-cyan-400">Wunschliste</span>
          </h1>

          {items.length === 0 ? (
            <div className="text-center py-20">
              <Heart className="w-20 h-20 text-white/10 mx-auto mb-6" />
              <h2 className="text-2xl font-bold mb-3">Ihre Wunschliste ist leer</h2>
              <p className="text-white/40 mb-8">Speichern Sie Ihre Lieblingsprodukte für später</p>
              <Link href="/shop" className="inline-flex items-center gap-2 px-8 py-4 bg-emerald-500 text-black font-semibold rounded-full hover:bg-emerald-400 transition-colors">
                <ArrowLeft className="w-5 h-5" /> Zum Shop
              </Link>
            </div>
          ) : (
            <>
              <p className="text-sm text-white/40 mb-8">{items.length} Produkt{items.length !== 1 ? 'e' : ''} gespeichert</p>

              <div className="space-y-4">
                <AnimatePresence>
                  {items.map((product) => (
                    <motion.div
                      key={product.id}
                      layout
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, x: -100 }}
                      className="flex items-center gap-5 p-5 bg-white/[0.03] border border-white/[0.06] rounded-2xl"
                    >
                      <Link href={`/product/${product.slug}`}>
                        <img src={product.image + '?w=160&h=160&fit=crop'} alt={product.name} className="w-24 h-24 rounded-xl object-cover" />
                      </Link>
                      <div className="flex-1 min-w-0">
                        <Link href={`/product/${product.slug}`}>
                          <h3 className="font-bold text-lg hover:text-emerald-400 transition-colors">{product.name}</h3>
                        </Link>
                        <p className="text-sm text-white/30">{product.shortDescription}</p>
                        <p className="text-lg font-bold mt-2">CHF {product.price?.toLocaleString('de-CH')}</p>
                      </div>
                      <div className="flex gap-2 flex-shrink-0">
                        <motion.button
                          whileTap={{ scale: 0.95 }}
                          onClick={() => handleMoveToCart(product)}
                          className="h-10 px-5 bg-emerald-500 text-black font-semibold rounded-xl text-sm hover:bg-emerald-400 transition-colors flex items-center gap-2"
                        >
                          <ShoppingCart className="w-4 h-4" /> In den Warenkorb
                        </motion.button>
                        <button
                          onClick={() => removeItem(product.id)}
                          className="w-10 h-10 rounded-xl bg-white/[0.05] flex items-center justify-center text-white/30 hover:bg-rose-500/20 hover:text-rose-400 transition-all"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>

              <div className="flex justify-center mt-8">
                <Link href="/shop" className="inline-flex items-center gap-2 text-sm text-white/40 hover:text-emerald-400 transition-colors">
                  <ArrowLeft className="w-4 h-4" /> Weiter einkaufen
                </Link>
              </div>
            </>
          )}
        </div>
      </div>

      <Footer />
    </div>
  );
}
