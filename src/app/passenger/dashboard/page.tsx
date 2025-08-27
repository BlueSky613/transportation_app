"use client"

import { useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/contexts/AuthContext'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import {
  MapPin,
  Navigation,
  Car,
  Shield,
  Plane,
  Clock,
  Star,
  LogOut,
  Menu,
  Bell,
  MessageSquare,
  Package,
  CreditCard,
  Users,
  ShieldCheck,
  Zap
} from 'lucide-react'
import { rideService } from '@/services/ride.service'
import { locationService } from '@/services/location.service'
import { notificationService } from '@/services/notification.service'
import { pricingService } from '@/services/pricing.service'
import { Ride, Location, Notification } from '@/types'
import { useToast } from '@/hooks/use-toast'
import { ChatModal } from '@/components/chat/ChatModal'

export default function PassengerDashboard() {
  const router = useRouter()
  const { user, userData, logout } = useAuth()
  const { toast } = useToast()
  const [activeTab, setActiveTab] = useState('new-ride')
  const [currentRide, setCurrentRide] = useState<Ride | null>(null)
  const [rideHistory, setRideHistory] = useState<Ride[]>([])
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [stats, setStats] = useState<{
    totalRides: number;
    totalDistance: number;
    totalSpent: number;
    averageRating: number;
  } | null>(null)
  const [showChat, setShowChat] = useState(false)

  // Ride booking form
  const [pickup, setPickup] = useState('')
  const [dropoff, setDropoff] = useState('')
  const [serviceType, setServiceType] = useState<'transport' | 'security' | 'air_taxi' | 'delivery'>('transport')
  const [rideType, setRideType] = useState<'mobi_x' | 'mobi_confort' | 'mobi_premium' | 'mobi_familia'>('mobi_x')
  const [estimatedPrice, setEstimatedPrice] = useState(0)
  const [estimatedDistance, setEstimatedDistance] = useState(0)
  const [priceBreakdown, setPriceBreakdown] = useState<{
    basePrice?: number;
    distancePrice?: number;
    timePrice?: number;
    subtotal: number;
    discount: number;
    finalPrice: number;
  } | null>(null)

  // Additional options
  const [passengers, setPassengers] = useState(1)
  const [securityHours, setSecurityHours] = useState(2)
  const [securityShift, setSecurityShift] = useState<'day' | 'night'>('day')
  const [securityRisk, setSecurityRisk] = useState<'low' | 'medium' | 'high'>('low')
  const [packageWeight, setPackageWeight] = useState(1)
  const [isUrgent, setIsUrgent] = useState(false)

  const loadData = useCallback(async () => {
    if (!user) return

    // Load ride history
    const history = await rideService.getRideHistory(user.uid, 'passenger')
    setRideHistory(history)

    // Load stats
    const userStats = await rideService.getRideStats(user.uid, 'passenger')
    setStats(userStats)
  }, [user])

  useEffect(() => {
    if (!user) {
      router.push('/passenger/login')
      return
    }

    loadData()

    // Subscribe to notifications
    const unsubscribe = notificationService.subscribeToNotifications(
      user.uid,
      setNotifications
    )

    return () => unsubscribe()
  }, [user, router, loadData])

  const calculateEstimate = () => {
    // Simulate distance calculation (in real app, use Google Maps API)
    const distance = Math.random() * 20 + 5 // 5-25km
    const duration = distance * 3 // Estimate 3 min/km

    let priceData;

    switch (serviceType) {
      case 'transport':
        priceData = pricingService.calculateTransportPrice(rideType, distance, duration)
        break
      case 'security':
        priceData = pricingService.calculateSecurityPrice(securityHours, securityShift, securityRisk)
        break
      case 'air_taxi':
        priceData = pricingService.calculateAirTaxiPrice(distance, passengers)
        break
      case 'delivery':
        priceData = pricingService.calculateDeliveryPrice(distance, packageWeight, isUrgent)
        break
    }

    setEstimatedDistance(Math.round(distance * 10) / 10)
    setEstimatedPrice(priceData.price)
    setPriceBreakdown(priceData.breakdown)
  }

  const requestRide = async () => {
    if (!user || !userData) return

    try {
      const additionalInfo: {
        passengers?: number;
        securityDuration?: number;
        securityShift?: 'day' | 'night';
        securityRisk?: 'low' | 'medium' | 'high';
        packageWeight?: number;
      } = {}

      if (serviceType === 'air_taxi' || serviceType === 'transport') {
        additionalInfo.passengers = passengers
      }
      if (serviceType === 'security') {
        additionalInfo.securityDuration = securityHours
        additionalInfo.securityShift = securityShift
        additionalInfo.securityRisk = securityRisk
      }
      if (serviceType === 'delivery') {
        additionalInfo.packageWeight = packageWeight
      }

      // Create ride request
      const rideId = await rideService.createRide({
        passengerId: user.uid,
        passengerName: userData.name,
        status: 'pending',
        pickupLocation: {
          address: pickup,
          lat: -23.550520, // Mock coordinates
          lng: -46.633308,
        },
        dropoffLocation: {
          address: dropoff,
          lat: -23.561640, // Mock coordinates
          lng: -46.655880,
        },
        rideType: serviceType === 'transport' ? rideType :
                  serviceType === 'security' ? 'mobi_guard' :
                  serviceType === 'air_taxi' ? 'mobi_air' : 'mobi_flash',
        serviceCategory: serviceType,
        price: estimatedPrice,
        distance: estimatedDistance,
        duration: Math.round(estimatedDistance * 3), // Estimate 3 min/km
        paymentMethod: 'credit_card', // Default
        additionalInfo
      })

      toast({
        title: "Serviço solicitado!",
        description: "Procurando um profissional para você...",
      })

      // Subscribe to ride updates
      rideService.subscribeToRide(rideId, (ride) => {
        setCurrentRide(ride)

        if (ride.status === 'accepted') {
          toast({
            title: "Profissional encontrado!",
            description: `${ride.driverName} está a caminho`,
          })
        }
      })

      setActiveTab('current-ride')
    } catch (error) {
      toast({
        title: "Erro ao solicitar serviço",
        description: "Tente novamente",
        variant: "destructive"
      })
    }
  }

  const handleLogout = async () => {
    await logout()
    router.push('/')
  }

  if (!user || !userData) return null

  const serviceCards = [
    {
      id: 'transport',
      icon: Car,
      title: 'Transporte',
      description: 'Viaje com conforto e segurança',
      color: 'text-primary',
      types: [
        { id: 'mobi_x', name: 'MOBI X', description: 'Econômico' },
        { id: 'mobi_confort', name: 'MOBI Confort', description: 'Mais espaço' },
        { id: 'mobi_premium', name: 'MOBI Premium', description: 'Luxo' },
        { id: 'mobi_familia', name: 'MOBI Família', description: 'Grupos' },
      ]
    },
    {
      id: 'security',
      icon: Shield,
      title: 'MOBI Guard',
      description: 'Segurança particular profissional',
      color: 'text-secondary',
    },
    {
      id: 'air_taxi',
      icon: Plane,
      title: 'MOBI Air',
      description: 'Táxi aéreo premium',
      color: 'text-accent',
    },
    {
      id: 'delivery',
      icon: Package,
      title: 'MOBI Flash',
      description: 'Entregas rápidas e seguras',
      color: 'text-orange-500',
    }
  ]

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
                Passageiro
              </Badge>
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
          {/* Left Column - Service Booking */}
          <div className="lg:col-span-2">
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="new-ride">Novo Serviço</TabsTrigger>
                <TabsTrigger value="current-ride">Serviço Atual</TabsTrigger>
                <TabsTrigger value="history">Histórico</TabsTrigger>
              </TabsList>

              <TabsContent value="new-ride" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle>Solicitar Serviço</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {/* Service Type Selection */}
                    <div className="space-y-2">
                      <Label>Tipo de Serviço</Label>
                      <div className="grid grid-cols-2 gap-4">
                        {serviceCards.map((service) => (
                          <Card
                            key={service.id}
                            className={`cursor-pointer transition-all ${
                              serviceType === service.id ? 'border-primary' : ''
                            }`}
                            onClick={() => setServiceType(service.id as any)}
                          >
                            <CardContent className="p-4">
                              <div className="flex items-center gap-3">
                                <service.icon className={`h-8 w-8 ${service.color}`} />
                                <div>
                                  <p className="font-semibold">{service.title}</p>
                                  <p className="text-xs text-muted-foreground">
                                    {service.description}
                                  </p>
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    </div>

                    {/* Transport Sub-types */}
                    {serviceType === 'transport' && (
                      <div className="space-y-2">
                        <Label>Categoria</Label>
                        <div className="grid grid-cols-2 gap-2">
                          {serviceCards[0].types?.map((type) => (
                            <Button
                              key={type.id}
                              variant={rideType === type.id ? "default" : "outline"}
                              onClick={() => setRideType(type.id as any)}
                              className="justify-start"
                            >
                              <span className="font-semibold">{type.name}</span>
                              <span className="text-xs ml-auto">{type.description}</span>
                            </Button>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Location Inputs */}
                    <div className="space-y-2">
                      <Label htmlFor="pickup">Local de Partida</Label>
                      <div className="relative">
                        <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                          id="pickup"
                          placeholder="Digite o endereço de partida"
                          className="pl-10"
                          value={pickup}
                          onChange={(e) => setPickup(e.target.value)}
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="dropoff">
                        {serviceType === 'security' ? 'Local do Serviço' : 'Destino'}
                      </Label>
                      <div className="relative">
                        <Navigation className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                          id="dropoff"
                          placeholder={
                            serviceType === 'security'
                              ? "Local onde precisa de segurança"
                              : "Digite o endereço de destino"
                          }
                          className="pl-10"
                          value={dropoff}
                          onChange={(e) => setDropoff(e.target.value)}
                        />
                      </div>
                    </div>

                    {/* Service-specific Options */}
                    {(serviceType === 'transport' || serviceType === 'air_taxi') && (
                      <div className="space-y-2">
                        <Label>Número de Passageiros</Label>
                        <Input
                          type="number"
                          min="1"
                          max={serviceType === 'air_taxi' ? "4" : "7"}
                          value={passengers}
                          onChange={(e) => setPassengers(parseInt(e.target.value) || 1)}
                        />
                      </div>
                    )}

                    {serviceType === 'security' && (
                      <>
                        <div className="space-y-2">
                          <Label>Duração (horas)</Label>
                          <Input
                            type="number"
                            min="2"
                            value={securityHours}
                            onChange={(e) => setSecurityHours(parseInt(e.target.value) || 2)}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Período</Label>
                          <div className="flex gap-2">
                            <Button
                              variant={securityShift === 'day' ? 'default' : 'outline'}
                              onClick={() => setSecurityShift('day')}
                              className="flex-1"
                            >
                              Diurno
                            </Button>
                            <Button
                              variant={securityShift === 'night' ? 'default' : 'outline'}
                              onClick={() => setSecurityShift('night')}
                              className="flex-1"
                            >
                              Noturno
                            </Button>
                          </div>
                        </div>
                        <div className="space-y-2">
                          <Label>Nível de Risco</Label>
                          <div className="flex gap-2">
                            {['low', 'medium', 'high'].map((risk) => (
                              <Button
                                key={risk}
                                variant={securityRisk === risk ? 'default' : 'outline'}
                                onClick={() => setSecurityRisk(risk as any)}
                                className="flex-1"
                              >
                                {risk === 'low' ? 'Baixo' : risk === 'medium' ? 'Médio' : 'Alto'}
                              </Button>
                            ))}
                          </div>
                        </div>
                      </>
                    )}

                    {serviceType === 'delivery' && (
                      <>
                        <div className="space-y-2">
                          <Label>Peso (kg)</Label>
                          <Input
                            type="number"
                            min="0.1"
                            step="0.1"
                            value={packageWeight}
                            onChange={(e) => setPackageWeight(parseFloat(e.target.value) || 1)}
                          />
                        </div>
                        <div className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            id="urgent"
                            checked={isUrgent}
                            onChange={(e) => setIsUrgent(e.target.checked)}
                            className="rounded"
                          />
                          <Label htmlFor="urgent" className="flex items-center gap-2">
                            <Zap className="h-4 w-4 text-yellow-500" />
                            Entrega Urgente (+50%)
                          </Label>
                        </div>
                      </>
                    )}

                    {pickup && dropoff && (
                      <Button
                        variant="outline"
                        className="w-full"
                        onClick={calculateEstimate}
                      >
                        Calcular Valor
                      </Button>
                    )}

                    {estimatedPrice > 0 && (
                      <div className="p-4 bg-primary/10 rounded-lg space-y-2">
                        {serviceType !== 'security' && (
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Distância:</span>
                            <span className="font-semibold">{estimatedDistance} km</span>
                          </div>
                        )}
                        {serviceType === 'security' && (
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Duração:</span>
                            <span className="font-semibold">{securityHours} horas</span>
                          </div>
                        )}
                        <div className="flex justify-between text-lg">
                          <span className="text-muted-foreground">Valor Total:</span>
                          <span className="font-bold gold-text">
                            {pricingService.formatPrice(estimatedPrice, 'BRL')}
                          </span>
                        </div>
                        <div className="text-xs text-muted-foreground">
                          <p>Inclui 10% de desconto MOBI</p>
                        </div>
                      </div>
                    )}

                    <Button
                      className="w-full"
                      variant="gold"
                      disabled={!pickup || !dropoff || estimatedPrice === 0}
                      onClick={requestRide}
                    >
                      Solicitar Serviço
                    </Button>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="current-ride">
                {currentRide ? (
                  <Card>
                    <CardHeader>
                      <CardTitle>Serviço em Andamento</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-muted-foreground">Status</p>
                          <Badge variant={
                            currentRide.status === 'pending' ? 'secondary' :
                            currentRide.status === 'accepted' ? 'default' :
                            currentRide.status === 'in_progress' ? 'default' :
                            'outline'
                          }>
                            {currentRide.status === 'pending' && 'Procurando profissional...'}
                            {currentRide.status === 'accepted' && 'Profissional a caminho'}
                            {currentRide.status === 'in_progress' && 'Em andamento'}
                            {currentRide.status === 'completed' && 'Concluído'}
                          </Badge>
                        </div>
                        <Button
                          variant="outline"
                          size="icon"
                          onClick={() => setShowChat(true)}
                        >
                          <MessageSquare className="h-4 w-4" />
                        </Button>
                      </div>

                      {currentRide.driverName && (
                        <div className="p-4 bg-card rounded-lg">
                          <p className="font-semibold">{currentRide.driverName}</p>
                          <p className="text-sm text-muted-foreground">
                            {currentRide.serviceCategory === 'transport' ? 'Motorista' :
                             currentRide.serviceCategory === 'security' ? 'Segurança' :
                             currentRide.serviceCategory === 'air_taxi' ? 'Piloto' : 'Entregador'}
                          </p>
                        </div>
                      )}

                      <div className="space-y-2">
                        <div className="flex items-start gap-3">
                          <MapPin className="h-5 w-5 text-primary mt-0.5" />
                          <div>
                            <p className="text-sm text-muted-foreground">
                              {currentRide.serviceCategory === 'security' ? 'Local' : 'Partida'}
                            </p>
                            <p>{currentRide.pickupLocation.address}</p>
                          </div>
                        </div>
                        {currentRide.serviceCategory !== 'security' && (
                          <div className="flex items-start gap-3">
                            <Navigation className="h-5 w-5 text-secondary mt-0.5" />
                            <div>
                              <p className="text-sm text-muted-foreground">Destino</p>
                              <p>{currentRide.dropoffLocation.address}</p>
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="p-4 bg-primary/10 rounded-lg">
                        <p className="text-center text-2xl font-bold gold-text">
                          {pricingService.formatPrice(currentRide.price, 'BRL')}
                        </p>
                      </div>

                      {currentRide.status === 'pending' && (
                        <Button
                          variant="destructive"
                          className="w-full"
                          onClick={() => rideService.cancelRide(currentRide.id)}
                        >
                          Cancelar Serviço
                        </Button>
                      )}
                    </CardContent>
                  </Card>
                ) : (
                  <Card>
                    <CardContent className="p-8 text-center">
                      <Car className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
                      <p className="text-muted-foreground">Nenhum serviço ativo</p>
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
                            <div className="flex items-center gap-2">
                              {ride.serviceCategory === 'transport' && <Car className="h-4 w-4" />}
                              {ride.serviceCategory === 'security' && <Shield className="h-4 w-4" />}
                              {ride.serviceCategory === 'air_taxi' && <Plane className="h-4 w-4" />}
                              {ride.serviceCategory === 'delivery' && <Package className="h-4 w-4" />}
                              <span className="font-semibold">
                                {ride.rideType === 'mobi_x' && 'MOBI X'}
                                {ride.rideType === 'mobi_confort' && 'MOBI Confort'}
                                {ride.rideType === 'mobi_premium' && 'MOBI Premium'}
                                {ride.rideType === 'mobi_familia' && 'MOBI Família'}
                                {ride.rideType === 'mobi_guard' && 'MOBI Guard'}
                                {ride.rideType === 'mobi_air' && 'MOBI Air'}
                                {ride.rideType === 'mobi_flash' && 'MOBI Flash'}
                              </span>
                            </div>
                            <p className="text-sm text-muted-foreground">
                              {new Date(ride.completedAt!).toLocaleDateString('pt-BR')}
                            </p>
                            <p className="text-sm">{ride.pickupLocation.address}</p>
                            {ride.serviceCategory !== 'security' && (
                              <p className="text-sm">→ {ride.dropoffLocation.address}</p>
                            )}
                          </div>
                          <div className="text-right">
                            <p className="font-bold">
                              {pricingService.formatPrice(ride.price, 'BRL')}
                            </p>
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
                      <p className="text-muted-foreground">Nenhum serviço realizado</p>
                    </CardContent>
                  </Card>
                )}
              </TabsContent>
            </Tabs>
          </div>

          {/* Right Column - Stats & Profile */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Perfil</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <p className="font-semibold">{userData.name}</p>
                  <p className="text-sm text-muted-foreground">{userData.email}</p>
                  {userData.isVerified && (
                    <Badge className="mt-2">
                      <ShieldCheck className="h-3 w-3 mr-1" />
                      Verificado
                    </Badge>
                  )}
                </div>
              </CardContent>
            </Card>

            {stats && (
              <Card>
                <CardHeader>
                  <CardTitle>Estatísticas</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <p className="text-2xl font-bold">{stats.totalRides}</p>
                    <p className="text-sm text-muted-foreground">Serviços utilizados</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{stats.totalDistance} km</p>
                    <p className="text-sm text-muted-foreground">Distância percorrida</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold gold-text">
                      {pricingService.formatPrice(stats.totalSpent, 'BRL')}
                    </p>
                    <p className="text-sm text-muted-foreground">Total gasto</p>
                  </div>
                </CardContent>
              </Card>
            )}

            <Card>
              <CardHeader>
                <CardTitle>Formas de Pagamento</CardTitle>
              </CardHeader>
              <CardContent>
                <Button variant="outline" className="w-full justify-start">
                  <CreditCard className="h-4 w-4 mr-2" />
                  Adicionar Cartão
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>

      {/* Chat Modal */}
      {currentRide && (
        <ChatModal
          isOpen={showChat}
          onClose={() => setShowChat(false)}
          rideId={currentRide.id}
          otherUserName={currentRide.driverName || 'Profissional'}
        />
      )}
    </div>
  )
}
