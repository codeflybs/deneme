'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft, ArrowRight, Check, CreditCard, Truck, MapPin, ShoppingBag,
  Lock, Shield, Package, ChevronRight, Building, User, Mail, Phone,
  FileText, Wallet, Banknote
} from 'lucide-react';
import Header from '@/components/Header';
import CartDrawer from '@/components/CartDrawer';
import { useCartStore } from '@/lib/stores/cart';
import { useAuthStore } from '@/lib/stores/auth';

const STEPS = [
  { id: 1, label: 'Versand', icon: Truck },
  { id: 2, label: 'Zahlung', icon: CreditCard },
  { id: 3, label: 'Prüfen', icon: FileText },
  { id: 4, label: 'Bestätigung', icon: Check },
];

const PAYMENT_METHODS = [
  { id: 'card', name: 'Kreditkarte', desc: 'Visa, Mastercard, Amex', icon: CreditCard, color: 'from-blue-500/20 to-purple-500/20' },
  { id: 'twint', name: 'TWINT', desc: 'Direkt mit TWINT bezahlen', icon: Wallet, color: 'from-white/10 to-white/5' },
  { id: 'paypal', name: 'PayPal', desc: 'Sicher mit PayPal', icon: Wallet, color: 'from-blue-600/20 to-blue-400/20' },
  { id: 'invoice', name: 'Rechnung', desc: 'Zahlung innert 30 Tagen', icon: FileText, color: 'from-emerald-500/20 to-teal-500/20' },
  { id: 'bank', name: 'Banküberweisung', desc: 'Vorkasse / Überweisung', icon: Building, color: 'from-gray-500/20 to-gray-400/20' },
  { id: 'apple', name: 'Apple Pay', desc: 'Schnell mit Apple Pay', icon: Banknote, color: 'from-white/10 to-white/5' },
];

