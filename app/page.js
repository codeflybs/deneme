'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence, useScroll, useTransform, useInView } from 'framer-motion';
import {
  Zap, ChevronRight, ChevronLeft, ArrowRight, Star, Shield, Battery, Gauge,
  Timer, Weight, MapPin, Phone, Mail, Send, Menu, X, Heart, ShoppingCart,
  ChevronDown, Play, Award, Truck, Wrench, Settings, Check, Globe, Instagram,
  Youtube, MessageCircle, ArrowUp, Sparkles, CircleDot, Clock, Users, Leaf
} from 'lucide-react';

// ============================================================
// ANIMATION VARIANTS
// ============================================================
const fadeUp = {
  hidden: { opacity: 0, y: 40 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease: [0.25, 0.46, 0.45, 0.94] } }
};

const fadeIn = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.6 } }
};

const staggerContainer = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.12, delayChildren: 0.1 } }
};

const scaleIn = {
  hidden: { opacity: 0, scale: 0.9 },
  visible: { opacity: 1, scale: 1, transition: { duration: 0.5 } }
};

// ============================================================
// SECTION WRAPPER
// ============================================================
function Section({ children, className = '', id = '' }) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-50px' });

  return (
    <motion.section
      ref={ref}
      id={id}
      initial="hidden"
      animate={isInView ? 'visible' : 'hidden'}
      variants={staggerContainer}
      className={className}
    >
      {children}
    </motion.section>
  );
}

// ============================================================
// ANIMATED COUNTER
// ============================================================
function AnimatedCounter({ target, suffix = '', prefix = '' }) {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true });

  useEffect(() => {
    if (!isInView) return;
    let start = 0;
    const end = parseInt(target);
    const duration = 2000;
    const increment = end / (duration / 16);
    const timer = setInterval(() => {
      start += increment;
      if (start >= end) {
        setCount(end);
        clearInterval(timer);
      } else {
        setCount(Math.floor(start));
      }
    }, 16);
    return () => clearInterval(timer);
  }, [isInView, target]);

  return (
    <span ref={ref}>
      {prefix}{count.toLocaleString('de-CH')}{suffix}
    </span>
  );
}

// ============================================================
// PRODUCT CARD
// ============================================================
function ProductCard({ product, index }) {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <motion.div
      variants={fadeUp}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="group relative rounded-2xl overflow-hidden bg-gradient-to-b from-white/[0.06] to-white/[0.02] border border-white/[0.06] hover:border-emerald-500/30 transition-all duration-500"
    >
      {product.badge && (
        <div className="absolute top-4 left-4 z-10">
          <span className={`px-3 py-1 rounded-full text-xs font-semibold tracking-wider uppercase ${
            product.badge === 'Bestseller' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' :
            product.badge === 'Neu' ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30' :
            product.badge === 'Premium' ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30' :
            product.badge === 'Angebot' ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30' :
            'bg-white/10 text-white/80 border border-white/20'
          }`}>
            {product.badge}
          </span>
        </div>
      )}

      <div className="absolute top-4 right-4 z-10 flex gap-2">
        <button className="w-9 h-9 rounded-full glass flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 hover:bg-white/10">
          <Heart className="w-4 h-4" />
        </button>
      </div>

      <div className="relative aspect-[4/3] overflow-hidden">
        <motion.img
          src={product.image + '?w=600&h=450&fit=crop&auto=format'}
          alt={product.name}
          className="w-full h-full object-cover"
          animate={{ scale: isHovered ? 1.08 : 1 }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a] via-transparent to-transparent" />
      </div>

      <div className="p-6 relative">
        <p className="text-xs text-white/40 uppercase tracking-[0.2em] mb-2">{product.category.replace('-', ' ')}</p>
        <h3 className="text-xl font-bold mb-2 group-hover:text-emerald-400 transition-colors">{product.name}</h3>
        <p className="text-sm text-white/50 mb-4 line-clamp-2">{product.shortDescription}</p>

        <div className="flex items-center gap-4 mb-4 text-xs text-white/40">
          <span className="flex items-center gap-1"><Battery className="w-3.5 h-3.5 text-emerald-500" />{product.specs?.range}</span>
          <span className="flex items-center gap-1"><Gauge className="w-3.5 h-3.5 text-cyan-500" />{product.specs?.topSpeed}</span>
          <span className="flex items-center gap-1"><Zap className="w-3.5 h-3.5 text-amber-500" />{product.specs?.motor}</span>
        </div>

        <div className="flex items-center gap-2 mb-4">
          {product.colors?.map((c, i) => (
            <div key={i} className="w-5 h-5 rounded-full border-2 border-white/10" style={{ backgroundColor: c.hex }} title={c.name} />
          ))}
        </div>

        <div className="flex items-end justify-between">
          <div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold">CHF {product.price?.toLocaleString('de-CH')}</span>
              {product.originalPrice && (
                <span className="text-sm text-white/30 line-through">CHF {product.originalPrice?.toLocaleString('de-CH')}</span>
              )}
            </div>
            <p className="text-xs text-emerald-400 mt-1">ab CHF {product.monthlyPayment}.-/Mt.</p>
          </div>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="w-10 h-10 rounded-full bg-emerald-500 flex items-center justify-center text-black hover:bg-emerald-400 transition-colors"
          >
            <ArrowRight className="w-5 h-5" />
          </motion.button>
        </div>

        <div className="flex items-center gap-1 mt-3">
          {[...Array(5)].map((_, i) => (
            <Star key={i} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
          ))}
          <span className="text-xs text-white/40 ml-1">{product.rating} ({product.reviews})</span>
        </div>
      </div>
    </motion.div>
  );
}

