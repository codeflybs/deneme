import React from "react";
import {
  Facebook, Twitter, Instagram, Youtube, Linkedin,
  Phone, MessageCircle, Mail, MapPin,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useModals } from "../contexts/ModalContext";
import { useSiteSettings } from "../contexts/SiteSettingsContext";
import Logo from "./Logo";

const SOCIAL_ICONS = {
  facebook: Facebook,
  twitter: Twitter,
  instagram: Instagram,
  youtube: Youtube,
  linkedin: Linkedin,
};

export default function Footer() {
  const { openQuote, openContact } = useModals();
  const { settings } = useSiteSettings();

  const footerLinks = settings.footerLinks && settings.footerLinks.length
    ? settings.footerLinks
    : [
        "Unternehmens-Webdesign", "AMP-Webdesign", "Persönliche Website", "Produktwebsite",
        "E-Commerce-Website", "Reise & Organisation", "Stiftung & Verein", "Web-Software",
        "Web-Beratung", "Social-Media-Beratung", "Logo-Design", "Corporate Identity",
      ];

  const social = settings.footerSocial || {};

  return (
    <footer className="bg-[#0a0a0a] text-white pt-16 pb-8" data-testid="site-footer">
      <div className="max-w-[1400px] mx-auto px-6">
        <div className="flex justify-center mb-8">
          <Logo size="lg" />
        </div>

        {settings.footerAbout && (
          <div className="max-w-3xl mx-auto text-center text-[14px] text-white/75 leading-relaxed">
            <p>{settings.footerAbout}</p>
            {settings.badgeText2 && (
              <p className="mt-3 text-[#FFC107] font-semibold">
                12 Monate kostenloser Support für alle unsere Kunden inklusive!
              </p>
            )}
          </div>
        )}

        {/* Contact info bar */}
        <div className="mt-10 grid md:grid-cols-3 gap-4 max-w-4xl mx-auto">
          {settings.footerAddress && (
            <div className="flex items-center gap-3 bg-white/5 rounded-xl p-4">
              <div className="w-10 h-10 rounded-lg bg-[#E63946] flex items-center justify-center shrink-0"><MapPin size={16} /></div>
              <p className="text-sm">{settings.footerAddress}</p>
            </div>
          )}
          {settings.footerPhone && (
            <a href={`tel:${settings.footerPhone.replace(/\s/g, "")}`} className="flex items-center gap-3 bg-white/5 hover:bg-white/10 rounded-xl p-4 transition" data-testid="footer-phone">
              <div className="w-10 h-10 rounded-lg bg-[#1E88E5] flex items-center justify-center shrink-0"><Phone size={16} /></div>
              <p className="text-sm">{settings.footerPhone}</p>
            </a>
          )}
          {settings.footerEmail && (
            <a href={`mailto:${settings.footerEmail}`} className="flex items-center gap-3 bg-white/5 hover:bg-white/10 rounded-xl p-4 transition" data-testid="footer-email">
              <div className="w-10 h-10 rounded-lg bg-[#22C55E] flex items-center justify-center shrink-0"><Mail size={16} /></div>
              <p className="text-sm break-all">{settings.footerEmail}</p>
            </a>
          )}
        </div>

        {/* Service Links */}
        <div className="mt-12 grid grid-cols-2 md:grid-cols-4 gap-4 text-[13px]">
          {footerLinks.map((link) => (
            <button
              key={link}
              onClick={() => openQuote()}
              className="text-left text-white/75 hover:text-[#FFC107] transition-colors flex items-center gap-2"
            >
              <span className="text-[#E63946]">#</span>
              {link}
            </button>
          ))}
        </div>

        {/* Quick Links */}
        <div className="mt-10 flex flex-wrap justify-center gap-6 text-sm text-white/60">
          <Link to="/faq" className="hover:text-[#FFC107] transition" data-testid="footer-faq-link">FAQ</Link>
          <a href="#kontakt" className="hover:text-[#FFC107] transition">Kontakt</a>
          <a href="#datenschutz" className="hover:text-[#FFC107] transition">Datenschutz</a>
          <a href="#agb" className="hover:text-[#FFC107] transition">AGB</a>
          <a href="#impressum" className="hover:text-[#FFC107] transition">Impressum</a>
        </div>

        <div className="mt-10 pt-8 border-t border-white/10 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex gap-3">
            {Object.entries(social).filter(([_, url]) => !!url).map(([name, url]) => {
              const Icon = SOCIAL_ICONS[name];
              if (!Icon) return null;
              return (
                <a key={name} href={url} aria-label={name} target="_blank" rel="noreferrer" className="w-10 h-10 rounded-full bg-white/10 hover:bg-[#1E88E5] flex items-center justify-center transition-colors">
                  <Icon size={16} />
                </a>
              );
            })}
          </div>

          <div className="text-center text-xs text-white/60">
            {settings.footerCopyright || "© 2026 redwork.ch – Alle Rechte vorbehalten"}
          </div>

          <div className="flex gap-3">
            <button onClick={openContact} className="w-10 h-10 rounded-full bg-white/10 hover:bg-[#E63946] flex items-center justify-center transition-colors" aria-label="Telefon"><Phone size={16} /></button>
            <a href={`https://wa.me/${(settings.footerPhone || "+41440000000").replace(/[^\d]/g, "")}`} target="_blank" rel="noreferrer" className="w-10 h-10 rounded-full bg-white/10 hover:bg-[#22C55E] flex items-center justify-center transition-colors" aria-label="WhatsApp"><MessageCircle size={16} /></a>
            <button onClick={openContact} className="w-10 h-10 rounded-full bg-white/10 hover:bg-[#E63946] flex items-center justify-center transition-colors" aria-label="E-Mail"><Mail size={16} /></button>
          </div>
        </div>
      </div>
    </footer>
  );
}
