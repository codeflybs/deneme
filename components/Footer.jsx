'use client';

import Link from 'next/link';
import { Zap, Instagram, Youtube, MessageCircle } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t border-white/5 pt-16 pb-8 bg-[#0a0a0a]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-10 mb-16">
          <div className="col-span-2 lg:col-span-1">
            <Link href="/" className="flex items-center gap-2 mb-4">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-cyan-500 flex items-center justify-center">
                <Zap className="w-6 h-6 text-black" />
              </div>
              <span className="text-xl font-bold">VOLT<span className="text-emerald-400">RIDE</span></span>
            </Link>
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
            { title: 'Fahrzeuge', links: [{ label: 'E-Scooter', href: '/shop?category=e-scooter' }, { label: 'E-Motorräder', href: '/shop?category=e-motorraeder' }, { label: 'E-Mopeds', href: '/shop?category=e-mopeds' }, { label: 'Lieferfahrzeuge', href: '/shop?category=lieferfahrzeuge' }, { label: 'Zubehör', href: '/shop?category=zubehoer' }] },
            { title: 'Services', links: [{ label: 'Werkstatt', href: '#' }, { label: 'Finanzierung', href: '#' }, { label: 'Versicherung', href: '#' }, { label: 'Garantie', href: '#' }, { label: 'Probefahrt', href: '/#kontakt' }] },
            { title: 'Unternehmen', links: [{ label: 'Über uns', href: '/#ueber-uns' }, { label: 'Karriere', href: '#' }, { label: 'Blog', href: '#' }, { label: 'Partner', href: '#' }, { label: 'Kontakt', href: '/#kontakt' }] },
            { title: 'Rechtliches', links: [{ label: 'AGB', href: '#' }, { label: 'Datenschutz', href: '#' }, { label: 'Impressum', href: '#' }, { label: 'Cookie-Richtlinie', href: '#' }, { label: 'Widerrufsrecht', href: '#' }] },
          ].map((col, i) => (
            <div key={i}>
              <h4 className="text-sm font-semibold uppercase tracking-wider text-white/50 mb-4">{col.title}</h4>
              <ul className="space-y-2.5">
                {col.links.map((link, j) => (
                  <li key={j}>
                    <Link href={link.href} className="text-sm text-white/30 hover:text-emerald-400 transition-colors">{link.label}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="border-t border-white/5 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-sm text-white/20">© 2025 VOLTRIDE GmbH. Alle Rechte vorbehalten.</p>
          <div className="flex items-center gap-6 text-sm text-white/20">
            <span>Schweizer Qualität</span><span>•</span><span>Made with ❤️ in Zürich</span><span>•</span><span>CHF</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