// ============================================================
// MAIN APP
// ============================================================
export default function App() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [slides, setSlides] = useState([]);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [testimonials, setTestimonials] = useState([]);
  const [activeCategory, setActiveCategory] = useState('all');
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterStatus, setNewsletterStatus] = useState('');
  const [contactForm, setContactForm] = useState({ name: '', email: '', phone: '', subject: '', message: '' });
  const [contactStatus, setContactStatus] = useState('');
  const [configModel, setConfigModel] = useState(null);
  const [configColor, setConfigColor] = useState(0);
  const [configBattery, setConfigBattery] = useState('standard');
  const [configAccessories, setConfigAccessories] = useState([]);
  const heroRef = useRef(null);

  const { scrollYProgress } = useScroll();
  const headerBg = useTransform(scrollYProgress, [0, 0.05], ['rgba(10,10,10,0)', 'rgba(10,10,10,0.9)']);

  // Scroll listener
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
      setShowScrollTop(window.scrollY > 600);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Fetch data
  useEffect(() => {
    fetch('/api/hero-slides').then(r => r.json()).then(setSlides).catch(() => {});
    fetch('/api/products').then(r => r.json()).then(setProducts).catch(() => {});
    fetch('/api/categories').then(r => r.json()).then(setCategories).catch(() => {});
    fetch('/api/testimonials').then(r => r.json()).then(setTestimonials).catch(() => {});
  }, []);

  // Auto-slide
  useEffect(() => {
    if (slides.length === 0) return;
    const timer = setInterval(() => {
      setCurrentSlide(prev => (prev + 1) % slides.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [slides.length]);

  const nextSlide = useCallback(() => setCurrentSlide(prev => (prev + 1) % slides.length), [slides.length]);
  const prevSlide = useCallback(() => setCurrentSlide(prev => (prev - 1 + slides.length) % slides.length), [slides.length]);

  const filteredProducts = activeCategory === 'all'
    ? products
    : products.filter(p => p.category === activeCategory);

  const handleNewsletter = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: newsletterEmail }),
      });
      const data = await res.json();
      setNewsletterStatus(data.message || 'Erfolgreich!');
      setNewsletterEmail('');
      setTimeout(() => setNewsletterStatus(''), 4000);
    } catch {
      setNewsletterStatus('Fehler beim Anmelden');
    }
  };

  const handleContact = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(contactForm),
      });
      const data = await res.json();
      if (res.ok) {
        setContactStatus('Nachricht erfolgreich gesendet!');
        setContactForm({ name: '', email: '', phone: '', subject: '', message: '' });
      } else {
        setContactStatus(data.error || 'Fehler');
      }
      setTimeout(() => setContactStatus(''), 5000);
    } catch {
      setContactStatus('Fehler beim Senden');
    }
  };

  const configProduct = configModel ? products.find(p => p.id === configModel) : (products.length > 0 ? products[0] : null);
  const batteryPrices = { standard: 0, extended: 1200, premium: 2400 };
  const accessoryOptions = [
    { id: 'topcase', name: 'Top Case', price: 390 },
    { id: 'alarm', name: 'Alarmsystem', price: 290 },
    { id: 'gps', name: 'GPS-Tracker', price: 190 },
    { id: 'phone', name: 'Handyhalterung', price: 59 },
    { id: 'usb', name: 'USB-Ladegerät', price: 49 },
    { id: 'cover', name: 'Schutzhülle', price: 129 },
  ];

  const configTotalPrice = configProduct
    ? configProduct.price + batteryPrices[configBattery] + configAccessories.reduce((sum, accId) => {
        const acc = accessoryOptions.find(a => a.id === accId);
        return sum + (acc?.price || 0);
      }, 0)
    : 0;

  const navItems = [
    { label: 'Modelle', href: '#produkte' },
    { label: 'Konfigurator', href: '#konfigurator' },
    { label: 'Über uns', href: '#ueber-uns' },
    { label: 'Kontakt', href: '#kontakt' },
  ];

  return (
    <div className="relative min-h-screen bg-[#0a0a0a] text-white overflow-x-hidden">
      {/* ====== PROGRESS BAR ====== */}
      <motion.div
        className="fixed top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-emerald-500 via-cyan-500 to-emerald-500 z-[100] origin-left"
        style={{ scaleX: scrollYProgress }}
      />

      {/* ====== NAVIGATION ====== */}
      <motion.header
        style={{ backgroundColor: headerBg }}
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${scrolled ? 'backdrop-blur-xl border-b border-white/5' : ''}`}
      >
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            <a href="#" className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-cyan-500 flex items-center justify-center">
                <Zap className="w-6 h-6 text-black" />
              </div>
              <span className="text-xl font-bold tracking-tight">
                VOLT<span className="text-emerald-400">RIDE</span>
              </span>
            </a>

            <nav className="hidden lg:flex items-center gap-8">
              {navItems.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  className="text-sm font-medium text-white/60 hover:text-white transition-colors relative group"
                >
                  {item.label}
                  <span className="absolute -bottom-1 left-0 w-0 h-[2px] bg-emerald-500 transition-all duration-300 group-hover:w-full" />
                </a>
              ))}
            </nav>

            <div className="hidden lg:flex items-center gap-4">
              <button className="flex items-center gap-2 text-sm text-white/60 hover:text-white transition-colors">
                <Globe className="w-4 h-4" />
                DE
              </button>
              <button className="relative w-10 h-10 rounded-full glass flex items-center justify-center hover:bg-white/10 transition-colors">
                <Heart className="w-5 h-5" />
              </button>
              <button className="relative w-10 h-10 rounded-full glass flex items-center justify-center hover:bg-white/10 transition-colors">
                <ShoppingCart className="w-5 h-5" />
              </button>
              <motion.a
                href="#kontakt"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="px-5 py-2.5 bg-emerald-500 text-black text-sm font-semibold rounded-full hover:bg-emerald-400 transition-colors"
              >
                Probefahrt
              </motion.a>
            </div>

            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="lg:hidden w-10 h-10 rounded-full glass flex items-center justify-center"
            >
              {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        <AnimatePresence>
          {menuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="lg:hidden bg-[#0a0a0a]/98 backdrop-blur-xl border-t border-white/5"
            >
              <div className="px-6 py-6 space-y-4">
                {navItems.map((item) => (
                  <a
                    key={item.label}
                    href={item.href}
                    onClick={() => setMenuOpen(false)}
                    className="block text-lg font-medium text-white/80 hover:text-emerald-400 transition-colors py-2"
                  >
                    {item.label}
                  </a>
                ))}
                <a href="#kontakt" className="block w-full py-3 bg-emerald-500 text-black text-center font-semibold rounded-full mt-4">
                  Probefahrt buchen
                </a>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.header>

      {/* ====== HERO SECTION ====== */}
      <section ref={heroRef} className="relative h-screen min-h-[700px] overflow-hidden">
        <AnimatePresence mode="wait">
          {slides[currentSlide] && (
            <motion.div
              key={currentSlide}
              initial={{ opacity: 0, scale: 1.1 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 1.2, ease: 'easeInOut' }}
              className="absolute inset-0"
            >
              <img
                src={slides[currentSlide].image + '?w=1920&h=1080&fit=crop&auto=format&q=80'}
                alt=""
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#0a0a0a] via-[#0a0a0a]/70 to-transparent" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a] via-transparent to-[#0a0a0a]/30" />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Floating particles */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {[...Array(6)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute w-1 h-1 bg-emerald-500/30 rounded-full"
              style={{ left: `${15 + i * 15}%`, top: `${20 + i * 10}%` }}
              animate={{
                y: [0, -30, 0],
                opacity: [0.3, 0.8, 0.3],
              }}
              transition={{
                duration: 3 + i * 0.5,
                repeat: Infinity,
                delay: i * 0.4,
              }}
            />
          ))}
        </div>

        <div className="absolute inset-0 flex items-center">
          <div className="max-w-7xl mx-auto px-6 lg:px-8 w-full">
            <AnimatePresence mode="wait">
              {slides[currentSlide] && (
                <motion.div
                  key={`content-${currentSlide}`}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.6 }}
                  className="max-w-2xl"
                >
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2, duration: 0.6 }}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass mb-6"
                  >
                    <Sparkles className="w-4 h-4 text-emerald-400" />
                    <span className="text-sm text-white/70">{slides[currentSlide].subtitle}</span>
                  </motion.div>

                  <motion.h1
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4, duration: 0.8 }}
                    className="text-5xl sm:text-6xl lg:text-7xl font-bold leading-[1.05] mb-6"
                  >
                    {slides[currentSlide].title.split(' ').map((word, i) => (
                      <span key={i}>
                        {i === slides[currentSlide].title.split(' ').length - 1 ? (
                          <span className="text-gradient">{word}</span>
                        ) : (
                          word
                        )}{' '}
                      </span>
                    ))}
                  </motion.h1>

                  <motion.p
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.6, duration: 0.6 }}
                    className="text-lg text-white/50 mb-8 max-w-lg leading-relaxed"
                  >
                    {slides[currentSlide].description}
                  </motion.p>

                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.8, duration: 0.6 }}
                    className="flex flex-wrap gap-4"
                  >
                    <a
                      href={slides[currentSlide].ctaPrimary?.link}
                      className="group px-8 py-4 bg-emerald-500 text-black font-semibold rounded-full hover:bg-emerald-400 transition-all flex items-center gap-2"
                    >
                      {slides[currentSlide].ctaPrimary?.text}
                      <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                    </a>
                    <a
                      href={slides[currentSlide].ctaSecondary?.link}
                      className="px-8 py-4 glass text-white font-semibold rounded-full hover:bg-white/10 transition-all"
                    >
                      {slides[currentSlide].ctaSecondary?.text}
                    </a>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Slide controls */}
        {slides.length > 1 && (
          <>
            <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex items-center gap-3 z-10">
              {slides.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setCurrentSlide(i)}
                  className={`transition-all duration-500 rounded-full ${
                    i === currentSlide ? 'w-10 h-2 bg-emerald-500' : 'w-2 h-2 bg-white/20 hover:bg-white/40'
                  }`}
                />
              ))}
            </div>

            <button
              onClick={prevSlide}
              className="absolute left-6 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full glass flex items-center justify-center hover:bg-white/10 transition-all opacity-0 hover:opacity-100 z-10"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
            <button
              onClick={nextSlide}
              className="absolute right-6 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full glass flex items-center justify-center hover:bg-white/10 transition-all opacity-0 hover:opacity-100 z-10"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          </>
        )}

        {/* Scroll indicator */}
        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ repeat: Infinity, duration: 2 }}
          className="absolute bottom-10 right-10 flex flex-col items-center gap-2 text-white/30 z-10"
        >
          <span className="text-xs uppercase tracking-[0.2em] [writing-mode:vertical-lr]">Scroll</span>
          <div className="w-[1px] h-8 bg-gradient-to-b from-white/30 to-transparent" />
        </motion.div>
      </section>

      {/* ====== BANNER ====== */}
      <div className="relative overflow-hidden py-4 bg-gradient-to-r from-emerald-500/10 via-cyan-500/10 to-emerald-500/10 border-y border-white/5">
        <motion.div
          animate={{ x: [0, -1000] }}
          transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
          className="flex gap-12 whitespace-nowrap"
        >
          {[
            '✨ Schweizer Qualität',
            '⚡ 0% Finanzierung',
            '🚚 Kostenlose Lieferung',
            '🛡️ 3 Jahre Garantie',
            '🌟 Premium Service',
            '🔧 Werkstatt & Reparatur',
            '✨ Schweizer Qualität',
            '⚡ 0% Finanzierung',
            '🚚 Kostenlose Lieferung',
            '🛡️ 3 Jahre Garantie',
            '🌟 Premium Service',
            '🔧 Werkstatt & Reparatur',
          ].map((text, i) => (
            <span key={i} className="text-sm font-medium text-white/50">{text}</span>
          ))}
        </motion.div>
      </div>

      {/* ====== STATS ====== */}
      <Section className="py-20 lg:py-28" id="stats">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              { value: '15000', suffix: '+', label: 'Zufriedene Kunden', icon: Users },
              { value: '250', suffix: '+', label: 'km max. Reichweite', icon: Battery },
              { value: '50', suffix: '+', label: 'Modelle verfügbar', icon: Sparkles },
              { value: '98', suffix: '%', label: 'Kundenzufriedenheit', icon: Award },
            ].map((stat, i) => (
              <motion.div
                key={i}
                variants={fadeUp}
                className="text-center p-6 rounded-2xl glass hover:bg-white/[0.06] transition-all duration-300"
              >
                <stat.icon className="w-8 h-8 text-emerald-500 mx-auto mb-4" />
                <div className="text-3xl lg:text-4xl font-bold mb-2">
                  <AnimatedCounter target={stat.value} suffix={stat.suffix} />
                </div>
                <p className="text-sm text-white/40">{stat.label}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </Section>

      {/* ====== CATEGORIES ====== */}
      <Section className="py-20 lg:py-28 relative" id="kategorien">
        <div className="absolute inset-0 bg-gradient-to-b from-emerald-500/[0.02] to-transparent pointer-events-none" />
        <div className="max-w-7xl mx-auto px-6 lg:px-8 relative">
          <motion.div variants={fadeUp} className="text-center mb-16">
            <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass text-sm text-emerald-400 mb-6">
              <CircleDot className="w-4 h-4" /> Kategorien
            </span>
            <h2 className="text-4xl lg:text-5xl font-bold mb-4">Unsere <span className="text-gradient">Fahrzeugwelt</span></h2>
            <p className="text-lg text-white/40 max-w-2xl mx-auto">
              Entdecken Sie unser komplettes Sortiment an Premium-Elektrofahrzeugen
            </p>
          </motion.div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {categories.map((cat, i) => {
              const IconMap = { Zap, Bike: Gauge, CircleDot, Truck, Settings, Wrench };
              const Icon = IconMap[cat.icon] || Zap;
              return (
                <motion.button
                  key={cat.id || i}
                  variants={scaleIn}
                  onClick={() => setActiveCategory(cat.slug)}
                  whileHover={{ y: -4 }}
                  className={`p-6 rounded-2xl text-center transition-all duration-300 ${
                    activeCategory === cat.slug
                      ? 'bg-emerald-500/10 border border-emerald-500/30 shadow-lg shadow-emerald-500/5'
                      : 'glass hover:bg-white/[0.06]'
                  }`}
                >
                  <Icon className={`w-8 h-8 mx-auto mb-3 ${activeCategory === cat.slug ? 'text-emerald-400' : 'text-white/40'}`} />
                  <p className={`text-sm font-medium ${activeCategory === cat.slug ? 'text-emerald-400' : 'text-white/60'}`}>
                    {cat.name}
                  </p>
                </motion.button>
              );
            })}
          </div>
        </div>
      </Section>

      {/* ====== PRODUCTS ====== */}
      <Section className="py-20 lg:py-28" id="produkte">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <motion.div variants={fadeUp} className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
            <div>
              <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass text-sm text-emerald-400 mb-6">
                <Sparkles className="w-4 h-4" /> Unsere Modelle
              </span>
              <h2 className="text-4xl lg:text-5xl font-bold">
                {activeCategory === 'all' ? 'Alle' : categories.find(c => c.slug === activeCategory)?.name || ''}{' '}
                <span className="text-gradient">Modelle</span>
              </h2>
            </div>
            <div className="flex gap-2 flex-wrap">
              <button
                onClick={() => setActiveCategory('all')}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                  activeCategory === 'all' ? 'bg-emerald-500 text-black' : 'glass text-white/60 hover:text-white'
                }`}
              >
                Alle
              </button>
              {categories.slice(0, 4).map((cat) => (
                <button
                  key={cat.slug}
                  onClick={() => setActiveCategory(cat.slug)}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                    activeCategory === cat.slug ? 'bg-emerald-500 text-black' : 'glass text-white/60 hover:text-white'
                  }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          </motion.div>

          <motion.div
            variants={staggerContainer}
            initial="hidden"
            animate="visible"
            className="grid md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            <AnimatePresence mode="wait">
              {filteredProducts.map((product, i) => (
                <ProductCard key={product.id} product={product} index={i} />
              ))}
            </AnimatePresence>
          </motion.div>

          {filteredProducts.length === 0 && (
            <div className="text-center py-20">
              <p className="text-white/40 text-lg">Keine Produkte in dieser Kategorie gefunden.</p>
            </div>
          )}
        </div>
      </Section>

      {/* ====== CONFIGURATOR ====== */}
      <Section className="py-20 lg:py-28 relative" id="konfigurator">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-emerald-500/[0.02] to-transparent pointer-events-none" />
        <div className="max-w-7xl mx-auto px-6 lg:px-8 relative">
          <motion.div variants={fadeUp} className="text-center mb-16">
            <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass text-sm text-emerald-400 mb-6">
              <Settings className="w-4 h-4" /> Fahrzeug-Konfigurator
            </span>
            <h2 className="text-4xl lg:text-5xl font-bold mb-4">Konfigurieren Sie Ihr <span className="text-gradient">Traumfahrzeug</span></h2>
            <p className="text-lg text-white/40 max-w-2xl mx-auto">
              Wählen Sie Modell, Farbe, Batterie und Zubehör – sehen Sie den Preis in Echtzeit
            </p>
          </motion.div>

          <div className="grid lg:grid-cols-2 gap-8">
            {/* Preview */}
            <motion.div variants={fadeUp} className="relative rounded-3xl overflow-hidden glass-strong p-4">
              {configProduct && (
                <>
                  <div className="aspect-[4/3] rounded-2xl overflow-hidden relative">
                    <img
                      src={configProduct.image + '?w=800&h=600&fit=crop&auto=format'}
                      alt={configProduct.name}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a]/60 to-transparent" />
                    <div className="absolute bottom-6 left-6">
                      <h3 className="text-2xl font-bold">{configProduct.name}</h3>
                      <p className="text-white/50 text-sm">{configProduct.shortDescription}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-3 mt-4">
                    {Object.entries(configProduct.specs || {}).slice(0, 6).map(([key, value]) => {
                      const labels = { range: 'Reichweite', topSpeed: 'Höchstgeschw.', motor: 'Motor', battery: 'Batterie', weight: 'Gewicht', chargingTime: 'Ladezeit' };
                      return (
                        <div key={key} className="p-3 rounded-xl bg-white/[0.03] text-center">
                          <p className="text-xs text-white/30 mb-1">{labels[key] || key}</p>
                          <p className="text-sm font-semibold text-emerald-400">{value}</p>
                        </div>
                      );
                    })}
                  </div>
                </>
              )}
            </motion.div>

            {/* Options */}
            <motion.div variants={fadeUp} className="space-y-6">
              {/* Model selection */}
              <div className="glass-strong rounded-2xl p-6">
                <h4 className="text-sm font-semibold uppercase tracking-wider text-white/40 mb-4">1. Modell wählen</h4>
                <div className="grid grid-cols-2 gap-3">
                  {products.filter(p => ['e-scooter', 'e-motorraeder', 'e-mopeds'].includes(p.category)).map((p) => (
                    <button
                      key={p.id}
                      onClick={() => { setConfigModel(p.id); setConfigColor(0); }}
                      className={`p-3 rounded-xl text-left text-sm transition-all ${
                        (configModel || products[0]?.id) === p.id
                          ? 'bg-emerald-500/10 border border-emerald-500/30 text-emerald-400'
                          : 'bg-white/[0.03] border border-white/5 text-white/60 hover:bg-white/[0.06]'
                      }`}
                    >
                      <p className="font-medium">{p.name}</p>
                      <p className="text-xs mt-1 opacity-60">CHF {p.price.toLocaleString('de-CH')}</p>
                    </button>
                  ))}
                </div>
              </div>

              {/* Color */}
              {configProduct && (
                <div className="glass-strong rounded-2xl p-6">
                  <h4 className="text-sm font-semibold uppercase tracking-wider text-white/40 mb-4">2. Farbe wählen</h4>
                  <div className="flex gap-3">
                    {configProduct.colors?.map((color, i) => (
                      <button
                        key={i}
                        onClick={() => setConfigColor(i)}
                        className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                          configColor === i
                            ? 'bg-white/[0.06] border border-emerald-500/30'
                            : 'bg-white/[0.02] border border-white/5 hover:bg-white/[0.04]'
                        }`}
                      >
                        <div className="w-6 h-6 rounded-full border-2 border-white/20" style={{ backgroundColor: color.hex }} />
                        <span className="text-sm">{color.name}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Battery */}
              <div className="glass-strong rounded-2xl p-6">
                <h4 className="text-sm font-semibold uppercase tracking-wider text-white/40 mb-4">3. Batterie wählen</h4>
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { key: 'standard', label: 'Standard', desc: 'Basis-Reichweite', price: 0 },
                    { key: 'extended', label: 'Extended', desc: '+40% Reichweite', price: 1200 },
                    { key: 'premium', label: 'Premium', desc: '+80% Reichweite', price: 2400 },
                  ].map((opt) => (
                    <button
                      key={opt.key}
                      onClick={() => setConfigBattery(opt.key)}
                      className={`p-4 rounded-xl text-left transition-all ${
                        configBattery === opt.key
                          ? 'bg-emerald-500/10 border border-emerald-500/30'
                          : 'bg-white/[0.03] border border-white/5 hover:bg-white/[0.06]'
                      }`}
                    >
                      <Battery className={`w-5 h-5 mb-2 ${configBattery === opt.key ? 'text-emerald-400' : 'text-white/30'}`} />
                      <p className="text-sm font-medium">{opt.label}</p>
                      <p className="text-xs text-white/30 mt-1">{opt.desc}</p>
                      {opt.price > 0 && <p className="text-xs text-emerald-400 mt-1">+CHF {opt.price.toLocaleString('de-CH')}</p>}
                    </button>
                  ))}
                </div>
              </div>

              {/* Accessories */}
              <div className="glass-strong rounded-2xl p-6">
                <h4 className="text-sm font-semibold uppercase tracking-wider text-white/40 mb-4">4. Zubehör</h4>
                <div className="grid grid-cols-2 gap-3">
                  {accessoryOptions.map((acc) => (
                    <button
                      key={acc.id}
                      onClick={() => {
                        setConfigAccessories(prev =>
                          prev.includes(acc.id) ? prev.filter(a => a !== acc.id) : [...prev, acc.id]
                        );
                      }}
                      className={`p-3 rounded-xl text-left text-sm flex items-center gap-3 transition-all ${
                        configAccessories.includes(acc.id)
                          ? 'bg-emerald-500/10 border border-emerald-500/30'
                          : 'bg-white/[0.03] border border-white/5 hover:bg-white/[0.06]'
                      }`}
                    >
                      <div className={`w-5 h-5 rounded flex items-center justify-center ${
                        configAccessories.includes(acc.id) ? 'bg-emerald-500 text-black' : 'bg-white/10'
                      }`}>
                        {configAccessories.includes(acc.id) && <Check className="w-3 h-3" />}
                      </div>
                      <div>
                        <p className="font-medium">{acc.name}</p>
                        <p className="text-xs text-emerald-400">+CHF {acc.price}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Total */}
              <div className="glass-strong rounded-2xl p-6 bg-gradient-to-r from-emerald-500/[0.06] to-cyan-500/[0.06]">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-white/40">Gesamtpreis</span>
                  <span className="text-3xl font-bold">CHF {configTotalPrice.toLocaleString('de-CH')}.-</span>
                </div>
                <div className="flex items-center justify-between mb-6">
                  <span className="text-white/40">Monatliche Rate</span>
                  <span className="text-lg text-emerald-400 font-semibold">
                    ab CHF {Math.round(configTotalPrice / 48)}.-/Mt.
                  </span>
                </div>
                <div className="flex gap-3">
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="flex-1 py-4 bg-emerald-500 text-black font-semibold rounded-xl hover:bg-emerald-400 transition-colors flex items-center justify-center gap-2"
                  >
                    <ShoppingCart className="w-5 h-5" />
                    Jetzt bestellen
                  </motion.button>
                  <button className="px-6 py-4 glass rounded-xl text-white/60 hover:text-white hover:bg-white/10 transition-all">
                    <Heart className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </Section>

      {/* ====== WHY CHOOSE US ====== */}
      <Section className="py-20 lg:py-28" id="ueber-uns">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <motion.div variants={fadeUp} className="text-center mb-16">
            <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass text-sm text-emerald-400 mb-6">
              <Award className="w-4 h-4" /> Warum VOLTRIDE
            </span>
            <h2 className="text-4xl lg:text-5xl font-bold mb-4">Warum <span className="text-gradient">VOLTRIDE</span> wählen?</h2>
            <p className="text-lg text-white/40 max-w-2xl mx-auto">
              Wir setzen neue Masstäbe in Qualität, Design und Service
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                icon: Shield,
                title: 'Schweizer Qualität',
                description: 'Alle Fahrzeuge werden nach strengsten Schweizer Qualitätsstandards geprüft und zertifiziert.',
                gradient: 'from-emerald-500/20 to-emerald-500/0',
              },
              {
                icon: Battery,
                title: 'Modernste Akkutechnologie',
                description: 'Langlebige Lithium-Ionen-Batterien mit bis zu 250km Reichweite und Schnellladefunktion.',
                gradient: 'from-cyan-500/20 to-cyan-500/0',
              },
              {
                icon: Wrench,
                title: 'Premium Service',
                description: 'Schweizweites Servicenetz mit zertifizierten Technikern und 24/7 Pannenhilfe.',
                gradient: 'from-amber-500/20 to-amber-500/0',
              },
              {
                icon: Leaf,
                title: '100% Emissionsfrei',
                description: 'Null CO₂-Emissionen. Fahren Sie nachhaltig und umweltbewusst durch die Schweiz.',
                gradient: 'from-green-500/20 to-green-500/0',
              },
              {
                icon: Clock,
                title: 'Express-Lieferung',
                description: 'Kostenlose Lieferung in die gesamte Schweiz. Express innerhalb von 48 Stunden.',
                gradient: 'from-purple-500/20 to-purple-500/0',
              },
              {
                icon: Award,
                title: '3 Jahre Garantie',
                description: 'Umfassende Garantie auf alle Fahrzeuge. Zusätzliche Garantieverlängerung möglich.',
                gradient: 'from-rose-500/20 to-rose-500/0',
              },
            ].map((feature, i) => (
              <motion.div
                key={i}
                variants={fadeUp}
                whileHover={{ y: -4 }}
                className="group relative p-8 rounded-2xl glass hover:bg-white/[0.06] transition-all duration-500 overflow-hidden"
              >
                <div className={`absolute top-0 left-0 w-full h-1 bg-gradient-to-r ${feature.gradient}`} />
                <feature.icon className="w-10 h-10 text-emerald-500 mb-5 group-hover:scale-110 transition-transform duration-300" />
                <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
                <p className="text-white/40 leading-relaxed">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </Section>

      {/* ====== TESTIMONIALS ====== */}
      <Section className="py-20 lg:py-28 relative" id="bewertungen">
        <div className="absolute inset-0 bg-gradient-to-b from-emerald-500/[0.02] via-transparent to-cyan-500/[0.02] pointer-events-none" />
        <div className="max-w-7xl mx-auto px-6 lg:px-8 relative">
          <motion.div variants={fadeUp} className="text-center mb-16">
            <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass text-sm text-emerald-400 mb-6">
              <Star className="w-4 h-4" /> Kundenstimmen
            </span>
            <h2 className="text-4xl lg:text-5xl font-bold mb-4">Was unsere Kunden <span className="text-gradient">sagen</span></h2>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {testimonials.map((t, i) => (
              <motion.div
                key={t.id || i}
                variants={fadeUp}
                className="p-6 rounded-2xl glass hover:bg-white/[0.06] transition-all duration-300"
              >
                <div className="flex gap-1 mb-4">
                  {[...Array(t.rating || 5)].map((_, j) => (
                    <Star key={j} className="w-4 h-4 fill-amber-400 text-amber-400" />
                  ))}
                </div>
                <p className="text-white/60 mb-6 leading-relaxed text-sm">&ldquo;{t.text}&rdquo;</p>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-500 to-cyan-500 flex items-center justify-center text-black font-bold text-sm">
                    {t.name?.charAt(0)}
                  </div>
                  <div>
                    <p className="font-medium text-sm">{t.name}</p>
                    <p className="text-xs text-white/30 flex items-center gap-1"><MapPin className="w-3 h-3" />{t.location}</p>
                  </div>
                </div>
                {t.product && <p className="text-xs text-emerald-400 mt-3">{t.product}</p>}
              </motion.div>
            ))}
          </div>
        </div>
      </Section>

      {/* ====== CTA BANNER ====== */}
      <Section className="py-20 lg:py-28">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <motion.div
            variants={fadeUp}
            className="relative rounded-3xl overflow-hidden"
          >
            <img
              src="https://images.unsplash.com/photo-1566262258598-53deb7089bf8?w=1400&h=500&fit=crop&auto=format"
              alt=""
              className="w-full h-[400px] lg:h-[500px] object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#0a0a0a] via-[#0a0a0a]/80 to-transparent" />
            <div className="absolute inset-0 flex items-center">
              <div className="max-w-xl px-10 lg:px-16">
                <h2 className="text-3xl lg:text-5xl font-bold mb-4">Erleben Sie die <span className="text-gradient">Zukunft</span></h2>
                <p className="text-white/50 mb-8 text-lg">Buchen Sie eine kostenlose Probefahrt und überzeugen Sie sich selbst von der Qualität unserer Fahrzeuge.</p>
                <div className="flex flex-wrap gap-4">
                  <a href="#kontakt" className="px-8 py-4 bg-emerald-500 text-black font-semibold rounded-full hover:bg-emerald-400 transition-colors flex items-center gap-2">
                    Probefahrt buchen <ArrowRight className="w-5 h-5" />
                  </a>
                  <a href="tel:+41441234567" className="px-8 py-4 glass text-white font-semibold rounded-full hover:bg-white/10 transition-all flex items-center gap-2">
                    <Phone className="w-5 h-5" /> Anrufen
                  </a>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </Section>

      {/* ====== CONTACT ====== */}
      <Section className="py-20 lg:py-28" id="kontakt">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <motion.div variants={fadeUp} className="text-center mb-16">
            <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass text-sm text-emerald-400 mb-6">
              <MessageCircle className="w-4 h-4" /> Kontakt
            </span>
            <h2 className="text-4xl lg:text-5xl font-bold mb-4">Wir sind für Sie <span className="text-gradient">da</span></h2>
            <p className="text-lg text-white/40 max-w-2xl mx-auto">
              Haben Sie Fragen? Kontaktieren Sie uns – wir beraten Sie gerne
            </p>
          </motion.div>

          <div className="grid lg:grid-cols-5 gap-8">
            <motion.div variants={fadeUp} className="lg:col-span-3">
              <form onSubmit={handleContact} className="glass-strong rounded-2xl p-8 space-y-5">
                <div className="grid md:grid-cols-2 gap-5">
                  <div>
                    <label className="text-sm text-white/40 mb-2 block">Name *</label>
                    <input
                      type="text"
                      value={contactForm.name}
                      onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl bg-white/[0.04] border border-white/10 text-white placeholder-white/20 focus:border-emerald-500/50 focus:outline-none focus:ring-1 focus:ring-emerald-500/30 transition-all"
                      placeholder="Ihr Name"
                      required
                    />
                  </div>
                  <div>
                    <label className="text-sm text-white/40 mb-2 block">E-Mail *</label>
                    <input
                      type="email"
                      value={contactForm.email}
                      onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl bg-white/[0.04] border border-white/10 text-white placeholder-white/20 focus:border-emerald-500/50 focus:outline-none focus:ring-1 focus:ring-emerald-500/30 transition-all"
                      placeholder="ihre@email.ch"
                      required
                    />
                  </div>
                </div>
                <div className="grid md:grid-cols-2 gap-5">
                  <div>
                    <label className="text-sm text-white/40 mb-2 block">Telefon</label>
                    <input
                      type="tel"
                      value={contactForm.phone}
                      onChange={(e) => setContactForm({ ...contactForm, phone: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl bg-white/[0.04] border border-white/10 text-white placeholder-white/20 focus:border-emerald-500/50 focus:outline-none focus:ring-1 focus:ring-emerald-500/30 transition-all"
                      placeholder="+41 44 123 45 67"
                    />
                  </div>
                  <div>
                    <label className="text-sm text-white/40 mb-2 block">Betreff</label>
                    <input
                      type="text"
                      value={contactForm.subject}
                      onChange={(e) => setContactForm({ ...contactForm, subject: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl bg-white/[0.04] border border-white/10 text-white placeholder-white/20 focus:border-emerald-500/50 focus:outline-none focus:ring-1 focus:ring-emerald-500/30 transition-all"
                      placeholder="Probefahrt, Beratung..."
                    />
                  </div>
                </div>
                <div>
                  <label className="text-sm text-white/40 mb-2 block">Nachricht *</label>
                  <textarea
                    value={contactForm.message}
                    onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                    rows={5}
                    className="w-full px-4 py-3 rounded-xl bg-white/[0.04] border border-white/10 text-white placeholder-white/20 focus:border-emerald-500/50 focus:outline-none focus:ring-1 focus:ring-emerald-500/30 transition-all resize-none"
                    placeholder="Ihre Nachricht..."
                    required
                  />
                </div>
                <motion.button
                  type="submit"
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.99 }}
                  className="w-full py-4 bg-emerald-500 text-black font-semibold rounded-xl hover:bg-emerald-400 transition-colors flex items-center justify-center gap-2"
                >
                  <Send className="w-5 h-5" />
                  Nachricht senden
                </motion.button>
                {contactStatus && (
                  <p className={`text-sm text-center ${contactStatus.includes('erfolgreich') ? 'text-emerald-400' : 'text-rose-400'}`}>
                    {contactStatus}
                  </p>
                )}
              </form>
            </motion.div>

            <motion.div variants={fadeUp} className="lg:col-span-2 space-y-6">
              {[
                { icon: MapPin, title: 'Adresse', lines: ['VOLTRIDE GmbH', 'Bahnhofstrasse 42', '8001 Zürich, Schweiz'] },
                { icon: Phone, title: 'Telefon', lines: ['+41 44 123 45 67', 'Mo-Fr: 08:00 - 18:00', 'Sa: 09:00 - 16:00'] },
                { icon: Mail, title: 'E-Mail', lines: ['info@voltride.ch', 'service@voltride.ch', 'verkauf@voltride.ch'] },
              ].map((info, i) => (
                <div key={i} className="glass-strong rounded-2xl p-6 flex gap-4">
                  <div className="w-12 h-12 rounded-xl bg-emerald-500/10 flex items-center justify-center flex-shrink-0">
                    <info.icon className="w-6 h-6 text-emerald-500" />
                  </div>
                  <div>
                    <h4 className="font-semibold mb-2">{info.title}</h4>
                    {info.lines.map((line, j) => (
                      <p key={j} className="text-sm text-white/40">{line}</p>
                    ))}
                  </div>
                </div>
              ))}

              <div className="glass-strong rounded-2xl p-6">
                <h4 className="font-semibold mb-4">Folgen Sie uns</h4>
                <div className="flex gap-3">
                  {[Instagram, Youtube, MessageCircle].map((Icon, i) => (
                    <button
                      key={i}
                      className="w-10 h-10 rounded-xl bg-white/[0.04] flex items-center justify-center hover:bg-emerald-500/10 hover:text-emerald-400 transition-all"
                    >
                      <Icon className="w-5 h-5" />
                    </button>
                  ))}
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </Section>

      {/* ====== NEWSLETTER ====== */}
      <Section className="py-20 lg:py-28">
        <div className="max-w-4xl mx-auto px-6 lg:px-8">
          <motion.div variants={fadeUp} className="text-center glass-strong rounded-3xl p-10 lg:p-16 relative overflow-hidden">
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-40 h-40 bg-emerald-500/20 rounded-full blur-[100px]" />
            <h2 className="text-3xl lg:text-4xl font-bold mb-4 relative">
              Bleiben Sie <span className="text-gradient">informiert</span>
            </h2>
            <p className="text-white/40 mb-8 max-w-lg mx-auto relative">
              Erhalten Sie exklusive Angebote, Neuigkeiten und Einladungen zu Events direkt in Ihr Postfach.
            </p>
            <form onSubmit={handleNewsletter} className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto relative">
              <input
                type="email"
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                className="flex-1 px-5 py-4 rounded-xl bg-white/[0.04] border border-white/10 text-white placeholder-white/20 focus:border-emerald-500/50 focus:outline-none transition-all"
                placeholder="Ihre E-Mail-Adresse"
                required
              />
              <motion.button
                type="submit"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="px-8 py-4 bg-emerald-500 text-black font-semibold rounded-xl hover:bg-emerald-400 transition-colors whitespace-nowrap"
              >
                Anmelden
              </motion.button>
            </form>
            {newsletterStatus && (
              <p className="text-sm text-emerald-400 mt-4">{newsletterStatus}</p>
            )}
          </motion.div>
        </div>
      </Section>

      {/* ====== FOOTER ====== */}
      <footer className="border-t border-white/5 pt-16 pb-8">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-10 mb-16">
            <div className="col-span-2 lg:col-span-1">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-cyan-500 flex items-center justify-center">
                  <Zap className="w-6 h-6 text-black" />
                </div>
                <span className="text-xl font-bold">VOLT<span className="text-emerald-400">RIDE</span></span>
              </div>
              <p className="text-sm text-white/30 mb-4 leading-relaxed">
                Premium Elektromobilität für die Schweiz. Qualität, Design und Nachhaltigkeit.
              </p>
              <div className="flex gap-3">
                {[Instagram, Youtube, MessageCircle].map((Icon, i) => (
                  <button key={i} className="w-9 h-9 rounded-lg bg-white/[0.04] flex items-center justify-center hover:bg-emerald-500/10 transition-all">
                    <Icon className="w-4 h-4 text-white/40" />
                  </button>
                ))}
              </div>
            </div>

            {[
              {
                title: 'Fahrzeuge',
                links: ['E-Scooter', 'E-Motorräder', 'E-Mopeds', 'Lieferfahrzeuge', 'Zubehör', 'Ersatzteile'],
              },
              {
                title: 'Services',
                links: ['Werkstatt', 'Finanzierung', 'Versicherung', 'Garantie', 'Probefahrt', 'Beratung'],
              },
              {
                title: 'Unternehmen',
                links: ['Über uns', 'Karriere', 'Presse', 'Partner', 'Blog', 'Events'],
              },
              {
                title: 'Rechtliches',
                links: ['AGB', 'Datenschutz', 'Impressum', 'Cookie-Richtlinie', 'Widerrufsrecht'],
              },
            ].map((col, i) => (
              <div key={i}>
                <h4 className="text-sm font-semibold uppercase tracking-wider text-white/50 mb-4">{col.title}</h4>
                <ul className="space-y-2.5">
                  {col.links.map((link, j) => (
                    <li key={j}>
                      <a href="#" className="text-sm text-white/30 hover:text-emerald-400 transition-colors">{link}</a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="border-t border-white/5 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-sm text-white/20">© 2025 VOLTRIDE GmbH. Alle Rechte vorbehalten.</p>
            <div className="flex items-center gap-6 text-sm text-white/20">
              <span>Schweizer Qualität</span>
              <span>•</span>
              <span>Made with ❤️ in Zürich</span>
              <span>•</span>
              <span>CHF</span>
            </div>
          </div>
        </div>
      </footer>

      {/* ====== SCROLL TO TOP ====== */}
      <AnimatePresence>
        {showScrollTop && (
          <motion.button
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="fixed bottom-6 right-6 z-50 w-12 h-12 rounded-full bg-emerald-500 text-black flex items-center justify-center shadow-lg shadow-emerald-500/20 hover:bg-emerald-400 transition-colors"
          >
            <ArrowUp className="w-5 h-5" />
          </motion.button>
        )}
      </AnimatePresence>

      {/* ====== WHATSAPP BUTTON ====== */}
      <motion.a
        href="https://wa.me/41441234567"
        target="_blank"
        rel="noopener noreferrer"
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 2 }}
        className="fixed bottom-6 left-6 z-50 w-14 h-14 rounded-full bg-[#25D366] text-white flex items-center justify-center shadow-lg shadow-[#25D366]/20 hover:scale-110 transition-transform"
      >
        <MessageCircle className="w-7 h-7" />
      </motion.a>
    </div>
  );
}
