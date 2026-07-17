'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import {
  Minus, Plus, Trash2, ShoppingBag, ArrowRight, ArrowLeft,
  Tag, Truck, Shield, RotateCcw, CreditCard, Lock, X
} from 'lucide-react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import CartDrawer from '@/components/CartDrawer';
import ProductCard from '@/components/ProductCard';
import { useCartStore } from '@/lib/stores/cart';

export default function CartPage() {
  const { items, removeItem, updateQuantity, clearCart, applyCoupon, removeCoupon, couponCode, couponDiscount } = useCartStore();
  const [couponInput, setCouponInput] = useState('');
  const [couponMsg, setCouponMsg] = useState('');
  const [allProducts, setAllProducts] = useState([]);

  const subtotal = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const discount = Math.round(subtotal * (couponDiscount / 100));
  const shipping = subtotal >= 500 ? 0 : (subtotal > 0 ? 29 : 0);
  const tax = Math.round((subtotal - discount) * 0.081);
  const total = subtotal - discount + shipping + tax;

  const handleCoupon = () => {
    const success = applyCoupon(couponInput);
    setCouponMsg(success ? 'Gutschein erfolgreich angewendet!' : 'Ungültiger Gutscheincode');
    if (success) setCouponInput('');
    setTimeout(() => setCouponMsg(''), 3000);
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white">
      <Header />
      <CartDrawer />

      <div className="pt-28 pb-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-8">
            <h1 className="text-3xl sm:text-4xl font-bold">Warenkorb</h1>
            {items.length > 0 && (
              <button onClick={clearCart} className="text-sm text-white/30 hover:text-rose-400 transition-colors">
                Alle entfernen
              </button>
            )}
          </div>

          {items.length === 0 ? (
            <div className="text-center py-20">
              <ShoppingBag className="w-20 h-20 text-white/10 mx-auto mb-6" />
              <h2 className="text-2xl font-bold mb-3">Ihr Warenkorb ist leer</h2>
              <p className="text-white/40 mb-8">Entdecken Sie unsere Premium-Elektrofahrzeuge</p>
              <Link href="/shop" className="inline-flex items-center gap-2 px-8 py-4 bg-emerald-500 text-black font-semibold rounded-full hover:bg-emerald-400 transition-colors">
                <ArrowLeft className="w-5 h-5" /> Zum Shop
              </Link>
            </div>
          ) : (
            <div className="grid lg:grid-cols-3 gap-8">
              {/* Items */}
              <div className="lg:col-span-2 space-y-4">
                <AnimatePresence>
                  {items.map((item) => (
                    <motion.div
                      key={`${item.product.id}-${item.selectedColor}`}
                      layout
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, x: -100, height: 0 }}
                      className="flex gap-5 p-5 bg-white/[0.03] border border-white/[0.06] rounded-2xl"
                    >
                      <Link href={`/product/${item.product.slug}`}>
                        <img
                          src={item.product.image + '?w=200&h=200&fit=crop'}
                          alt={item.product.name}
                          className="w-28 h-28 rounded-xl object-cover flex-shrink-0"
                        />
                      </Link>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <Link href={`/product/${item.product.slug}`}>
                              <h3 className="font-bold text-lg hover:text-emerald-400 transition-colors">{item.product.name}</h3>
                            </Link>
                            <p className="text-sm text-white/30 mt-0.5">{item.product.category?.replace('-', ' ')}</p>
                            {item.selectedColor && <p className="text-xs text-white/40 mt-1">Farbe: {item.selectedColor}</p>}
                          </div>
                          <button
                            onClick={() => removeItem(item.product.id, item.selectedColor)}
                            className="w-9 h-9 rounded-lg bg-white/[0.05] flex items-center justify-center text-white/30 hover:bg-rose-500/20 hover:text-rose-400 transition-all flex-shrink-0"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                        <div className="flex items-end justify-between mt-4">
                          <div className="flex items-center bg-white/[0.04] border border-white/10 rounded-lg">
                            <button
                              onClick={() => updateQuantity(item.product.id, item.quantity - 1, item.selectedColor)}
                              className="w-9 h-9 flex items-center justify-center hover:bg-white/[0.06] transition-colors rounded-l-lg"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="w-10 h-9 flex items-center justify-center font-medium text-sm border-x border-white/10">{item.quantity}</span>
                            <button
                              onClick={() => updateQuantity(item.product.id, item.quantity + 1, item.selectedColor)}
                              className="w-9 h-9 flex items-center justify-center hover:bg-white/[0.06] transition-colors rounded-r-lg"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          <div className="text-right">
                            <p className="text-lg font-bold">CHF {(item.product.price * item.quantity).toLocaleString('de-CH')}</p>
                            {item.quantity > 1 && <p className="text-xs text-white/30">CHF {item.product.price.toLocaleString('de-CH')} pro Stück</p>}
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>

                <Link href="/shop" className="inline-flex items-center gap-2 text-sm text-white/40 hover:text-emerald-400 transition-colors mt-4">
                  <ArrowLeft className="w-4 h-4" /> Weiter einkaufen
                </Link>
              </div>

              {/* Summary */}
              <div className="lg:sticky lg:top-28 lg:self-start">
                <div className="p-6 bg-white/[0.03] border border-white/[0.06] rounded-2xl space-y-5">
                  <h2 className="text-lg font-bold">Bestellübersicht</h2>

                  {/* Coupon */}
                  {!couponCode ? (
                    <div className="flex gap-2">
                      <div className="relative flex-1">
                        <Tag className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
                        <input
                          value={couponInput}
                          onChange={(e) => setCouponInput(e.target.value)}
                          onKeyDown={(e) => e.key === 'Enter' && handleCoupon()}
                          placeholder="Gutscheincode"
                          className="w-full pl-10 pr-3 py-2.5 bg-white/[0.04] border border-white/10 rounded-xl text-sm focus:outline-none focus:border-emerald-500/50"
                        />
                      </div>
                      <button onClick={handleCoupon} className="px-4 py-2.5 bg-white/[0.06] border border-white/10 rounded-xl text-sm font-medium hover:bg-white/10 transition-colors">
                        Anwenden
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl">
                      <div className="flex items-center gap-2">
                        <Tag className="w-4 h-4 text-emerald-400" />
                        <span className="text-sm font-medium text-emerald-400">{couponCode} (-{couponDiscount}%)</span>
                      </div>
                      <button onClick={removeCoupon} className="text-white/40 hover:text-white"><X className="w-4 h-4" /></button>
                    </div>
                  )}
                  {couponMsg && <p className={`text-xs ${couponMsg.includes('Ungültig') ? 'text-rose-400' : 'text-emerald-400'}`}>{couponMsg}</p>}

                  {/* Totals */}
                  <div className="space-y-3 text-sm">
                    <div className="flex justify-between text-white/40">
                      <span>Zwischensumme ({items.reduce((s, i) => s + i.quantity, 0)} Artikel)</span>
                      <span>CHF {subtotal.toLocaleString('de-CH')}</span>
                    </div>
                    {discount > 0 && (
                      <div className="flex justify-between text-emerald-400">
                        <span>Rabatt ({couponDiscount}%)</span>
                        <span>-CHF {discount.toLocaleString('de-CH')}</span>
                      </div>
                    )}
                    <div className="flex justify-between text-white/40">
                      <span className="flex items-center gap-1"><Truck className="w-3.5 h-3.5" /> Versand</span>
                      <span>{shipping === 0 ? <span className="text-emerald-400">Gratis</span> : `CHF ${shipping}`}</span>
                    </div>
                    <div className="flex justify-between text-white/40">
                      <span>MwSt. (8.1%)</span>
                      <span>CHF {tax.toLocaleString('de-CH')}</span>
                    </div>
                    <div className="border-t border-white/5 pt-3 flex justify-between text-xl font-bold">
                      <span>Gesamt</span>
                      <span>CHF {total.toLocaleString('de-CH')}</span>
                    </div>
                  </div>

                  {subtotal < 500 && (
                    <div className="p-3 bg-white/[0.02] rounded-xl">
                      <div className="flex justify-between text-xs mb-1.5">
                        <span className="text-white/30">Gratis Versand ab CHF 500</span>
                        <span className="text-white/40">CHF {subtotal.toLocaleString('de-CH')} / 500</span>
                      </div>
                      <div className="h-1.5 bg-white/[0.06] rounded-full overflow-hidden">
                        <div className="h-full bg-emerald-500 rounded-full transition-all" style={{ width: `${Math.min(100, (subtotal / 500) * 100)}%` }} />
                      </div>
                    </div>
                  )}

                  <motion.button
                    whileTap={{ scale: 0.97 }}
                    className="w-full py-4 bg-emerald-500 text-black font-bold rounded-xl hover:bg-emerald-400 transition-colors flex items-center justify-center gap-2 text-lg"
                  >
                    <Lock className="w-5 h-5" /> Zur Kasse
                  </motion.button>

                  <div className="flex items-center justify-center gap-4 text-white/20">
                    <CreditCard className="w-6 h-6" />
                    <span className="text-xs">Sichere Zahlung mit SSL</span>
                  </div>

                  {/* Trust */}
                  <div className="grid grid-cols-3 gap-2 pt-2">
                    {[
                      { icon: Truck, label: 'Gratis Versand' },
                      { icon: RotateCcw, label: '30 Tage Rückgabe' },
                      { icon: Shield, label: '3 Jahre Garantie' },
                    ].map((b, i) => (
                      <div key={i} className="flex flex-col items-center text-center p-2">
                        <b.icon className="w-4 h-4 text-emerald-400 mb-1" />
                        <p className="text-[10px] text-white/30">{b.label}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <Footer />
    </div>
  );
}
