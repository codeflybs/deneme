'use client';

import Link from 'next/link';
import { ShoppingBag, ArrowRight } from 'lucide-react';

export default function AccountShopPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Online Einkaufen</h1>
        <p className="text-sm text-white/40 mt-1">Zu unserem Produktsortiment wechseln und sofort shoppen.</p>
      </div>

      <div className="bg-white/[0.03] border border-white/[0.06] rounded-3xl p-6 max-w-3xl">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-white/80">Sie können Ihr Konto für Einkäufe verwenden, Produkte ansehen und Bestellungen direkt platzieren.</p>
          </div>
          <Link href="/shop" className="inline-flex items-center gap-2 rounded-2xl bg-emerald-500 px-5 py-3 text-sm font-semibold text-black hover:bg-emerald-400 transition-colors">
            Zum Shop <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      <div className="rounded-3xl bg-[#0f0f14] border border-white/[0.04] p-6">
        <div className="flex items-center gap-3 text-emerald-300 mb-4">
          <ShoppingBag className="w-5 h-5" />
          <span className="text-sm uppercase tracking-[0.28em]">Bereich durchsuchen</span>
        </div>
        <p className="text-sm text-white/50">Verwenden Sie unseren Shop, um Produkte zu entdecken, Angebote zu sehen und Ihre Einkaufsliste zu erweitern.</p>
      </div>
    </div>
  );
}