export default function CheckoutPage() {
  const router = useRouter();
  const { items, couponCode, couponDiscount, clearCart } = useCartStore();
  const { user, token } = useAuthStore();
  const [step, setStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [orderResult, setOrderResult] = useState(null);

  const [shipping, setShipping] = useState({
    firstName: user?.firstName || '', lastName: user?.lastName || '',
    email: user?.email || '', phone: '', company: '',
    street: '', zip: '', city: '', country: 'CH',
  });
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [sameAsBilling, setSameAsBilling] = useState(true);
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (user) {
      setShipping(s => ({
        ...s,
        firstName: s.firstName || user.firstName || '',
        lastName: s.lastName || user.lastName || '',
        email: s.email || user.email || '',
      }));
    }
  }, [user]);

  const subtotal = items.reduce((sum, i) => sum + i.product.price * i.quantity, 0);
  const discount = couponDiscount ? Math.round(subtotal * (couponDiscount / 100)) : 0;
  const shippingCost = subtotal >= 500 ? 0 : 29;
  const tax = Math.round((subtotal - discount) * 0.081);
  const total = subtotal - discount + shippingCost + tax;

  const validateShipping = () => {
    const e = {};
    if (!shipping.firstName) e.firstName = 'Erforderlich';
    if (!shipping.lastName) e.lastName = 'Erforderlich';
    if (!shipping.email) e.email = 'Erforderlich';
    if (!shipping.street) e.street = 'Erforderlich';
    if (!shipping.zip) e.zip = 'Erforderlich';
    if (!shipping.city) e.city = 'Erforderlich';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const nextStep = () => {
    if (step === 1 && !validateShipping()) return;
    if (step < 4) setStep(step + 1);
  };

  const placeOrder = async () => {
    setIsSubmitting(true);
    try {
      const orderItems = items.map(i => ({
        productId: i.product.id, name: i.product.name, slug: i.product.slug,
        price: i.product.price, quantity: i.quantity, color: i.selectedColor,
        image: i.product.image,
      }));
      const headers = { 'Content-Type': 'application/json' };
      if (token) headers['Authorization'] = `Bearer ${token}`;

      const res = await fetch('/api/orders', {
        method: 'POST', headers,
        body: JSON.stringify({
          items: orderItems, shipping, paymentMethod,
          couponCode, couponDiscount, notes,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setOrderResult(data.order);
        clearCart();
        setStep(4);
      }
    } catch (err) {
      console.error(err);
    }
    setIsSubmitting(false);
  };

  if (items.length === 0 && step < 4) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] text-white">
        <Header /><CartDrawer />
        <div className="pt-32 pb-20 text-center max-w-lg mx-auto px-4">
          <ShoppingBag className="w-16 h-16 text-white/10 mx-auto mb-4" />
          <h1 className="text-2xl font-bold mb-3">Warenkorb ist leer</h1>
          <Link href="/shop" className="text-emerald-400 hover:underline">Zum Shop</Link>
        </div>
      </div>
    );
  }

  const InputField = ({ label, name, type = 'text', required = true, half = false, placeholder = '' }) => (
    <div className={half ? '' : ''}>
      <label className="text-xs text-white/40 mb-1.5 block">{label}{required && ' *'}</label>
      <input
        type={type} value={shipping[name]} placeholder={placeholder}
        onChange={(e) => { setShipping({...shipping, [name]: e.target.value}); setErrors({...errors, [name]: ''}); }}
        className={`w-full px-4 py-3 bg-white/[0.04] border rounded-xl text-sm text-white placeholder-white/20 focus:outline-none focus:border-emerald-500/50 transition-colors ${errors[name] ? 'border-rose-500/50' : 'border-white/10'}`}
      />
      {errors[name] && <p className="text-xs text-rose-400 mt-1">{errors[name]}</p>}
    </div>
  );

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white">
      <Header /><CartDrawer />

      <div className="pt-28 pb-20">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Progress */}
          <div className="flex items-center justify-center gap-2 mb-12">
            {STEPS.map((s, i) => (
              <div key={s.id} className="flex items-center">
                <div className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all ${
                  step >= s.id ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30' :
                  'bg-white/[0.03] text-white/30 border border-white/[0.06]'
                }`}>
                  {step > s.id ? <Check className="w-4 h-4" /> : <s.icon className="w-4 h-4" />}
                  <span className="hidden sm:inline">{s.label}</span>
                </div>
                {i < STEPS.length - 1 && <ChevronRight className="w-4 h-4 text-white/10 mx-1" />}
              </div>
            ))}
          </div>

          <div className="grid lg:grid-cols-5 gap-8">
            {/* Main content */}
            <div className="lg:col-span-3">
              <AnimatePresence mode="wait">
                {/* STEP 1: Shipping */}
                {step === 1 && (
                  <motion.div key="s1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                    <h2 className="text-2xl font-bold mb-6">Versandadresse</h2>
                    <div className="p-6 bg-white/[0.03] border border-white/[0.06] rounded-2xl space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <InputField label="Vorname" name="firstName" placeholder="Max" />
                        <InputField label="Nachname" name="lastName" placeholder="Muster" />
                      </div>
                      <InputField label="E-Mail" name="email" type="email" placeholder="max@example.ch" />
                      <div className="grid grid-cols-2 gap-4">
                        <InputField label="Telefon" name="phone" required={false} placeholder="+41 44 123 45 67" />
                        <InputField label="Firma" name="company" required={false} placeholder="Optional" />
                      </div>
                      <InputField label="Strasse & Nr." name="street" placeholder="Bahnhofstrasse 42" />
                      <div className="grid grid-cols-3 gap-4">
                        <InputField label="PLZ" name="zip" placeholder="8001" />
                        <div className="col-span-2">
                          <InputField label="Stadt" name="city" placeholder="Zürich" />
                        </div>
                      </div>
                      <div>
                        <label className="text-xs text-white/40 mb-1.5 block">Land</label>
                        <select value={shipping.country} onChange={(e) => setShipping({...shipping, country: e.target.value})}
                          className="w-full px-4 py-3 bg-white/[0.04] border border-white/10 rounded-xl text-sm text-white focus:outline-none focus:border-emerald-500/50">
                          <option value="CH">Schweiz</option>
                          <option value="DE">Deutschland</option>
                          <option value="AT">Österreich</option>
                        </select>
                      </div>
                    </div>
                  </motion.div>
                )}

                {/* STEP 2: Payment */}
                {step === 2 && (
                  <motion.div key="s2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                    <h2 className="text-2xl font-bold mb-6">Zahlungsmethode</h2>
                    <div className="space-y-3">
                      {PAYMENT_METHODS.map((pm) => (
                        <button key={pm.id} onClick={() => setPaymentMethod(pm.id)}
                          className={`w-full flex items-center gap-4 p-5 rounded-2xl border transition-all text-left ${
                            paymentMethod === pm.id
                              ? 'bg-emerald-500/5 border-emerald-500/30'
                              : 'bg-white/[0.03] border-white/[0.06] hover:bg-white/[0.05]'
                          }`}>
                          <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${pm.color} flex items-center justify-center flex-shrink-0`}>
                            <pm.icon className="w-6 h-6" />
                          </div>
                          <div className="flex-1">
                            <p className="font-semibold">{pm.name}</p>
                            <p className="text-sm text-white/40">{pm.desc}</p>
                          </div>
                          <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                            paymentMethod === pm.id ? 'border-emerald-500 bg-emerald-500' : 'border-white/20'
                          }`}>
                            {paymentMethod === pm.id && <Check className="w-3 h-3 text-black" />}
                          </div>
                        </button>
                      ))}
                    </div>

                    {paymentMethod === 'card' && (
                      <div className="mt-6 p-6 bg-white/[0.03] border border-white/[0.06] rounded-2xl space-y-4">
                        <p className="text-sm text-white/40">Kartendaten werden bei der Bestellung sicher über Stripe verarbeitet.</p>
                        <div className="flex items-center gap-2 text-xs text-emerald-400">
                          <Lock className="w-3.5 h-3.5" /> SSL-verschlüsselt und PCI DSS konform
                        </div>
                      </div>
                    )}

                    <div className="mt-6 p-5 bg-white/[0.03] border border-white/[0.06] rounded-2xl">
                      <label className="text-xs text-white/40 mb-2 block">Bestellnotizen (optional)</label>
                      <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={3}
                        className="w-full px-4 py-3 bg-white/[0.04] border border-white/10 rounded-xl text-sm text-white placeholder-white/20 focus:outline-none focus:border-emerald-500/50 resize-none"
                        placeholder="Besondere Hinweise zur Lieferung..." />
                    </div>
                  </motion.div>
                )}

                {/* STEP 3: Review */}
                {step === 3 && (
                  <motion.div key="s3" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                    <h2 className="text-2xl font-bold mb-6">Bestellung prüfen</h2>

                    <div className="space-y-4">
                      <div className="p-5 bg-white/[0.03] border border-white/[0.06] rounded-2xl">
                        <div className="flex items-center justify-between mb-3">
                          <h3 className="font-semibold flex items-center gap-2"><MapPin className="w-4 h-4 text-emerald-400" /> Lieferadresse</h3>
                          <button onClick={() => setStep(1)} className="text-xs text-emerald-400 hover:underline">Ändern</button>
                        </div>
                        <p className="text-sm text-white/60">{shipping.firstName} {shipping.lastName}</p>
                        {shipping.company && <p className="text-sm text-white/40">{shipping.company}</p>}
                        <p className="text-sm text-white/40">{shipping.street}</p>
                        <p className="text-sm text-white/40">{shipping.zip} {shipping.city}</p>
                        <p className="text-sm text-white/40">{shipping.email}</p>
                      </div>

                      <div className="p-5 bg-white/[0.03] border border-white/[0.06] rounded-2xl">
                        <div className="flex items-center justify-between mb-3">
                          <h3 className="font-semibold flex items-center gap-2"><CreditCard className="w-4 h-4 text-emerald-400" /> Zahlung</h3>
                          <button onClick={() => setStep(2)} className="text-xs text-emerald-400 hover:underline">Ändern</button>
                        </div>
                        <p className="text-sm text-white/60">{PAYMENT_METHODS.find(p => p.id === paymentMethod)?.name}</p>
                      </div>

                      <div className="p-5 bg-white/[0.03] border border-white/[0.06] rounded-2xl">
                        <h3 className="font-semibold flex items-center gap-2 mb-4"><Package className="w-4 h-4 text-emerald-400" /> Artikel ({items.length})</h3>
                        <div className="space-y-3">
                          {items.map((item) => (
                            <div key={`${item.product.id}-${item.selectedColor}`} className="flex items-center gap-3">
                              <img src={item.product.image + '?w=80&h=80&fit=crop'} alt="" className="w-14 h-14 rounded-lg object-cover" />
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium truncate">{item.product.name}</p>
                                <p className="text-xs text-white/30">{item.selectedColor} × {item.quantity}</p>
                              </div>
                              <p className="text-sm font-semibold">CHF {(item.product.price * item.quantity).toLocaleString('de-CH')}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}

                {/* STEP 4: Confirmation */}
                {step === 4 && orderResult && (
                  <motion.div key="s4" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="text-center py-12">
                    <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', delay: 0.2 }}
                      className="w-20 h-20 bg-emerald-500 rounded-full flex items-center justify-center mx-auto mb-6">
                      <Check className="w-10 h-10 text-black" />
                    </motion.div>
                    <h2 className="text-3xl font-bold mb-3">Bestellung bestätigt!</h2>
                    <p className="text-white/40 mb-2">Vielen Dank für Ihre Bestellung</p>
                    <p className="text-lg font-semibold text-emerald-400 mb-8">Bestellnummer: {orderResult.orderNumber}</p>

                    <div className="max-w-md mx-auto p-6 bg-white/[0.03] border border-white/[0.06] rounded-2xl mb-8 text-left space-y-2">
                      <div className="flex justify-between text-sm"><span className="text-white/40">Gesamt</span><span className="font-bold">CHF {orderResult.total?.toLocaleString('de-CH')}</span></div>
                      <div className="flex justify-between text-sm"><span className="text-white/40">Zahlung</span><span>{PAYMENT_METHODS.find(p => p.id === orderResult.paymentMethod)?.name}</span></div>
                      <div className="flex justify-between text-sm"><span className="text-white/40">Status</span><span className="text-amber-400">In Bearbeitung</span></div>
                    </div>

                    <div className="flex gap-4 justify-center">
                      <Link href="/shop" className="px-6 py-3 bg-white/[0.06] border border-white/10 rounded-xl font-medium hover:bg-white/10 transition-colors">
                        Weiter einkaufen
                      </Link>
                      {user && (
                        <Link href="/account" className="px-6 py-3 bg-emerald-500 text-black rounded-xl font-semibold hover:bg-emerald-400 transition-colors">
                          Meine Bestellungen
                        </Link>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Navigation */}
              {step < 4 && (
                <div className="flex justify-between mt-8">
                  <button onClick={() => step > 1 ? setStep(step - 1) : router.push('/cart')}
                    className="flex items-center gap-2 px-6 py-3 bg-white/[0.05] border border-white/10 rounded-xl text-sm font-medium hover:bg-white/10 transition-colors">
                    <ArrowLeft className="w-4 h-4" /> {step === 1 ? 'Zurück' : 'Vorheriger Schritt'}
                  </button>
                  {step < 3 ? (
                    <button onClick={nextStep}
                      className="flex items-center gap-2 px-6 py-3 bg-emerald-500 text-black rounded-xl text-sm font-semibold hover:bg-emerald-400 transition-colors">
                      Weiter <ArrowRight className="w-4 h-4" />
                    </button>
                  ) : (
                    <motion.button whileTap={{ scale: 0.97 }} onClick={placeOrder} disabled={isSubmitting}
                      className="flex items-center gap-2 px-8 py-3 bg-emerald-500 text-black rounded-xl text-sm font-bold hover:bg-emerald-400 transition-colors disabled:opacity-50">
                      <Lock className="w-4 h-4" /> {isSubmitting ? 'Wird verarbeitet...' : `Jetzt bestellen • CHF ${total.toLocaleString('de-CH')}`}
                    </motion.button>
                  )}
                </div>
              )}
            </div>

            {/* Sidebar summary */}
            {step < 4 && (
              <div className="lg:col-span-2 lg:sticky lg:top-28 lg:self-start">
                <div className="p-6 bg-white/[0.03] border border-white/[0.06] rounded-2xl">
                  <h3 className="font-bold mb-4">Bestellübersicht</h3>
                  <div className="space-y-3 mb-4">
                    {items.map((item) => (
                      <div key={`${item.product.id}-${item.selectedColor}`} className="flex items-center gap-3">
                        <div className="relative">
                          <img src={item.product.image + '?w=64&h=64&fit=crop'} alt="" className="w-12 h-12 rounded-lg object-cover" />
                          <span className="absolute -top-1 -right-1 w-5 h-5 bg-white/20 rounded-full flex items-center justify-center text-[10px] font-bold">{item.quantity}</span>
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-medium truncate">{item.product.name}</p>
                          <p className="text-[10px] text-white/30">{item.selectedColor}</p>
                        </div>
                        <p className="text-xs font-semibold">CHF {(item.product.price * item.quantity).toLocaleString('de-CH')}</p>
                      </div>
                    ))}
                  </div>
                  <div className="border-t border-white/5 pt-4 space-y-2 text-sm">
                    <div className="flex justify-between text-white/40"><span>Zwischensumme</span><span>CHF {subtotal.toLocaleString('de-CH')}</span></div>
                    {discount > 0 && <div className="flex justify-between text-emerald-400"><span>Rabatt</span><span>-CHF {discount.toLocaleString('de-CH')}</span></div>}
                    <div className="flex justify-between text-white/40"><span>Versand</span><span>{shippingCost === 0 ? <span className="text-emerald-400">Gratis</span> : `CHF ${shippingCost}`}</span></div>
                    <div className="flex justify-between text-white/40"><span>MwSt. (8.1%)</span><span>CHF {tax.toLocaleString('de-CH')}</span></div>
                    <div className="border-t border-white/5 pt-2 flex justify-between text-lg font-bold">
                      <span>Gesamt</span><span>CHF {total.toLocaleString('de-CH')}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 mt-4 text-xs text-white/20">
                    <Shield className="w-4 h-4" /> Sichere Bezahlung · SSL verschlüsselt
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
