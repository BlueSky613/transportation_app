"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import Link from "next/link"
import { Car, Shield, Plane, ArrowRight, Star, Users, Globe } from "lucide-react"

export default function Home() {
  const services = [
    {
      icon: Car,
      title: "Transporte Premium",
      description: "Motoristas profissionais disponíveis 24/7",
      price: "R$ 300/mês",
      color: "text-primary",
      href: "/driver/signup"
    },
    {
      icon: Shield,
      title: "Segurança Particular",
      description: "Proteção pessoal com profissionais qualificados",
      price: "R$ 350/mês",
      color: "text-secondary",
      href: "/security-signup"
    },
    {
      icon: Plane,
      title: "Táxi Aéreo",
      description: "Viaje pelos céus com conforto e rapidez",
      price: "R$ 3.500/mês",
      color: "text-accent",
      href: "/air-taxi-signup"
    }
  ]

  const stats = [
    { value: "50K+", label: "Usuários Ativos" },
    { value: "10K+", label: "Motoristas" },
    { value: "4.9", label: "Avaliação" },
    { value: "24/7", label: "Disponível" }
  ]

  return (
    <div className="min-h-screen relative">
      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center px-4">
        <div className="max-w-7xl mx-auto text-center animate-fade-in">
          <Badge className="mb-4 bg-primary/20 text-primary border-primary/30">
            NOVA ERA DO TRANSPORTE
          </Badge>

          <h1 className="text-5xl md:text-7xl font-bold mb-6 font-orbitron">
            <span className="gold-text">MOBI</span>
          </h1>

          <p className="text-xl md:text-2xl text-muted-foreground mb-8 max-w-3xl mx-auto font-exo2">
            O futuro do transporte urbano chegou. Conectamos você ao seu destino com
            tecnologia de ponta, segurança e conforto incomparáveis.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-16">
            <Link href="/passenger/signup">
              <Button size="xl" variant="gold" className="min-w-[200px]">
                Sou Passageiro
                <ArrowRight className="ml-2" />
              </Button>
            </Link>
            <Link href="/driver/signup">
              <Button size="xl" variant="outline" className="min-w-[200px]">
                Sou Motorista
                <Car className="ml-2" />
              </Button>
            </Link>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-4xl mx-auto">
            {stats.map((stat, index) => (
              <div key={index} className="text-center">
                <div className="text-3xl md:text-4xl font-bold gold-text font-orbitron">
                  {stat.value}
                </div>
                <div className="text-sm text-muted-foreground mt-1">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Animated Background Elements */}
        <div className="absolute top-20 left-10 w-72 h-72 bg-primary/20 rounded-full filter blur-3xl animate-glow-pulse" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-secondary/20 rounded-full filter blur-3xl animate-glow-pulse animation-delay-2000" />
      </section>

      {/* Services Section */}
      <section className="py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold mb-4 font-orbitron">
              Nossos <span className="gold-text">Serviços</span>
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Escolha o plano ideal para suas necessidades de transporte e segurança
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {services.map((service, index) => (
              <Card key={index} className="group hover:scale-105 transition-all duration-300">
                <CardContent className="p-8">
                  <div className={`mb-6 ${service.color}`}>
                    <service.icon size={48} />
                  </div>
                  <h3 className="text-2xl font-bold mb-3 font-orbitron">
                    {service.title}
                  </h3>
                  <p className="text-muted-foreground mb-6">
                    {service.description}
                  </p>
                  <div className="flex items-center justify-between mb-6">
                    <span className="text-3xl font-bold gold-text">
                      {service.price}
                    </span>
                    <Badge variant="outline" className="border-primary/30">
                      Mensal
                    </Badge>
                  </div>
                  <Link href={service.href}>
                    <Button className="w-full" variant="outline">
                      Começar Agora
                      <ArrowRight className="ml-2" />
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4 bg-card/30">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
            <div>
              <h3 className="text-3xl md:text-4xl font-bold mb-6 font-orbitron">
                Por que escolher a <span className="gold-text">MOBI</span>?
              </h3>
              <div className="space-y-6">
                <div className="flex items-start gap-4">
                  <div className="p-2 bg-primary/20 rounded-lg">
                    <Star className="text-primary" size={24} />
                  </div>
                  <div>
                    <h4 className="font-bold mb-1">Qualidade Premium</h4>
                    <p className="text-muted-foreground">
                      Profissionais rigorosamente selecionados e treinados
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="p-2 bg-secondary/20 rounded-lg">
                    <Users className="text-secondary" size={24} />
                  </div>
                  <div>
                    <h4 className="font-bold mb-1">Atendimento Personalizado</h4>
                    <p className="text-muted-foreground">
                      Serviço adaptado às suas necessidades específicas
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="p-2 bg-accent/20 rounded-lg">
                    <Globe className="text-accent" size={24} />
                  </div>
                  <div>
                    <h4 className="font-bold mb-1">Cobertura Total</h4>
                    <p className="text-muted-foreground">
                      Disponível em todas as principais cidades
                    </p>
                  </div>
                </div>
              </div>
            </div>
            <div className="relative">
              <div className="aspect-square bg-gradient-to-br from-primary/20 to-secondary/20 rounded-lg futuristic-border" />
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-6xl font-bold gold-text font-orbitron">MOBI</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h3 className="text-3xl md:text-4xl font-bold mb-6 font-orbitron">
            Pronto para o <span className="gold-text">futuro</span>?
          </h3>
          <p className="text-lg text-muted-foreground mb-8">
            Junte-se a milhares de usuários que já descobriram uma nova forma de se locomover
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/passenger/signup">
              <Button size="lg" variant="gold">
                Criar Conta Grátis
              </Button>
            </Link>
            <Link href="/about">
              <Button size="lg" variant="outline">
                Saiba Mais
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
