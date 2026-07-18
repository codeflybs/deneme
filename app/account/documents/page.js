'use client';

import { useEffect, useState } from 'react';
import { useAuthStore } from '@/lib/stores/auth';
import { FileText, Download, Archive } from 'lucide-react';

export default function AccountDocumentsPage() {
  const { token } = useAuthStore();
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token) return;
    fetch('/api/documents', { headers: { Authorization: `Bearer ${token}` } })
      .then((res) => res.ok ? res.json() : [])
      .then(setDocuments)
      .catch(() => setDocuments([]))
      .finally(() => setLoading(false));
  }, [token]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Dokumente</h1>
        <p className="text-sm text-white/40 mt-1">Zugriff auf Rechnungen, Garantiescheine und wichtige Unterlagen.</p>
      </div>

      <div className="bg-white/[0.03] border border-white/[0.06] rounded-3xl p-6">
        <h2 className="text-lg font-semibold mb-4">Ihre Dokumente</h2>
        {loading ? (
          <p className="text-white/40">Laden...</p>
        ) : documents.length === 0 ? (
          <div className="text-white/40">Keine Dokumente verfügbar.</div>
        ) : (
          <div className="grid gap-4">
            {documents.map((doc) => (
              <div key={doc.id} className="flex flex-col gap-3 rounded-3xl bg-[#0f0f14] border border-white/[0.04] p-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="font-semibold">{doc.title}</p>
                  <p className="text-xs text-white/50">{doc.type} • {doc.orderNumber || 'Nicht zugeordnet'}</p>
                </div>
                <div className="flex items-center gap-3">
                  <a href={doc.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-2xl bg-emerald-500/10 px-4 py-2 text-sm text-emerald-300 hover:bg-emerald-500/15 transition-colors">
                    <Download className="w-4 h-4" /> Herunterladen
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
