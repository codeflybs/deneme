'use client';

export default function AccountPrivacyPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Datenschutz</h1>
        <p className="text-sm text-white/40 mt-1">Verwalten Sie Ihre Datenschutzeinstellungen und Einsicht in gespeicherte Daten.</p>
      </div>

      <div className="bg-white/[0.03] border border-white/[0.06] rounded-3xl p-6 max-w-3xl space-y-6">
        <section className="rounded-3xl bg-[#0f0f14] border border-white/[0.04] p-6">
          <h2 className="text-lg font-semibold">Datenweitergabe</h2>
          <p className="mt-3 text-sm text-white/50">Wir geben Ihre persönlichen Daten nicht ohne Ihre Zustimmung an Dritte weiter. Nutzen Sie diese Einstellungen, um Marketingkommunikation und Profilfreigaben zu steuern.</p>
        </section>

        <section className="rounded-3xl bg-[#0f0f14] border border-white/[0.04] p-6">
          <h2 className="text-lg font-semibold">Marketing-Einstellungen</h2>
          <div className="mt-3 grid gap-4">
            {[
              { title: 'E-Mail-Benachrichtigungen', description: 'Erhalten Sie Neuigkeiten, Aktionen und Systemupdates per E-Mail.' },
              { title: 'Systembenachrichtigungen', description: 'Erhalten Sie App-Benachrichtigungen für Bestellstatus und Support-Antworten.' },
            ].map((item) => (
              <div key={item.title} className="rounded-3xl border border-white/[0.04] bg-[#0c0c10] p-4">
                <h3 className="font-semibold">{item.title}</h3>
                <p className="text-sm text-white/50 mt-1">{item.description}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-3xl bg-[#0f0f14] border border-white/[0.04] p-6">
          <h2 className="text-lg font-semibold">Recht auf Auskunft</h2>
          <p className="mt-3 text-sm text-white/50">Wenn Sie Fragen zu Ihren gespeicherten Daten haben oder eine Datenkopie anfordern möchten, kontaktieren Sie unseren Support über den Bereich Support.</p>
        </section>
      </div>
    </div>
  );
}
