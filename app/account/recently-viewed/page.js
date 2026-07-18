'use client';

import Link from 'next/link';
import { Eye, ArrowRight } from 'lucide-react';

export default function AccountRecentlyViewedPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Zuletzt angesehen</h1>
        <p className="text-sm text-white/40 mt-1">Eine Übersicht Ihrer zuletzt besuchten Produkte und Seiten.</p>
      </div>

      <div className="bg-white/[0.03] border border-white/[0.06] rounded-3xl p-6 max-w-3xl">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-white/80">Hier sehen Sie eine Vorschau Ihrer zuletzt besuchten Produkte. Speichern Sie interessante Artikel für einen späteren Besuch.</p>
          </div>
          <Link href="/shop" className="inline-flex items-center gap-2 rounded-2xl bg-emerald-500 px-5 py-3 text-sm font-semibold text-black hover:bg-emerald-400 transition-colors">
            Zum Shop <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      <div className="rounded-3xl bg-[#0f0f14] border border-white/[0.04] p-6">
        <div className="flex items-center gap-3 text-emerald-300 mb-4">
          <Eye className="w-5 h-5" />
          <span className="text-sm uppercase tracking-[0.28em]">Verlauf</span>
        </div>
        <p className="text-sm text-white/50">Der Verlauf bietet einen schnellen Zugriff auf Produkte, die Sie kürzlich betrachtet haben. Noch keine Einträge? Starten Sie Ihren Einkauf.</p>
      </div>
    </div>
  );
}
