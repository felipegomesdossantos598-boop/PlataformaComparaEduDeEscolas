import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'ComparaEdu',
  description: 'Plataforma de comparação de escolas',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="pt-BR">
      <body className="antialiased">{children}</body>
    </html>
  )
}
