'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence, useScroll, useTransform, useInView } from 'framer-motion';
import {
  ChevronRight, ChevronLeft, ArrowRight, Star, Shield, MapPin, Phone, Mail, Send,
  Play, Sparkles, Clock, Users, Heart, ShoppingCart,
} from 'lucide-react';
import Link from 'next/link';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import CartDrawer from '@/components/CartDrawer';
import ProductCard from '@/components/ProductCard';
import { useCartStore } from '@/lib/stores/cart';
import { useWishlistStore } from '@/lib/stores/wishlist';

const fadeUp = {
  hidden: { opacity: 0, y: 40 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease: [0.25, 0.46, 0.45, 0.94] } }
};

const fadeIn = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.6 } }
};

function Section({ children, className = '', id = '' }) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-50px' });

  return (
    <motion.section
      ref={ref}
      id={id}
      initial="hidden"
      animate={isInView ? 'visible' : 'hidden'}
      variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.12, delayChildren: 0.1 } } }}
      className={className}
    >
      {children}
    </motion.section>
  );
}

function AnimatedCounter({ target, suffix = '', prefix = '' }) {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true });

  useEffect(() => {
    if (!isInView) return;
    let current = 0;
    const end = parseInt(target, 10) || 0;
    const duration = 1600;
    const step = Math.max(1, end / (duration / 16));
    const timer = setInterval(() => {
      current += step;
      if (current >= end) {
        setCount(end);
        clearInterval(timer);
      } else {
        setCount(Math.floor(current));
      }
    }, 16);
    return () => clearInterval(timer);
  }, [isInView, target]);

  return <span ref={ref}>{prefix}{count.toLocaleString('de-CH')}{suffix}</span>;
}

