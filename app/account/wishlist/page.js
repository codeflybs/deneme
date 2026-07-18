'use client';

import Link from 'next/link';
import { Heart, ArrowRight } from 'lucide-react';

export default function AccountWishlistPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Wunschliste</h1>
        <p className="text-sm text-white/40 mt-1">Behalten Sie Ihre Lieblingsprodukte im Blick und speichern Sie sie für später.</p>
      </div>

      <div className="bg-white/[0.03] border border-white/[0.06] rounded-3xl p-6 max-w-3xl">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-white/80">Ihre Wunschliste wird zwischen Ihrem Konto synchronisiert. Fügen Sie Produkte aus dem Shop hinzu und behalten Sie Angebote im Auge.</p>
          </div>
          <Link href="/wishlist" className="inline-flex items-center gap-2 rounded-2xl bg-emerald-500 px-5 py-3 text-sm font-semibold text-black hover:bg-emerald-400 transition-colors">
            Zur Wunschliste <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      <div className="rounded-3xl bg-[#0f0f14] border border-white/[0.04] p-6">
        <div className="flex items-center gap-3 text-emerald-300 mb-4">
          <Heart className="w-5 h-5" />
          <span className="text-sm uppercase tracking-[0.28em]">Gespeicherte Favoriten</span>
        </div>
        <p className="text-sm text-white/50">Ihre Favoriten sind an einem Ort. Nutzen Sie die Wunschliste als Ausgangspunkt für zukünftige Bestellungen.</p>
      </div>
    </div>
  );
}
