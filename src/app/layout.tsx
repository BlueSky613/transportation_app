import type { Metadata } from "next"
import { Orbitron, Exo_2 } from "next/font/google"
import "./globals.css"
import { AuthProvider } from "@/contexts/AuthContext"
import { Toaster } from "@/components/ui/toaster"

const orbitron = Orbitron({
  subsets: ["latin"],
  variable: "--font-orbitron",
  weight: ["400", "500", "600", "700", "800", "900"]
})

const exo2 = Exo_2({
  subsets: ["latin"],
  variable: "--font-exo2",
  weight: ["300", "400", "500", "600", "700"]
})

export const metadata: Metadata = {
  title: "MOBI - Transporte do Futuro",
  description: "Aplicativo de transporte premium com motoristas, segurança particular e táxi aéreo",
  keywords: "transporte, uber, taxi, segurança, taxi aéreo, premium",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="pt-BR" className="dark">
      <body className={`${orbitron.variable} ${exo2.variable} font-sans min-h-screen bg-background antialiased`}>
        <AuthProvider>
          <div className="fixed inset-0 bg-black -z-10">
            <div className="absolute inset-0 cyber-grid opacity-20" />
            <div className="absolute inset-0 bg-gradient-to-br from-black via-black to-primary/10" />
          </div>
          {children}
          <Toaster />
        </AuthProvider>
      </body>
    </html>
  )
}
