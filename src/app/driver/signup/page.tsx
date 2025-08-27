"use client"

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { AuthLayout } from '@/components/auth/AuthLayout'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useAuth } from '@/contexts/AuthContext'
import { useToast } from '@/hooks/use-toast'
import { User, Mail, Lock, Phone, FileText, Car, Calendar, CreditCard } from 'lucide-react'
import Link from 'next/link'

export default function DriverSignUp() {
  const router = useRouter()
  const { signUp } = useAuth()
  const { toast } = useToast()
  const [loading, setLoading] = useState(false)
  const [currentTab, setCurrentTab] = useState('personal')
  const [formData, setFormData] = useState({
    // Personal info
    name: '',
    email: '',
    phone: '',
    document: '',
    password: '',
    confirmPassword: '',
    // Vehicle info
    vehicleModel: '',
    vehiclePlate: '',
    vehicleYear: '',
    // Terms
    acceptTerms: false
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (formData.password !== formData.confirmPassword) {
      toast({
        title: "Erro",
        description: "As senhas não coincidem",
        variant: "destructive"
      })
      return
    }

    if (!formData.acceptTerms) {
      toast({
        title: "Erro",
        description: "Você precisa aceitar os termos de uso",
        variant: "destructive"
      })
      return
    }

    setLoading(true)
    try {
      await signUp(
        formData.email,
        formData.password,
        formData.name,
        'driver',
        {
          phone: formData.phone,
          document: formData.document,
          vehicleInfo: {
            model: formData.vehicleModel,
            plate: formData.vehiclePlate,
            year: formData.vehicleYear
          },
          subscriptionPlan: 'driver_basic'
        }
      )

      toast({
        title: "Conta criada com sucesso!",
        description: "Bem-vindo ao MOBI",
      })

      router.push('/driver/dashboard')
    } catch (error: Error | any) {
      toast({
        title: "Erro ao criar conta",
        description: error.message || "Tente novamente mais tarde",
        variant: "destructive"
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout
      title="Seja um Motorista MOBI"
      subtitle="Ganhe dinheiro dirigindo com segurança e conforto"
    >
      <Card>
        <CardHeader>
          <CardTitle className="text-center">
            <div className="flex items-center justify-center gap-2 mb-2">
              <CreditCard className="h-5 w-5 text-primary" />
              <span className="text-primary">R$ 300/mês</span>
            </div>
            <p className="text-sm font-normal text-muted-foreground">
              Plano mensal com cancelamento a qualquer momento
            </p>
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          <form onSubmit={handleSubmit}>
            <Tabs value={currentTab} onValueChange={setCurrentTab}>
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="personal">Dados Pessoais</TabsTrigger>
                <TabsTrigger value="vehicle">Veículo</TabsTrigger>
              </TabsList>

              <TabsContent value="personal" className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Nome completo</Label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="name"
                      type="text"
                      placeholder="João Silva"
                      className="pl-10"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email">E-mail</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="email"
                      type="email"
                      placeholder="seu@email.com"
                      className="pl-10"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="phone">Telefone</Label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="phone"
                      type="tel"
                      placeholder="(11) 99999-9999"
                      className="pl-10"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="document">CPF</Label>
                  <div className="relative">
                    <FileText className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="document"
                      type="text"
                      placeholder="000.000.000-00"
                      className="pl-10"
                      value={formData.document}
                      onChange={(e) => setFormData({ ...formData, document: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="password">Senha</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="password"
                      type="password"
                      placeholder="••••••••"
                      className="pl-10"
                      value={formData.password}
                      onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="confirmPassword">Confirmar senha</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="confirmPassword"
                      type="password"
                      placeholder="••••••••"
                      className="pl-10"
                      value={formData.confirmPassword}
                      onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <Button
                  type="button"
                  className="w-full"
                  onClick={() => setCurrentTab('vehicle')}
                >
                  Próximo: Dados do Veículo
                </Button>
              </TabsContent>

              <TabsContent value="vehicle" className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="vehicleModel">Modelo do veículo</Label>
                  <div className="relative">
                    <Car className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="vehicleModel"
                      type="text"
                      placeholder="Honda Civic"
                      className="pl-10"
                      value={formData.vehicleModel}
                      onChange={(e) => setFormData({ ...formData, vehicleModel: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="vehiclePlate">Placa do veículo</Label>
                  <div className="relative">
                    <FileText className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="vehiclePlate"
                      type="text"
                      placeholder="ABC-1234"
                      className="pl-10"
                      value={formData.vehiclePlate}
                      onChange={(e) => setFormData({ ...formData, vehiclePlate: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="vehicleYear">Ano do veículo</Label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="vehicleYear"
                      type="text"
                      placeholder="2022"
                      className="pl-10"
                      value={formData.vehicleYear}
                      onChange={(e) => setFormData({ ...formData, vehicleYear: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="terms"
                    checked={formData.acceptTerms}
                    onCheckedChange={(checked) =>
                      setFormData({ ...formData, acceptTerms: checked as boolean })
                    }
                  />
                  <Label htmlFor="terms" className="text-sm text-muted-foreground">
                    Aceito os{' '}
                    <Link href="/terms" className="text-primary hover:underline">
                      termos de uso
                    </Link>{' '}
                    e autorizo a cobrança mensal de R$ 300
                  </Label>
                </div>

                <Button
                  type="submit"
                  className="w-full"
                  variant="gold"
                  disabled={loading}
                >
                  {loading ? 'Criando conta...' : 'Criar conta e assinar'}
                </Button>
              </TabsContent>
            </Tabs>
          </form>

          <div className="mt-6 text-center text-sm">
            <span className="text-muted-foreground">Já é motorista? </span>
            <Link href="/driver/login" className="text-primary hover:underline">
              Fazer login
            </Link>
          </div>
        </CardContent>
      </Card>
    </AuthLayout>
  )
}
