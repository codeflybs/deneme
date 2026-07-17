import './globals.css'

export const metadata = {
  title: 'VOLTRIDE | Premium Elektromobilität Schweiz',
  description: 'Entdecken Sie die Zukunft der Mobilität. Premium E-Scooter, E-Motorräder und Elektrofahrzeuge für die Schweiz. Schweizer Qualität, futuristisches Design.',
  keywords: 'E-Scooter, E-Motorrad, Elektromobilität, Schweiz, Premium, Elektrofahrzeug',
  openGraph: {
    title: 'VOLTRIDE | Premium Elektromobilität Schweiz',
    description: 'Entdecken Sie die Zukunft der Mobilität mit VOLTRIDE.',
    type: 'website',
    locale: 'de_CH',
  },
}

export default function RootLayout({ children }) {
  return (
    <html lang="de" className="dark">
      <body className="bg-[#0a0a0a] text-white antialiased">
        {children}
      </body>
    </html>
  )
}