export default function HomePage() {
  const [slides, setSlides] = useState([]);
  const [sections, setSections] = useState([]);
  const [services, setServices] = useState([]);
  const [branches, setBranches] = useState([]);
  const [faqs, setFaqs] = useState([]);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [contactSettings, setContactSettings] = useState({});
  const [currentSlide, setCurrentSlide] = useState(0);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterStatus, setNewsletterStatus] = useState('');
  const [contactForm, setContactForm] = useState({ name: '', email: '', phone: '', subject: '', message: '' });
  const [contactStatus, setContactStatus] = useState('');
  const [scrolled, setScrolled] = useState(false);

  const { scrollYProgress } = useScroll();
  const headerBg = useTransform(scrollYProgress, [0, 0.05], ['rgba(10,10,10,0)', 'rgba(10,10,10,0.95)']);

  useEffect(() => {
    const fetchPageData = async () => {
      try {
        const [slidesRes, sectionsRes, servicesRes, branchesRes, faqsRes, productsRes, categoriesRes, contactRes] = await Promise.all([
          fetch('/api/hero-slides'),
          fetch('/api/homepage-sections'),
          fetch('/api/services'),
          fetch('/api/branches'),
          fetch('/api/faqs?limit=6'),
          fetch('/api/products?limit=6'),
          fetch('/api/categories'),
          fetch('/api/contact-settings'),
        ]);

        if (slidesRes.ok) setSlides(await slidesRes.json());
        if (sectionsRes.ok) setSections(await sectionsRes.json());
        if (servicesRes.ok) setServices(await servicesRes.json());
        if (branchesRes.ok) setBranches(await branchesRes.json());
        if (faqsRes.ok) setFaqs(await faqsRes.json());
        if (productsRes.ok) setProducts(await productsRes.json());
        if (categoriesRes.ok) setCategories(await categoriesRes.json());
        if (contactRes.ok) setContactSettings(await contactRes.json());
      } catch (error) {
        console.error('Homepage load error', error);
      }
    };
    fetchPageData();
  }, []);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (slides.length === 0) return;
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 6500);
    return () => clearInterval(timer);
  }, [slides.length]);

  const nextSlide = useCallback(() => setCurrentSlide((prev) => (prev + 1) % slides.length), [slides.length]);
  const prevSlide = useCallback(() => setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length), [slides.length]);

  const handleNewsletter = async (event) => {
    event.preventDefault();
    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: newsletterEmail }),
      });
      const data = await res.json();
      setNewsletterStatus(data.message || 'Erfolgreich angemeldet');
      setNewsletterEmail('');
      setTimeout(() => setNewsletterStatus(''), 3000);
    } catch (error) {
      setNewsletterStatus('Fehler beim Abonnieren');
    }
  };

  const handleContact = async (event) => {
    event.preventDefault();
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(contactForm),
      });
      const data = await res.json();
      if (res.ok) {
        setContactStatus('Nachricht gesendet');
        setContactForm({ name: '', email: '', phone: '', subject: '', message: '' });
      } else {
        setContactStatus(data.error || 'Fehler beim Senden');
      }
      setTimeout(() => setContactStatus(''), 4000);
    } catch (error) {
      setContactStatus('Fehler beim Senden');
    }
  };

  const sectionByType = (section) => {
    switch (section.type) {
      case 'hero': {
        const heroSlides = section.content?.slides?.length ? section.content.slides : slides;
        return (
          <Section key={section.id} id="hero" className="relative min-h-[760px] overflow-hidden">
            <AnimatePresence mode="wait">
              {heroSlides.length > 0 && (
                <motion.div key={`hero-${currentSlide}`} initial={{ opacity: 0, scale: 1.05 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.98 }} transition={{ duration: 1 }} className="absolute inset-0">
                  <img src={`${heroSlides[currentSlide].image}?w=1920&h=1080&fit=crop&auto=format&q=80`} alt={heroSlides[currentSlide].title} className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-r from-[#0a0a0a]/90 via-[#0a0a0a]/20 to-transparent" />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a]/80 via-transparent to-[#0a0a0a]/20" />
                </motion.div>
              )}
            </AnimatePresence>
            <div className="relative z-10 flex min-h-[760px] flex-col justify-center px-6 py-16 lg:px-16">
              <div className="max-w-3xl space-y-6">
                <p className="text-sm uppercase tracking-[0.35em] text-emerald-400">{section.subtitle || 'Enterprise CMS'}</p>
                <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-white">{section.title || 'Dynamisches Homepage-Erlebnis'}</h1>
                <p className="max-w-2xl text-base text-white/70">{section.content?.description || 'Verwalten Sie Ihre Homepage-Module zentral, ohne einmalig harte Codierung.'}</p>
                <div className="flex flex-wrap gap-3 pt-4">
                  <Link href="#produkte" className="inline-flex items-center gap-2 rounded-full bg-emerald-500 px-5 py-3 text-sm font-semibold text-black hover:bg-emerald-400 transition-colors">Zu Produkten <ArrowRight className="w-4 h-4" /></Link>
                  <Link href="#kontakt" className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-5 py-3 text-sm text-white/90 hover:border-emerald-500/50 hover:text-white transition-colors">Kontakt aufnehmen</Link>
                </div>
                <div className="mt-8 grid gap-3 sm:grid-cols-3">
                  {section.content?.stats?.map((item, index) => (
                    <div key={index} className="rounded-3xl border border-white/[0.06] bg-white/[0.04] p-4">
                      <p className="text-2xl font-semibold text-white">{item.value}</p>
                      <p className="text-xs uppercase tracking-[0.24em] text-white/40 mt-2">{item.label}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <div className="absolute bottom-8 left-1/2 z-20 flex -translate-x-1/2 items-center gap-3">
              <button onClick={prevSlide} className="h-11 w-11 rounded-full bg-black/40 text-white/80 hover:bg-black/60 transition-colors"><ChevronLeft className="w-4 h-4" /></button>
              <button onClick={nextSlide} className="h-11 w-11 rounded-full bg-black/40 text-white/80 hover:bg-black/60 transition-colors"><ChevronRight className="w-4 h-4" /></button>
            </div>
          </Section>
        );
      }
      case 'services':
        return (
          <Section key={section.id} id="services" className="py-20 px-6 lg:px-16">
            <div className="mx-auto max-w-6xl">
              <div className="max-w-2xl space-y-4">
                <p className="text-sm uppercase tracking-[0.35em] text-emerald-400">{section.subtitle || 'Services'}</p>
                <h2 className="text-3xl font-bold">{section.title || 'Unsere Leistungspakete'}</h2>
                <p className="text-white/70">{section.content?.description || 'Modular strukturierte Leistungen, die sich nahtlos an Ihr Unternehmen anpassen.'}</p>
              </div>
              <div className="mt-12 grid gap-6 lg:grid-cols-3">
                {services.slice(0, 6).map((service) => (
                  <div key={service.id} className="rounded-3xl border border-white/[0.06] bg-white/[0.03] p-6 hover:border-emerald-400/20 transition-colors">
                    <div className="inline-flex items-center justify-center h-12 w-12 rounded-2xl bg-emerald-500/10 text-emerald-300 mb-5"><Star className="w-5 h-5" /></div>
                    <h3 className="text-xl font-semibold">{service.title}</h3>
                    <p className="mt-3 text-sm text-white/60 line-clamp-3">{service.description}</p>
                    <div className="mt-5 flex flex-wrap gap-2 text-[11px] text-white/40">
                      {service.badge && <span className="rounded-full bg-white/5 px-3 py-1">{service.badge}</span>}
                      <span className="rounded-full bg-white/5 px-3 py-1">{service.status}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </Section>
        );
      case 'branches':
        return (
          <Section key={section.id} id="branches" className="py-20 px-6 lg:px-16 bg-white/[0.02]">
            <div className="mx-auto max-w-6xl">
              <div className="max-w-2xl space-y-4">
                <p className="text-sm uppercase tracking-[0.35em] text-emerald-400">{section.subtitle || 'Standorte'}</p>
                <h2 className="text-3xl font-bold">{section.title || 'Unsere Filialen'}</h2>
                <p className="text-white/70">{section.content?.description || 'Erfahren Sie, wo wir lokal für Sie verfügbar sind.'}</p>
              </div>
              <div className="mt-12 grid gap-6 lg:grid-cols-3">
                {branches.slice(0, 6).map((branch) => (
                  <div key={branch.id} className="rounded-3xl border border-white/[0.06] bg-[#0b0b0d] p-6">
                    <p className="text-sm text-emerald-400 uppercase tracking-[0.24em]">{branch.city}</p>
                    <h3 className="mt-3 text-xl font-semibold">{branch.name}</h3>
                    <p className="mt-3 text-sm text-white/60">{branch.street}, {branch.zip} {branch.city}</p>
                    <div className="mt-4 space-y-2 text-sm text-white/50">
                      <p>{branch.phone && `T: ${branch.phone}`}</p>
                      <p>{branch.email}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </Section>
        );
      case 'faqs':
        return (
          <Section key={section.id} id="faq" className="py-20 px-6 lg:px-16">
            <div className="mx-auto max-w-6xl">
              <div className="max-w-2xl space-y-4">
                <p className="text-sm uppercase tracking-[0.35em] text-emerald-400">{section.subtitle || 'FAQ'}</p>
                <h2 className="text-3xl font-bold">{section.title || 'Häufig gestellte Fragen'}</h2>
                <p className="text-white/70">{section.content?.description || 'Antworten auf die wichtigsten Fragen zu Produkten, Service und Unternehmen.'}</p>
              </div>
              <div className="mt-12 space-y-4">
                {faqs.slice(0, 6).map((faq) => (
                  <details key={faq.id} className="group rounded-3xl border border-white/[0.06] bg-white/[0.03] p-5 [&_summary::-webkit-details-marker]:hidden">
                    <summary className="flex items-center justify-between cursor-pointer gap-3 text-lg font-semibold text-white/90">
                      {faq.question}
                      <span className="text-white/50 transition-transform duration-200 group-open:rotate-180">▾</span>
                    </summary>
                    <p className="mt-3 text-sm leading-7 text-white/60">{faq.answer}</p>
                  </details>
                ))}
              </div>
            </div>
          </Section>
        );
      case 'products':
        return (
          <Section key={section.id} id="produkte" className="py-20 px-6 lg:px-16 bg-white/[0.02]">
            <div className="mx-auto max-w-6xl">
              <div className="max-w-2xl space-y-4">
                <p className="text-sm uppercase tracking-[0.35em] text-emerald-400">{section.subtitle || 'Produkte'}</p>
                <h2 className="text-3xl font-bold">{section.title || 'Beliebte Produkte'}</h2>
                <p className="text-white/70">{section.content?.description || 'Unsere beliebtesten Modelle – zentral verwaltet über den CMS Builder.'}</p>
              </div>
              <div className="mt-12 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            </div>
          </Section>
        );
      default:
        return (
          <Section key={section.id} className="py-20 px-6 lg:px-16">
            <div className="mx-auto max-w-6xl rounded-3xl border border-white/[0.06] bg-white/[0.03] p-10">
              <div className="max-w-3xl space-y-4">
                <p className="text-sm uppercase tracking-[0.35em] text-emerald-400">{section.subtitle || section.type}</p>
                <h2 className="text-3xl font-bold">{section.title}</h2>
                <p className="text-white/70">{section.content?.description || 'Dynamische Inhaltsblöcke lassen sich hier zentral verwalten.'}</p>
              </div>
            </div>
          </Section>
        );
    }
  };

  const contactDetails = contactSettings || {};

  return (
    <div className="relative min-h-screen bg-[#0a0a0a] text-white overflow-x-hidden">
      <motion.div className="fixed top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-emerald-500 via-cyan-500 to-emerald-500 z-[100] origin-left" style={{ scaleX: scrollYProgress }} />
      <motion.div style={{ backgroundColor: headerBg }} className={`fixed inset-x-0 top-0 z-30 border-b border-white/[0.06] transition-colors ${scrolled ? 'backdrop-blur-xl' : ''}`}>
        <div className="pointer-events-none h-16" />
      </motion.div>
      <Header />
      <CartDrawer />

      {sections.length === 0 ? (
        <div className="min-h-[680px] flex items-center justify-center text-white/40">Lade Homepage-Inhalte...</div>
      ) : (
        sections.map((section) => sectionByType(section))
      )}

      <Section id="kontakt" className="py-20 px-6 lg:px-16 bg-[#070707]">
        <div className="mx-auto max-w-6xl grid gap-10 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="space-y-6">
            <div className="space-y-3">
              <p className="text-sm uppercase tracking-[0.35em] text-emerald-400">Kontakt</p>
              <h2 className="text-3xl font-bold">Sprechen Sie mit unserem Team</h2>
              <p className="text-white/70">Egal ob Anfrage, Testfahrt oder Produktberatung — wir sind für Sie da.</p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-3xl border border-white/[0.06] bg-white/[0.03] p-6">
                <p className="text-sm text-emerald-400 uppercase tracking-[0.24em]">Standort</p>
                <p className="mt-4 text-sm text-white/60">{contactDetails.companyName || 'VOLTRIDE'}<br />{contactDetails.street || 'Beispielstrasse 1'}<br />{contactDetails.zip || '8000'} {contactDetails.city || 'Zürich'}</p>
              </div>
              <div className="rounded-3xl border border-white/[0.06] bg-white/[0.03] p-6">
                <p className="text-sm text-emerald-400 uppercase tracking-[0.24em]">Kontakt</p>
                <p className="mt-4 text-sm text-white/60">{contactDetails.phone || '+41 44 000 00 00'}<br />{contactDetails.supportEmail || 'support@voltride.ch'}</p>
              </div>
            </div>
          </div>
          <div className="rounded-3xl border border-white/[0.06] bg-white/[0.03] p-8">
            <form onSubmit={handleContact} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                {['name', 'email', 'phone'].map((field) => (
                  <label key={field} className="block text-sm text-white/70">
                    {field === 'name' ? 'Name' : field === 'email' ? 'E-Mail' : 'Telefon'}
                    <input
                      value={contactForm[field]}
                      onChange={(e) => setContactForm({ ...contactForm, [field]: e.target.value })}
                      className="mt-2 w-full rounded-2xl bg-[#0b0b0f] border border-white/[0.06] px-4 py-3 text-sm text-white outline-none"
                      required={field !== 'phone'}
                    />
                  </label>
                ))}
              </div>
              <label className="block text-sm text-white/70">
                Betreff
                <input value={contactForm.subject} onChange={(e) => setContactForm({ ...contactForm, subject: e.target.value })} className="mt-2 w-full rounded-2xl bg-[#0b0b0f] border border-white/[0.06] px-4 py-3 text-sm text-white outline-none" />
              </label>
              <label className="block text-sm text-white/70">
                Nachricht
                <textarea value={contactForm.message} onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })} rows={5} className="mt-2 w-full rounded-3xl bg-[#0b0b0f] border border-white/[0.06] px-4 py-3 text-sm text-white outline-none" required />
              </label>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <button type="submit" className="inline-flex items-center justify-center gap-2 rounded-full bg-emerald-500 px-5 py-3 text-sm font-semibold text-black hover:bg-emerald-400 transition-colors">Nachricht senden</button>
                <span className="text-sm text-white/50">{contactStatus}</span>
              </div>
            </form>
          </div>
        </div>
      </Section>

      <Footer />
    </div>
  );
}
