import React from 'react'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface AuthLayoutProps {
  children: React.ReactNode
  title: string
  subtitle?: string
}

export function AuthLayout({ children, title, subtitle }: AuthLayoutProps) {
  return (
    <div className="min-h-screen flex">
      {/* Left Side - Form */}
      <div className="flex-1 flex items-center justify-center px-4 py-8">
        <div className="w-full max-w-md space-y-8">
          <div>
            <Link href="/">
              <Button variant="ghost" size="sm" className="mb-8">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Voltar
              </Button>
            </Link>

            <h2 className="text-3xl font-bold font-orbitron">
              <span className="gold-text">MOBI</span>
            </h2>
            <h3 className="mt-4 text-2xl font-semibold">{title}</h3>
            {subtitle && (
              <p className="mt-2 text-muted-foreground">{subtitle}</p>
            )}
          </div>

          {children}
        </div>
      </div>

      {/* Right Side - Decorative */}
      <div className="hidden lg:block lg:w-1/2 relative overflow-hidden bg-card">
        <div className="absolute inset-0 cyber-grid opacity-20" />
        <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-transparent to-secondary/20" />

        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center space-y-6 p-8">
            <div className="text-6xl font-bold gold-text font-orbitron animate-pulse">
              MOBI
            </div>
            <p className="text-xl text-muted-foreground max-w-md">
              O futuro do transporte está aqui. Junte-se a nós e faça parte desta revolução.
            </p>
          </div>
        </div>

        {/* Animated elements */}
        <div className="absolute top-10 right-10 w-32 h-32 bg-primary/30 rounded-full filter blur-3xl animate-glow-pulse" />
        <div className="absolute bottom-10 left-10 w-48 h-48 bg-secondary/30 rounded-full filter blur-3xl animate-glow-pulse animation-delay-2000" />
      </div>
    </div>
  )
}
