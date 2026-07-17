'use client';

import { useState, useEffect, use } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import {
  Star, Heart, ShoppingCart, Minus, Plus, ChevronRight, ArrowLeft,
  Battery, Gauge, Zap, Weight, Clock, Shield, Truck, CheckCircle2,
  Share2, Package, CreditCard, RotateCcw, ChevronDown, ChevronUp,
  MessageSquare, ThumbsUp
} from 'lucide-react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import CartDrawer from '@/components/CartDrawer';
import ProductCard from '@/components/ProductCard';
import { useCartStore } from '@/lib/stores/cart';
import { useWishlistStore } from '@/lib/stores/wishlist';

export default function ProductDetailPage({ params }) {
  const resolvedParams = use(params);
  const slug = resolvedParams.slug;
  const [product, setProduct] = useState(null);
  const [allProducts, setAllProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedColor, setSelectedColor] = useState(0);
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState('specs');
  const [expandedFaq, setExpandedFaq] = useState(null);

  const addToCart = useCartStore((s) => s.addItem);
  const openCart = useCartStore((s) => s.openCart);
  const toggleWishlist = useWishlistStore((s) => s.toggleItem);
  const isInWishlist = useWishlistStore((s) => s.items.some(i => i.slug === slug));

  useEffect(() => {
    const fetchProduct = async () => {
      setLoading(true);
      try {
        // Fetch product by slug directly
        const res = await fetch(`/api/products/${slug}`);
        if (res.ok) {
          const found = await res.json();
          setProduct(found);
        }
        // Fetch all products for related/recent
        const allRes = await fetch('/api/products');
        const all = await allRes.json();
        setAllProducts(all);
      } catch (err) {
        console.error(err);
      }
      setLoading(false);
    };
    fetchProduct();
  }, [slug]);

  const handleAddToCart = () => {
    if (!product) return;
    addToCart(product, quantity, product.colors?.[selectedColor]?.name || null);
    openCart();
  };

  const handleBuyNow = () => {
    handleAddToCart();
  };

  const relatedProducts = allProducts
    .filter(p => p.category === product?.category && p.id !== product?.id)
    .slice(0, 3);

  const recentProducts = allProducts
    .filter(p => p.id !== product?.id)
    .slice(0, 4);

  const faqs = [
    { q: 'Wie lange dauert die Lieferung?', a: 'Standard-Lieferung innerhalb der Schweiz dauert 3-5 Werktage. Express-Lieferung ist innerhalb von 48 Stunden möglich.' },
    { q: 'Welche Garantie erhalte ich?', a: 'Alle VOLTRIDE Fahrzeuge kommen mit 3 Jahren Garantie. Eine Verlängerung auf 5 Jahre ist optional möglich.' },
    { q: 'Kann ich eine Probefahrt machen?', a: 'Ja! Buchen Sie eine kostenlose Probefahrt in unserem Showroom in Zürich oder an einem unserer Partnerstandorte.' },
    { q: 'Bieten Sie Finanzierung an?', a: 'Ja, wir bieten flexible Finanzierungsoptionen ab 0% Zinsen. Berechnen Sie Ihre monatliche Rate direkt auf unserer Website.' },
    { q: 'Was passiert bei einem Defekt?', a: 'Unser schweizweites Servicenetz mit zertifizierten Technikern steht Ihnen zur Verfügung. Wir bieten auch einen 24/7 Pannendienst.' },
  ];

  const reviews = [
    { name: 'Stefan R.', location: 'Zürich', rating: 5, date: '15. Mai 2025', text: 'Absolut begeistert! Die Verarbeitung ist erstklassig und die Reichweite übertrifft meine Erwartungen. Klare Kaufempfehlung.', helpful: 12, verified: true },
    { name: 'Anna L.', location: 'Bern', rating: 5, date: '3. April 2025', text: 'Nach langer Recherche habe ich mich für VOLTRIDE entschieden und es nicht bereut. Premium-Qualität made in Switzerland.', helpful: 8, verified: true },
    { name: 'Marc W.', location: 'Basel', rating: 4, date: '22. März 2025', text: 'Sehr gutes Fahrzeug mit tollem Design. Der Kundenservice ist ebenfalls top. Einziger Wunsch: etwas mehr Stauraum.', helpful: 5, verified: true },
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] text-white">
        <Header />
        <CartDrawer />
        <div className="pt-32 pb-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12">
            <div className="aspect-square bg-white/[0.04] rounded-2xl animate-pulse" />
            <div className="space-y-4">
              <div className="h-4 bg-white/[0.04] rounded w-1/4 animate-pulse" />
              <div className="h-8 bg-white/[0.04] rounded w-3/4 animate-pulse" />
              <div className="h-4 bg-white/[0.04] rounded w-full animate-pulse" />
              <div className="h-10 bg-white/[0.04] rounded w-1/3 animate-pulse" />
            </div>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] text-white">
        <Header />
        <CartDrawer />
        <div className="pt-32 pb-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-3xl font-bold mb-4">Produkt nicht gefunden</h1>
          <Link href="/shop" className="text-emerald-400 hover:underline">Zurück zum Shop</Link>
        </div>
        <Footer />
      </div>
    );
  }

  const specLabels = {
    range: { label: 'Reichweite', icon: Battery },
    topSpeed: { label: 'Höchstgeschwindigkeit', icon: Gauge },
    motor: { label: 'Motor', icon: Zap },
    battery: { label: 'Batterie', icon: Battery },
    weight: { label: 'Gewicht', icon: Weight },
    chargingTime: { label: 'Ladezeit', icon: Clock },
    license: { label: 'Führerschein', icon: Shield },
    payload: { label: 'Nutzlast', icon: Package },
  };

  const savings = product.originalPrice ? product.originalPrice - product.price : 0;

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white">
      <Header />
      <CartDrawer />

      <div className="pt-24 pb-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Breadcrumb */}
          <nav className="flex items-center gap-2 text-sm text-white/30 mb-8">
            <Link href="/" className="hover:text-white transition-colors">Home</Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <Link href="/shop" className="hover:text-white transition-colors">Shop</Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <Link href={`/shop?category=${product.category}`} className="hover:text-white transition-colors capitalize">
              {product.category?.replace('-', ' ')}
            </Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="text-white/60">{product.name}</span>
          </nav>

          {/* Product */}
          <div className="grid lg:grid-cols-2 gap-12 mb-20">
            {/* Gallery */}
            <div className="space-y-4">
              <motion.div
                key={selectedImage}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="relative aspect-square rounded-2xl overflow-hidden bg-white/[0.03] border border-white/[0.06]"
              >
                <img
                  src={(product.images?.[selectedImage] || product.image) + '?w=800&h=800&fit=crop&auto=format'}
                  alt={product.name}
                  className="w-full h-full object-cover"
                />
                {product.badge && (
                  <span className={`absolute top-4 left-4 px-4 py-1.5 rounded-full text-sm font-semibold ${
                    product.badge === 'Bestseller' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' :
                    product.badge === 'Neu' ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30' :
                    product.badge === 'Premium' ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30' :
                    'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                  }`}>{product.badge}</span>
                )}
                {savings > 0 && (
                  <span className="absolute top-4 right-4 px-3 py-1.5 bg-rose-500 text-white text-sm font-bold rounded-full">
                    -{Math.round(savings / product.originalPrice * 100)}%
                  </span>
                )}
              </motion.div>

              {product.images?.length > 1 && (
                <div className="flex gap-3">
                  {product.images.map((img, i) => (
                    <button
                      key={i}
                      onClick={() => setSelectedImage(i)}
                      className={`w-20 h-20 rounded-xl overflow-hidden border-2 transition-all ${
                        selectedImage === i ? 'border-emerald-500' : 'border-white/10 hover:border-white/20'
                      }`}
                    >
                      <img src={img + '?w=160&h=160&fit=crop'} alt="" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Info */}
            <div className="lg:sticky lg:top-28 lg:self-start space-y-6">
              <div>
                <p className="text-xs text-white/30 uppercase tracking-[0.2em] mb-2">{product.category?.replace('-', ' ')}</p>
                <h1 className="text-3xl sm:text-4xl font-bold mb-3">{product.name}</h1>

                <div className="flex items-center gap-4 mb-4">
                  <div className="flex items-center gap-1">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className={`w-4 h-4 ${i < Math.round(product.rating || 0) ? 'fill-amber-400 text-amber-400' : 'text-white/10'}`} />
                    ))}
                    <span className="text-sm text-white/40 ml-1">{product.rating}</span>
                  </div>
                  <span className="text-sm text-white/30">({product.reviews} Bewertungen)</span>
                  {product.inStock && (
                    <span className="flex items-center gap-1 text-sm text-emerald-400">
                      <CheckCircle2 className="w-4 h-4" /> Auf Lager
                    </span>
                  )}
                </div>

                <p className="text-white/50 leading-relaxed">{product.description}</p>
              </div>

              {/* Price */}
              <div className="p-5 bg-white/[0.03] border border-white/[0.06] rounded-2xl">
                <div className="flex items-baseline gap-3">
                  <span className="text-3xl font-bold">CHF {product.price?.toLocaleString('de-CH')}</span>
                  {product.originalPrice && (
                    <span className="text-lg text-white/30 line-through">CHF {product.originalPrice?.toLocaleString('de-CH')}</span>
                  )}
                  {savings > 0 && (
                    <span className="text-sm text-emerald-400 font-semibold">Sie sparen CHF {savings.toLocaleString('de-CH')}</span>
                  )}
                </div>
                <p className="text-sm text-emerald-400 mt-1">Ab CHF {product.monthlyPayment}.- pro Monat bei 0% Finanzierung</p>
                <p className="text-xs text-white/20 mt-1">inkl. 8.1% MwSt. / Kostenloser Versand ab CHF 500</p>
              </div>

              {/* Colors */}
              {product.colors?.length > 0 && (
                <div>
                  <label className="text-sm font-medium text-white/60 mb-3 block">
                    Farbe: <span className="text-white">{product.colors[selectedColor]?.name}</span>
                  </label>
                  <div className="flex gap-3">
                    {product.colors.map((color, i) => (
                      <button
                        key={i}
                        onClick={() => setSelectedColor(i)}
                        className={`w-10 h-10 rounded-full border-2 transition-all ${
                          selectedColor === i ? 'border-emerald-500 scale-110' : 'border-white/10 hover:border-white/30'
                        }`}
                        style={{ backgroundColor: color.hex }}
                        title={color.name}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Quantity + Actions */}
              <div className="flex items-center gap-4">
                <div className="flex items-center bg-white/[0.04] border border-white/10 rounded-xl">
                  <button
                    onClick={() => setQuantity(q => Math.max(1, q - 1))}
                    className="w-12 h-12 flex items-center justify-center hover:bg-white/[0.06] transition-colors rounded-l-xl"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="w-12 h-12 flex items-center justify-center font-semibold text-center border-x border-white/10">
                    {quantity}
                  </span>
                  <button
                    onClick={() => setQuantity(q => q + 1)}
                    className="w-12 h-12 flex items-center justify-center hover:bg-white/[0.06] transition-colors rounded-r-xl"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                <motion.button
                  whileTap={{ scale: 0.97 }}
                  onClick={handleAddToCart}
                  className="flex-1 h-12 bg-emerald-500 text-black font-semibold rounded-xl hover:bg-emerald-400 transition-colors flex items-center justify-center gap-2"
                >
                  <ShoppingCart className="w-5 h-5" />
                  In den Warenkorb
                </motion.button>

                <button
                  onClick={() => product && toggleWishlist(product)}
                  className={`w-12 h-12 rounded-xl flex items-center justify-center border transition-all ${
                    isInWishlist ? 'bg-rose-500/20 border-rose-500/30 text-rose-400' : 'bg-white/[0.04] border-white/10 text-white/40 hover:bg-white/[0.08]'
                  }`}
                >
                  <Heart className={`w-5 h-5 ${isInWishlist ? 'fill-current' : ''}`} />
                </button>
              </div>

              <motion.button
                whileTap={{ scale: 0.97 }}
                onClick={handleBuyNow}
                className="w-full h-12 bg-white text-black font-semibold rounded-xl hover:bg-white/90 transition-colors"
              >
                Jetzt kaufen
              </motion.button>

              {/* Trust badges */}
              <div className="grid grid-cols-3 gap-3">
                {[
                  { icon: Truck, label: 'Gratis Versand', sub: 'ab CHF 500' },
                  { icon: RotateCcw, label: '30 Tage', sub: 'Rückgaberecht' },
                  { icon: Shield, label: '3 Jahre', sub: 'Garantie' },
                ].map((badge, i) => (
                  <div key={i} className="flex flex-col items-center p-3 bg-white/[0.02] rounded-xl text-center">
                    <badge.icon className="w-5 h-5 text-emerald-400 mb-1.5" />
                    <p className="text-xs font-medium">{badge.label}</p>
                    <p className="text-[10px] text-white/30">{badge.sub}</p>
                  </div>
                ))}
              </div>

              {/* Share */}
              <button className="flex items-center gap-2 text-sm text-white/30 hover:text-white transition-colors">
                <Share2 className="w-4 h-4" /> Teilen
              </button>
            </div>
          </div>

          {/* Tabs */}
          <div className="mb-20">
            <div className="flex gap-1 p-1 bg-white/[0.03] rounded-xl w-fit mb-8">
              {[
                { key: 'specs', label: 'Spezifikationen' },
                { key: 'features', label: 'Ausstattung' },
                { key: 'reviews', label: `Bewertungen (${reviews.length})` },
                { key: 'faq', label: 'FAQ' },
              ].map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className={`px-5 py-2.5 rounded-lg text-sm font-medium transition-all ${
                    activeTab === tab.key ? 'bg-emerald-500 text-black' : 'text-white/50 hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <AnimatePresence mode="wait">
              {activeTab === 'specs' && (
                <motion.div key="specs" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {Object.entries(product.specs || {}).map(([key, value]) => {
                      const spec = specLabels[key] || { label: key, icon: Zap };
                      const Icon = spec.icon;
                      return (
                        <div key={key} className="p-5 bg-white/[0.03] border border-white/[0.06] rounded-2xl">
                          <Icon className="w-6 h-6 text-emerald-400 mb-3" />
                          <p className="text-xs text-white/30 uppercase tracking-wider mb-1">{spec.label}</p>
                          <p className="text-lg font-bold">{value}</p>
                        </div>
                      );
                    })}
                  </div>
                </motion.div>
              )}

              {activeTab === 'features' && (
                <motion.div key="features" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {product.features?.map((feature, i) => (
                      <div key={i} className="flex items-center gap-3 p-4 bg-white/[0.03] border border-white/[0.06] rounded-xl">
                        <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0" />
                        <span className="text-sm">{feature}</span>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}

              {activeTab === 'reviews' && (
                <motion.div key="reviews" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  <div className="grid lg:grid-cols-3 gap-8">
                    <div className="p-6 bg-white/[0.03] border border-white/[0.06] rounded-2xl text-center">
                      <p className="text-5xl font-bold mb-2">{product.rating}</p>
                      <div className="flex justify-center gap-1 mb-2">
                        {[...Array(5)].map((_, i) => <Star key={i} className="w-5 h-5 fill-amber-400 text-amber-400" />)}
                      </div>
                      <p className="text-sm text-white/40">{product.reviews} Bewertungen</p>
                      <div className="mt-4 space-y-2">
                        {[5, 4, 3, 2, 1].map((stars) => (
                          <div key={stars} className="flex items-center gap-2">
                            <span className="text-xs w-3">{stars}</span>
                            <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                            <div className="flex-1 h-2 bg-white/[0.06] rounded-full overflow-hidden">
                              <div
                                className="h-full bg-amber-400 rounded-full"
                                style={{ width: `${stars === 5 ? 70 : stars === 4 ? 20 : stars === 3 ? 10 : 0}%` }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className="lg:col-span-2 space-y-4">
                      {reviews.map((review, i) => (
                        <div key={i} className="p-5 bg-white/[0.03] border border-white/[0.06] rounded-2xl">
                          <div className="flex items-center justify-between mb-3">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-500 to-cyan-500 flex items-center justify-center text-black font-bold text-sm">
                                {review.name.charAt(0)}
                              </div>
                              <div>
                                <p className="font-medium text-sm">{review.name}</p>
                                <p className="text-xs text-white/30">{review.location} • {review.date}</p>
                              </div>
                            </div>
                            {review.verified && (
                              <span className="flex items-center gap-1 text-xs text-emerald-400">
                                <CheckCircle2 className="w-3.5 h-3.5" /> Verifiziert
                              </span>
                            )}
                          </div>
                          <div className="flex gap-0.5 mb-2">
                            {[...Array(review.rating)].map((_, j) => <Star key={j} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />)}
                          </div>
                          <p className="text-sm text-white/60 leading-relaxed">{review.text}</p>
                          <button className="flex items-center gap-1.5 mt-3 text-xs text-white/30 hover:text-white transition-colors">
                            <ThumbsUp className="w-3.5 h-3.5" /> Hilfreich ({review.helpful})
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}

              {activeTab === 'faq' && (
                <motion.div key="faq" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  <div className="max-w-3xl space-y-3">
                    {faqs.map((faq, i) => (
                      <div key={i} className="bg-white/[0.03] border border-white/[0.06] rounded-xl overflow-hidden">
                        <button
                          onClick={() => setExpandedFaq(expandedFaq === i ? null : i)}
                          className="w-full flex items-center justify-between p-5 text-left"
                        >
                          <span className="font-medium text-sm">{faq.q}</span>
                          {expandedFaq === i ? <ChevronUp className="w-4 h-4 text-white/30" /> : <ChevronDown className="w-4 h-4 text-white/30" />}
                        </button>
                        <AnimatePresence>
                          {expandedFaq === i && (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: 'auto', opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              className="overflow-hidden"
                            >
                              <p className="px-5 pb-5 text-sm text-white/50 leading-relaxed">{faq.a}</p>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Related Products */}
          {relatedProducts.length > 0 && (
            <div className="mb-20">
              <h2 className="text-2xl font-bold mb-8">Ähnliche Produkte</h2>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {relatedProducts.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
            </div>
          )}

          {/* Recently Viewed */}
          {recentProducts.length > 0 && (
            <div>
              <h2 className="text-2xl font-bold mb-8">Kürzlich angesehen</h2>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
                {recentProducts.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <Footer />
    </div>
  );
}
