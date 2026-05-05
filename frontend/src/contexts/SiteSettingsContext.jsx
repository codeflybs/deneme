import React, { createContext, useContext, useEffect, useState } from "react";
import { API } from "../api";

const DEFAULT = {
  heroSubtitle: "",
  heroTagline: "",
  heroSlides: [],
  badgeEnabled: true,
  badgeNumber: "12",
  badgeUnit: "MONATE",
  badgeText1: "kostenloser",
  badgeText2: "Support",
  badgeFooter1: "für unsere Kunden",
  badgeFooter2: "inklusive!",
  btnContactSmall: "Fragen Sie uns ?",
  btnContactLarge: "Schreiben Sie uns",
  btnQuoteSmall: "Haben Sie ein Projekt ?",
  btnQuoteLarge: "Angebot einholen",
  partners: [],
  ratingStars: "★★★★★",
  ratingText: "",
  stats: [],
  navItems: [],
  howWeWorkTitle: "Wie wir arbeiten",
  howWeWorkSubtitle: "",
  workSteps: [],
  featuresTitle: "Unsere Stärken",
  featuresSubtitle: "",
  features: [],
  whyUsTitle: "Warum redwork.ch?",
  whyUsSubtitle: "",
  reasons: [],
  promoVideoUrl: "",
  promoVideoTitle: "",
  promoVideoSubtitle: "",
  footerAbout: "",
  footerAddress: "",
  footerPhone: "",
  footerEmail: "",
  footerLinks: [],
  footerCopyright: "",
  footerSocial: {},
};

const Ctx = createContext({ settings: DEFAULT, loading: true, reload: () => {} });

export function SiteSettingsProvider({ children }) {
  const [settings, setSettings] = useState(DEFAULT);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    fetch(`${API}/site-settings`)
      .then((r) => r.json())
      .then((d) => setSettings({ ...DEFAULT, ...d }))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  return <Ctx.Provider value={{ settings, loading, reload: load }}>{children}</Ctx.Provider>;
}

export const useSiteSettings = () => useContext(Ctx);
