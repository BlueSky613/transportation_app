"use client"

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/contexts/AuthContext'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import {
  MapPin,
  Navigation,
  Car,
  Clock,
  Star,
  LogOut,
  Bell,
  MessageSquare,
  CreditCard,
  CheckCircle,
  AlertCircle,
  TrendingUp,
  DollarSign
} from 'lucide-react'
import { rideService } from '@/services/ride.service'
import { locationService } from '@/services/location.service'
import { notificationService } from '@/services/notification.service'
import { Ride, Notification } from '@/types'
import { useToast } from '@/hooks/use-toast'
import { loadStripe } from '@stripe/stripe-js'

const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!)

export default function DriverDashboard() {
  const router = useRouter()
  const { user, userData, logout } = useAuth()
  const { toast } = useToast()
  const [activeTab, setActiveTab] = useState('available')
  const [availableRides, setAvailableRides] = useState<Ride[]>([])
  const [currentRide, setCurrentRide] = useState<Ride | null>(null)
  const [rideHistory, setRideHistory] = useState<Ride[]>([])
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [stats, setStats] = useState<{
    totalRides: number;
    totalDistance: number;
    totalSpent: number;
    averageRating: number;
    todayEarnings?: string;
    todayRides?: number;
  } | null>(null)
  const [isOnline, setIsOnline] = useState(false)
  const [loadingPayment, setLoadingPayment] = useState(false)

  useEffect(() => {
    if (!user) {
      router.push('/driver/login')
      return
    }

    // Check subscription status
    if (userData?.subscriptionStatus !== 'active') {
      setActiveTab('subscription')
    }

    // Load data
    loadData()

    // Subscribe to notifications
    const unsubscribe = notificationService.subscribeToNotifications(
      user.uid,
      setNotifications
    )

    return () => {
      unsubscribe()
      locationService.stopTracking()
    }
  }, [user, userData])

  useEffect(() => {
    if (!user || !isOnline) return

    // Subscribe to available rides
    const unsubscribe = rideService.subscribeToAvailableRides(
      'mobi_air', // In real app, this would be based on driver's service type
      (rides) => {
        setAvailableRides(rides)

        // Notify for new rides
        if (rides.length > availableRides.length) {
          toast({
            title: "Nova corrida disponível!",
            description: "Verifique as corridas disponíveis",
          })
        }
      }
    )

    // Start location tracking
    if (isOnline) {
      locationService.startTracking(user.uid, (error) => {
        toast({
          title: "Erro de localização",
          description: "Verifique as permissões de localização",
          variant: "destructive"
        })
      })
    }

    return () => {
      unsubscribe()
      locationService.stopTracking()
    }
  }, [user, isOnline])

  const loadData = async () => {
    if (!user) return

    // Load ride history
    const history = await rideService.getRideHistory(user.uid, 'driver')
    setRideHistory(history)

    // Load stats
    const userStats = await rideService.getRideStats(user.uid, 'driver')
    setStats(userStats)
  }

  const toggleOnlineStatus = () => {
    setIsOnline(!isOnline)
    toast({
      title: isOnline ? "Você está offline" : "Você está online",
      description: isOnline ? "Você não receberá novas corridas" : "Pronto para receber corridas",
    })
  }

  const acceptRide = async (ride: Ride) => {
    if (!user || !userData) return

    try {
      await rideService.acceptRide(ride.id, user.uid, userData.name)
      setCurrentRide(ride)
      setActiveTab('current')

      // Subscribe to ride updates
      rideService.subscribeToRide(ride.id, (updatedRide) => {
        setCurrentRide(updatedRide)
      })

      toast({
        title: "Corrida aceita!",
        description: "Dirija-se ao local de embarque",
      })
    } catch (error) {
      toast({
        title: "Erro ao aceitar corrida",
        description: "Tente novamente",
        variant: "destructive"
      })
    }
  }

  const startRide = async () => {
    if (!currentRide) return

    try {
      await rideService.startRide(currentRide.id)
      toast({
        title: "Corrida iniciada",
        description: "Boa viagem!",
      })
    } catch (error) {
      toast({
        title: "Erro ao iniciar corrida",
        variant: "destructive"
      })
    }
  }

  const completeRide = async () => {
    if (!currentRide) return

    try {
      await rideService.completeRide(currentRide.id)
      toast({
        title: "Corrida concluída!",
        description: `Valor: R$ ${currentRide.price.toFixed(2)}`,
      })
      setCurrentRide(null)
      setActiveTab('available')
      loadData()
    } catch (error) {
      toast({
        title: "Erro ao concluir corrida",
        variant: "destructive"
      })
    }
  }

  const handleSubscribe = async () => {
    if (!user || !userData) return

    setLoadingPayment(true)
    try {
      const response = await fetch('/api/stripe/create-checkout-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          planId: 'driver_basic',
          userId: user.uid,
          userEmail: userData.email,
          successUrl: `${window.location.origin}/driver/dashboard?payment=success`,
          cancelUrl: `${window.location.origin}/driver/dashboard?payment=cancelled`,
        }),
      })

      const { sessionId } = await response.json()
      const stripe = await stripePromise

      if (stripe) {
        await stripe.redirectToCheckout({ sessionId })
      }
    } catch (error) {
      console.error(error)
      toast({
        title: "Erro ao processar pagamento",
        description: "Tente novamente",
        variant: "destructive"
      })
    } finally {
      setLoadingPayment(false)
    }
  }

  const handleLogout = async () => {
    await logout()
    router.push('/')
  }

  if (!user || !userData) return null

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <h1 className="text-2xl font-bold font-orbitron">
                <span className="gold-text">MOBI</span>
              </h1>
              <Badge variant="outline" className="border-primary/30">
                Motorista
              </Badge>
              {userData.subscriptionStatus === 'active' && (
                <Button
                  variant={isOnline ? "default" : "outline"}
                  size="sm"
                  onClick={toggleOnlineStatus}
                >
                  {isOnline ? "Online" : "Offline"}
                </Button>
              )}
            </div>

            <div className="flex items-center gap-4">
              <Button variant="ghost" size="icon" className="relative">
                <Bell className="h-5 w-5" />
                {notifications.filter(n => !n.read).length > 0 && (
                  <span className="absolute -top-1 -right-1 h-4 w-4 bg-primary rounded-full text-xs flex items-center justify-center">
                    {notifications.filter(n => !n.read).length}
                  </span>
                )}
              </Button>
              <Button variant="ghost" onClick={handleLogout}>
                <LogOut className="h-5 w-5 mr-2" />
                Sair
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Rides */}
          <div className="lg:col-span-2">
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="available">Disponíveis</TabsTrigger>
                <TabsTrigger value="current">Atual</TabsTrigger>
                <TabsTrigger value="history">Histórico</TabsTrigger>
                <TabsTrigger value="subscription">Assinatura</TabsTrigger>
              </TabsList>

              <TabsContent value="available" className="space-y-4">
                {userData?.subscriptionStatus !== 'active' ? (
                  <Card>
                    <CardContent className="p-8 text-center">
                      <AlertCircle className="h-16 w-16 mx-auto mb-4 text-destructive" />
                      <p className="text-lg font-semibold mb-2">Assinatura Inativa</p>
                      <p className="text-muted-foreground mb-4">
                        Ative sua assinatura para começar a receber corridas
                      </p>
                      <Button variant="gold" onClick={() => setActiveTab('subscription')}>
                        Ativar Assinatura
                      </Button>
                    </CardContent>
                  </Card>
                ) : !isOnline ? (
                  <Card>
                    <CardContent className="p-8 text-center">
                      <Car className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
                      <p className="text-lg font-semibold mb-2">Você está offline</p>
                      <p className="text-muted-foreground mb-4">
                        Fique online para receber corridas
                      </p>
                      <Button onClick={toggleOnlineStatus}>
                        Ficar Online
                      </Button>
                    </CardContent>
                  </Card>
                ) : availableRides.length > 0 ? (
                  availableRides.map((ride) => (
                    <Card key={ride.id}>
                      <CardContent className="p-6">
                        <div className="flex items-start justify-between mb-4">
                          <div>
                            <p className="font-semibold">{ride.passengerName}</p>
                            <p className="text-sm text-muted-foreground">
                              {new Date(ride.createdAt).toLocaleTimeString('pt-BR')}
                            </p>
                          </div>
                          <Badge variant="secondary">Nova</Badge>
                        </div>

                        <div className="space-y-2 mb-4">
                          <div className="flex items-start gap-3">
                            <MapPin className="h-5 w-5 text-primary mt-0.5" />
                            <div>
                              <p className="text-sm text-muted-foreground">Partida</p>
                              <p>{ride.pickupLocation.address}</p>
                            </div>
                          </div>
                          <div className="flex items-start gap-3">
                            <Navigation className="h-5 w-5 text-secondary mt-0.5" />
                            <div>
                              <p className="text-sm text-muted-foreground">Destino</p>
                              <p>{ride.dropoffLocation.address}</p>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm text-muted-foreground">Distância</p>
                            <p className="font-semibold">{ride.distance} km</p>
                          </div>
                          <div>
                            <p className="text-sm text-muted-foreground">Valor</p>
                            <p className="font-bold gold-text">R$ {ride.price.toFixed(2)}</p>
                          </div>
                          <Button onClick={() => acceptRide(ride)}>
                            Aceitar
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))
                ) : (
                  <Card>
                    <CardContent className="p-8 text-center">
                      <Clock className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
                      <p className="text-muted-foreground">Aguardando corridas...</p>
                    </CardContent>
                  </Card>
                )}
              </TabsContent>

              <TabsContent value="current">
                {currentRide ? (
                  <Card>
                    <CardHeader>
                      <CardTitle>Corrida em Andamento</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-semibold">{currentRide.passengerName}</p>
                          <Badge variant={
                            currentRide.status === 'accepted' ? 'default' :
                            currentRide.status === 'in_progress' ? 'secondary' :
                            'outline'
                          }>
                            {currentRide.status === 'accepted' && 'A caminho do passageiro'}
                            {currentRide.status === 'in_progress' && 'Em viagem'}
                          </Badge>
                        </div>
                        <Button variant="outline" size="icon">
                          <MessageSquare className="h-4 w-4" />
                        </Button>
                      </div>

                      <div className="space-y-2">
                        <div className="flex items-start gap-3">
                          <MapPin className="h-5 w-5 text-primary mt-0.5" />
                          <div>
                            <p className="text-sm text-muted-foreground">Partida</p>
                            <p>{currentRide.pickupLocation.address}</p>
                          </div>
                        </div>
                        <div className="flex items-start gap-3">
                          <Navigation className="h-5 w-5 text-secondary mt-0.5" />
                          <div>
                            <p className="text-sm text-muted-foreground">Destino</p>
                            <p>{currentRide.dropoffLocation.address}</p>
                          </div>
                        </div>
                      </div>

                      <div className="p-4 bg-primary/10 rounded-lg text-center">
                        <p className="text-2xl font-bold gold-text">
                          R$ {currentRide.price.toFixed(2)}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {currentRide.distance} km • ~{currentRide.duration} min
                        </p>
                      </div>

                      {currentRide.status === 'accepted' && (
                        <Button className="w-full" onClick={startRide}>
                          Iniciar Corrida
                        </Button>
                      )}

                      {currentRide.status === 'in_progress' && (
                        <Button className="w-full" variant="gold" onClick={completeRide}>
                          Finalizar Corrida
                        </Button>
                      )}
                    </CardContent>
                  </Card>
                ) : (
                  <Card>
                    <CardContent className="p-8 text-center">
                      <Car className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
                      <p className="text-muted-foreground">Nenhuma corrida ativa</p>
                    </CardContent>
                  </Card>
                )}
              </TabsContent>

              <TabsContent value="history" className="space-y-4">
                {rideHistory.length > 0 ? (
                  rideHistory.map((ride) => (
                    <Card key={ride.id}>
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between">
                          <div className="space-y-1">
                            <p className="text-sm text-muted-foreground">
                              {new Date(ride.completedAt!).toLocaleDateString('pt-BR')}
                            </p>
                            <p className="font-semibold">{ride.passengerName}</p>
                            <p className="text-sm">{ride.pickupLocation.address}</p>
                            <p className="text-sm">→ {ride.dropoffLocation.address}</p>
                          </div>
                          <div className="text-right">
                            <p className="font-bold">R$ {ride.price.toFixed(2)}</p>
                            {ride.rating && (
                              <div className="flex items-center gap-1 mt-1">
                                <Star className="h-4 w-4 fill-primary text-primary" />
                                <span className="text-sm">{ride.rating}</span>
                              </div>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))
                ) : (
                  <Card>
                    <CardContent className="p-8 text-center">
                      <Clock className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
                      <p className="text-muted-foreground">Nenhuma corrida realizada</p>
                    </CardContent>
                  </Card>
                )}
              </TabsContent>

              <TabsContent value="subscription">
                <Card>
                  <CardHeader>
                    <CardTitle>Plano de Assinatura</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="p-6 bg-primary/10 rounded-lg">
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="text-xl font-bold">Plano Motorista</h3>
                        <Badge variant={userData.subscriptionStatus === 'active' ? 'default' : 'destructive'}>
                          {userData.subscriptionStatus === 'active' ? 'Ativo' : 'Inativo'}
                        </Badge>
                      </div>

                      <div className="space-y-3">
                        <div className="flex items-center gap-2">
                          <CheckCircle className="h-5 w-5 text-primary" />
                          <span>Acesso ilimitado à plataforma</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <CheckCircle className="h-5 w-5 text-primary" />
                          <span>Receba corridas 24/7</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <CheckCircle className="h-5 w-5 text-primary" />
                          <span>Suporte prioritário</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <CheckCircle className="h-5 w-5 text-primary" />
                          <span>Relatórios de ganhos</span>
                        </div>
                      </div>

                      <div className="mt-6 pt-6 border-t border-border">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-2xl font-bold gold-text">R$ 300,00</p>
                            <p className="text-sm text-muted-foreground">por mês</p>
                          </div>
                          {userData.subscriptionStatus !== 'active' && (
                            <Button
                              variant="gold"
                              onClick={handleSubscribe}
                              disabled={loadingPayment}
                            >
                              {loadingPayment ? 'Processando...' : 'Assinar Agora'}
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>

                    {userData.subscriptionStatus === 'active' && (
                      <div className="text-center">
                        <p className="text-sm text-muted-foreground">
                          Próxima cobrança em 30 dias
                        </p>
                        <Button variant="outline" className="mt-2">
                          <CreditCard className="h-4 w-4 mr-2" />
                          Gerenciar Pagamento
                        </Button>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>

          {/* Right Column - Stats & Earnings */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Ganhos de Hoje</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold gold-text">
                  R$ {stats?.todayEarnings || '0,00'}
                </div>
                <p className="text-sm text-muted-foreground mt-1">
                  {stats?.todayRides || 0} corridas
                </p>
              </CardContent>
            </Card>

            {stats && (
              <Card>
                <CardHeader>
                  <CardTitle>Estatísticas Gerais</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <TrendingUp className="h-4 w-4 text-primary" />
                      <span className="text-sm">Total de corridas</span>
                    </div>
                    <span className="font-bold">{stats.totalRides}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <DollarSign className="h-4 w-4 text-primary" />
                      <span className="text-sm">Ganhos totais</span>
                    </div>
                    <span className="font-bold">R$ {stats.totalSpent.toFixed(2)}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Star className="h-4 w-4 text-primary" />
                      <span className="text-sm">Avaliação média</span>
                    </div>
                    <span className="font-bold">{stats.averageRating || 'N/A'}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Navigation className="h-4 w-4 text-primary" />
                      <span className="text-sm">Km percorridos</span>
                    </div>
                    <span className="font-bold">{stats.totalDistance} km</span>
                  </div>
                </CardContent>
              </Card>
            )}

            <Card>
              <CardHeader>
                <CardTitle>Perfil</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <p className="font-semibold">{userData.name}</p>
                  <p className="text-sm text-muted-foreground">{userData.email}</p>
                  {userData.professionalInfo?.vehicleInfo && (
                    <div className="mt-3 pt-3 border-t border-border">
                      <p className="text-sm font-semibold mb-1">Veículo</p>
                      <p className="text-sm text-muted-foreground">
                        {userData.professionalInfo.vehicleInfo.model} • {userData.professionalInfo.vehicleInfo.year}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {userData.professionalInfo.vehicleInfo.plate}
                      </p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}
