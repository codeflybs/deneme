import React, { useEffect, useState } from "react";
import "./App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ArrowUp } from "lucide-react";

import { ModalProvider } from "./contexts/ModalContext";
import { AuthProvider } from "./contexts/AuthContext";
import { SiteSettingsProvider } from "./contexts/SiteSettingsContext";

import Header from "./components/Header";
import Hero from "./components/Hero";
import StatsBar from "./components/StatsBar";
import HowWeWork from "./components/HowWeWork";
import Projects from "./components/Projects";
import BlogPosts from "./components/BlogPosts";
import Services from "./components/Services";
import Features from "./components/Features";
import PromoVideo from "./components/PromoVideo";
import Testimonials from "./components/Testimonials";
import WhyUs from "./components/WhyUs";
import KontaktSection from "./components/KontaktSection";
import Footer from "./components/Footer";
import QuoteWizard from "./components/QuoteWizard";
import ContactModal from "./components/ContactModal";

import FaqPage from "./pages/FaqPage";
import AdminLogin from "./pages/admin/AdminLogin";
import AdminLayout from "./pages/admin/AdminLayout";
import Dashboard from "./pages/admin/Dashboard";
import Quotes from "./pages/admin/Quotes";
import Contacts from "./pages/admin/Contacts";
import ProjectsAdmin from "./pages/admin/ProjectsAdmin";
import BlogsAdmin from "./pages/admin/BlogsAdmin";
import TestimonialsAdmin from "./pages/admin/TestimonialsAdmin";
import ServicesAdmin from "./pages/admin/ServicesAdmin";
import SiteSettings from "./pages/admin/SiteSettings";
import FaqsAdmin from "./pages/admin/FaqsAdmin";
import EmailTemplates from "./pages/admin/EmailTemplates";
import InvoicesAdmin from "./pages/admin/InvoicesAdmin";
import InvoiceSettingsAdmin from "./pages/admin/InvoiceSettingsAdmin";
import CompaniesAdmin from "./pages/admin/CompaniesAdmin";
import ProductsAdmin from "./pages/admin/ProductsAdmin";

function PublicSite() {
  const [scrolled, setScrolled] = useState(false);
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 80);
      setShowTop(window.scrollY > 600);
    };
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div className="bg-[#f1f5fb]">
      <Header scrolled={scrolled} />
      <Hero />
      <StatsBar />
      <HowWeWork />
      <Projects />
      <BlogPosts />
      <Services />
      <Features />
      <PromoVideo />
      <Testimonials />
      <WhyUs />
      <KontaktSection />
      <Footer />

      <QuoteWizard />
      <ContactModal />

      {showTop && (
        <button
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          className="fixed left-4 bottom-6 z-40 w-11 h-11 bg-[#E63946] hover:bg-[#d22c39] text-white rounded-full flex items-center justify-center shadow-lg transition-colors"
          aria-label="Nach oben"
          data-testid="scroll-top"
        >
          <ArrowUp size={20} />
        </button>
      )}
    </div>
  );
}

function App() {
  return (
    <div className="App">
      <BrowserRouter>
        <SiteSettingsProvider>
          <AuthProvider>
            <ModalProvider>
              <Routes>
                <Route path="/" element={<PublicSite />} />
                <Route path="/faq" element={<FaqPage />} />

                <Route path="/admin/login" element={<AdminLogin />} />
                <Route path="/admin" element={<AdminLayout />}>
                  <Route index element={<Dashboard />} />
                  <Route path="site" element={<SiteSettings />} />
                  <Route path="quotes" element={<Quotes />} />
                  <Route path="contacts" element={<Contacts />} />
                  <Route path="projects" element={<ProjectsAdmin />} />
                  <Route path="blogs" element={<BlogsAdmin />} />
                  <Route path="testimonials" element={<TestimonialsAdmin />} />
                  <Route path="services" element={<ServicesAdmin />} />
                  <Route path="faqs" element={<FaqsAdmin />} />
                  <Route path="email-templates" element={<EmailTemplates />} />
                  <Route path="invoices" element={<InvoicesAdmin />} />
                  <Route path="invoice-settings" element={<InvoiceSettingsAdmin />} />
                  <Route path="companies" element={<CompaniesAdmin />} />
                  <Route path="products" element={<ProductsAdmin />} />
                </Route>
              </Routes>
            </ModalProvider>
          </AuthProvider>
        </SiteSettingsProvider>
      </BrowserRouter>
    </div>
  );
}

export default App;
