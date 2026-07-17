'use client';

import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import { X, Minus, Plus, Trash2, ShoppingBag, ArrowRight, Tag, Truck } from 'lucide-react';
import { useCartStore } from '@/lib/stores/cart';
import { useState } from 'react';

export default function CartDrawer() {
  const { items, isOpen, closeCart, removeItem, updateQuantity, applyCoupon, removeCoupon, couponCode, couponDiscount } = useCartStore();
  const [couponInput, setCouponInput] = useState('');
  const [couponMsg, setCouponMsg] = useState('');

  const subtotal = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const discount = Math.round(subtotal * (couponDiscount / 100));
  const shipping = subtotal >= 500 ? 0 : (subtotal > 0 ? 29 : 0);
  const tax = Math.round((subtotal - discount) * 0.081);
  const total = subtotal - discount + shipping + tax;
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

  const handleCoupon = () => {
    const success = applyCoupon(couponInput);
    setCouponMsg(success ? 'Gutschein angewendet!' : 'Ungültiger Gutscheincode');
    if (success) setCouponInput('');
    setTimeout(() => setCouponMsg(''), 3000);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeCart}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[60]"
          />
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed right-0 top-0 bottom-0 w-full max-w-md bg-[#0f0f0f] border-l border-white/5 z-[61] flex flex-col"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-white/5">
              <div className="flex items-center gap-3">
                <ShoppingBag className="w-5 h-5 text-emerald-400" />
                <h2 className="text-lg font-bold">Warenkorb</h2>
                <span className="text-sm text-white/40">({itemCount})</span>
              </div>
              <button onClick={closeCart} className="w-10 h-10 rounded-full bg-white/[0.05] flex items-center justify-center hover:bg-white/10 transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Items */}
            {items.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center gap-4 p-8">
                <ShoppingBag className="w-16 h-16 text-white/10" />
                <p className="text-white/40 text-center">Ihr Warenkorb ist leer</p>
                <Link
                  href="/shop"
                  onClick={closeCart}
                  className="px-6 py-3 bg-emerald-500 text-black font-semibold rounded-full hover:bg-emerald-400 transition-colors"
                >
                  Jetzt shoppen
                </Link>
              </div>
            ) : (
              <>
                <div className="flex-1 overflow-y-auto p-6 space-y-4">
                  <AnimatePresence>
                    {items.map((item) => (
                      <motion.div
                        key={`${item.product.id}-${item.selectedColor}`}
                        layout
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, x: 100 }}
                        className="flex gap-4 p-4 rounded-xl bg-white/[0.03] border border-white/[0.06]"
                      >
                        <Link href={`/product/${item.product.slug}`} onClick={closeCart}>
                          <img
                            src={item.product.image + '?w=120&h=120&fit=crop'}
                            alt={item.product.name}
                            className="w-20 h-20 rounded-lg object-cover flex-shrink-0"
                          />
                        </Link>
                        <div className="flex-1 min-w-0">
                          <Link href={`/product/${item.product.slug}`} onClick={closeCart}>
                            <h3 className="font-semibold text-sm truncate hover:text-emerald-400 transition-colors">{item.product.name}</h3>
                          </Link>
                          {item.selectedColor && (
                            <p className="text-xs text-white/30 mt-0.5">{item.selectedColor}</p>
                          )}
                          <p className="text-sm font-bold text-emerald-400 mt-1">
                            CHF {(item.product.price * item.quantity).toLocaleString('de-CH')}
                          </p>
                          <div className="flex items-center gap-2 mt-2">
                            <button
                              onClick={() => updateQuantity(item.product.id, item.quantity - 1, item.selectedColor)}
                              className="w-7 h-7 rounded-lg bg-white/[0.05] flex items-center justify-center hover:bg-white/10 transition-colors"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="text-sm w-6 text-center">{item.quantity}</span>
                            <button
                              onClick={() => updateQuantity(item.product.id, item.quantity + 1, item.selectedColor)}
                              className="w-7 h-7 rounded-lg bg-white/[0.05] flex items-center justify-center hover:bg-white/10 transition-colors"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                            <button
                              onClick={() => removeItem(item.product.id, item.selectedColor)}
                              className="ml-auto w-7 h-7 rounded-lg bg-white/[0.05] flex items-center justify-center hover:bg-rose-500/20 hover:text-rose-400 transition-colors text-white/30"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>

                {/* Footer */}
                <div className="border-t border-white/5 p-6 space-y-4">
                  {/* Coupon */}
                  {!couponCode ? (
                    <div className="flex gap-2">
                      <div className="relative flex-1">
                        <Tag className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
                        <input
                          value={couponInput}
                          onChange={(e) => setCouponInput(e.target.value)}
                          placeholder="Gutscheincode"
                          className="w-full pl-10 pr-3 py-2.5 bg-white/[0.04] border border-white/10 rounded-xl text-sm text-white placeholder-white/30 focus:outline-none focus:border-emerald-500/50"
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

                  {/* Summary */}
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between text-white/40"><span>Zwischensumme</span><span>CHF {subtotal.toLocaleString('de-CH')}</span></div>
                    {discount > 0 && <div className="flex justify-between text-emerald-400"><span>Rabatt</span><span>-CHF {discount.toLocaleString('de-CH')}</span></div>}
                    <div className="flex justify-between text-white/40">
                      <span className="flex items-center gap-1"><Truck className="w-3.5 h-3.5" /> Versand</span>
                      <span>{shipping === 0 ? <span className="text-emerald-400">Gratis</span> : `CHF ${shipping}`}</span>
                    </div>
                    <div className="flex justify-between text-white/40"><span>MwSt. (8.1%)</span><span>CHF {tax.toLocaleString('de-CH')}</span></div>
                    <div className="border-t border-white/5 pt-2 flex justify-between text-lg font-bold">
                      <span>Gesamt</span>
                      <span>CHF {total.toLocaleString('de-CH')}</span>
                    </div>
                  </div>

                  {subtotal < 500 && subtotal > 0 && (
                    <p className="text-xs text-white/30 text-center">
                      Noch CHF {(500 - subtotal).toLocaleString('de-CH')} bis zur kostenlosen Lieferung
                    </p>
                  )}

                  <div className="flex gap-3">
                    <Link
                      href="/cart"
                      onClick={closeCart}
                      className="flex-1 py-3.5 bg-white/[0.06] border border-white/10 text-white font-semibold rounded-xl text-center text-sm hover:bg-white/10 transition-colors"
                    >
                      Warenkorb
                    </Link>
                    <button className="flex-1 py-3.5 bg-emerald-500 text-black font-semibold rounded-xl text-sm hover:bg-emerald-400 transition-colors flex items-center justify-center gap-2" onClick={() => { closeCart(); window.location.href = '/checkout'; }}>
                      Zur Kasse <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
