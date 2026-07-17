'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { Heart, ShoppingCart, ArrowRight, Star, Battery, Gauge, Zap, Eye } from 'lucide-react';
import { useCartStore } from '@/lib/stores/cart';
import { useWishlistStore } from '@/lib/stores/wishlist';

export default function ProductCard({ product, viewMode = 'grid' }) {
  const [isHovered, setIsHovered] = useState(false);
  const addToCart = useCartStore((s) => s.addItem);
  const openCart = useCartStore((s) => s.openCart);
  const toggleWishlist = useWishlistStore((s) => s.toggleItem);
  const isInWishlist = useWishlistStore((s) => s.isInWishlist(product.id));

  const handleAddToCart = (e) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart(product, 1, product.colors?.[0]?.name || null);
    openCart();
  };

  const handleToggleWishlist = (e) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(product);
  };

  if (viewMode === 'list') {
    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex gap-6 p-4 rounded-2xl bg-white/[0.03] border border-white/[0.06] hover:border-emerald-500/20 transition-all group"
      >
        <Link href={`/product/${product.slug}`} className="relative w-48 h-36 flex-shrink-0 rounded-xl overflow-hidden">
          <img src={product.image + '?w=400&h=300&fit=crop'} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
          {product.badge && (
            <span className={`absolute top-2 left-2 px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider ${
              product.badge === 'Bestseller' ? 'bg-emerald-500/20 text-emerald-400' :
              product.badge === 'Neu' ? 'bg-cyan-500/20 text-cyan-400' :
              product.badge === 'Premium' ? 'bg-amber-500/20 text-amber-400' :
              'bg-rose-500/20 text-rose-400'
            }`}>{product.badge}</span>
          )}
        </Link>
        <div className="flex-1 flex flex-col justify-between py-1">
          <div>
            <p className="text-xs text-white/30 uppercase tracking-widest mb-1">{product.category?.replace('-', ' ')}</p>
            <Link href={`/product/${product.slug}`}>
              <h3 className="text-lg font-bold hover:text-emerald-400 transition-colors">{product.name}</h3>
            </Link>
            <p className="text-sm text-white/40 mt-1 line-clamp-2">{product.shortDescription}</p>
            <div className="flex gap-4 mt-2 text-xs text-white/30">
              {product.specs?.range && <span className="flex items-center gap-1"><Battery className="w-3 h-3 text-emerald-500" />{product.specs.range}</span>}
              {product.specs?.topSpeed && <span className="flex items-center gap-1"><Gauge className="w-3 h-3 text-cyan-500" />{product.specs.topSpeed}</span>}
              {product.specs?.motor && <span className="flex items-center gap-1"><Zap className="w-3 h-3 text-amber-500" />{product.specs.motor}</span>}
            </div>
          </div>
          <div className="flex items-center justify-between">
            <div>
              <span className="text-xl font-bold">CHF {product.price?.toLocaleString('de-CH')}</span>
              {product.originalPrice && <span className="text-sm text-white/30 line-through ml-2">CHF {product.originalPrice?.toLocaleString('de-CH')}</span>}
              <p className="text-xs text-emerald-400">ab CHF {product.monthlyPayment}.-/Mt.</p>
            </div>
            <div className="flex gap-2">
              <button onClick={handleToggleWishlist} className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${isInWishlist ? 'bg-rose-500/20 text-rose-400' : 'bg-white/[0.05] text-white/40 hover:bg-white/10'}`}>
                <Heart className={`w-4 h-4 ${isInWishlist ? 'fill-current' : ''}`} />
              </button>
              <button onClick={handleAddToCart} className="h-10 px-5 bg-emerald-500 text-black font-semibold rounded-xl text-sm hover:bg-emerald-400 transition-colors flex items-center gap-2">
                <ShoppingCart className="w-4 h-4" /> In den Warenkorb
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="group relative rounded-2xl overflow-hidden bg-gradient-to-b from-white/[0.06] to-white/[0.02] border border-white/[0.06] hover:border-emerald-500/20 transition-all duration-500"
    >
      {product.badge && (
        <div className="absolute top-4 left-4 z-10">
          <span className={`px-3 py-1 rounded-full text-xs font-semibold tracking-wider uppercase ${
            product.badge === 'Bestseller' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' :
            product.badge === 'Neu' ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30' :
            product.badge === 'Premium' ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30' :
            product.badge === 'Angebot' ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30' :
            'bg-white/10 text-white/80 border border-white/20'
          }`}>{product.badge}</span>
        </div>
      )}

      <div className="absolute top-4 right-4 z-10 flex flex-col gap-2">
        <motion.button
          initial={{ opacity: 0 }}
          animate={{ opacity: isHovered ? 1 : 0 }}
          onClick={handleToggleWishlist}
          className={`w-9 h-9 rounded-full flex items-center justify-center backdrop-blur-sm transition-all ${
            isInWishlist ? 'bg-rose-500/30 text-rose-400' : 'bg-black/30 text-white hover:bg-black/50'
          }`}
        >
          <Heart className={`w-4 h-4 ${isInWishlist ? 'fill-current' : ''}`} />
        </motion.button>
        <motion.button
          initial={{ opacity: 0 }}
          animate={{ opacity: isHovered ? 1 : 0 }}
          transition={{ delay: 0.05 }}
          onClick={handleAddToCart}
          className="w-9 h-9 rounded-full bg-emerald-500/90 text-black flex items-center justify-center backdrop-blur-sm hover:bg-emerald-400 transition-all"
        >
          <ShoppingCart className="w-4 h-4" />
        </motion.button>
      </div>

      <Link href={`/product/${product.slug}`}>
        <div className="relative aspect-[4/3] overflow-hidden">
          <motion.img
            src={product.image + '?w=600&h=450&fit=crop&auto=format'}
            alt={product.name}
            className="w-full h-full object-cover"
            animate={{ scale: isHovered ? 1.06 : 1 }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a] via-transparent to-transparent" />
        </div>

        <div className="p-5">
          <p className="text-[10px] text-white/30 uppercase tracking-[0.2em] mb-1.5">{product.category?.replace('-', ' ')}</p>
          <h3 className="text-lg font-bold mb-1 group-hover:text-emerald-400 transition-colors">{product.name}</h3>
          <p className="text-xs text-white/40 mb-3 line-clamp-1">{product.shortDescription}</p>

          <div className="flex items-center gap-3 mb-3 text-[11px] text-white/30">
            {product.specs?.range && <span className="flex items-center gap-1"><Battery className="w-3 h-3 text-emerald-500" />{product.specs.range}</span>}
            {product.specs?.topSpeed && <span className="flex items-center gap-1"><Gauge className="w-3 h-3 text-cyan-500" />{product.specs.topSpeed}</span>}
            {product.specs?.motor && <span className="flex items-center gap-1"><Zap className="w-3 h-3 text-amber-500" />{product.specs.motor}</span>}
          </div>

          <div className="flex gap-1.5 mb-3">
            {product.colors?.map((c, i) => (
              <div key={i} className="w-4 h-4 rounded-full border border-white/10" style={{ backgroundColor: c.hex }} />
            ))}
          </div>

          <div className="flex items-end justify-between">
            <div>
              <div className="flex items-baseline gap-2">
                <span className="text-xl font-bold">CHF {product.price?.toLocaleString('de-CH')}</span>
                {product.originalPrice && <span className="text-xs text-white/25 line-through">CHF {product.originalPrice?.toLocaleString('de-CH')}</span>}
              </div>
              <p className="text-[11px] text-emerald-400 mt-0.5">ab CHF {product.monthlyPayment}.-/Mt.</p>
            </div>
            <div className="flex items-center gap-0.5">
              {[...Array(5)].map((_, i) => <Star key={i} className="w-3 h-3 fill-amber-400 text-amber-400" />)}
              <span className="text-[10px] text-white/30 ml-1">{product.rating}</span>
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
