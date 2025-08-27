import { loadStripe } from '@stripe/stripe-js';

// Stripe public key
export const stripePromise = loadStripe('pk_live_51RPbXu05MuCK1udtRovFTV6OBY9JlIeA85HuN5M2Ff1yQONaQNCH6FDXXPhCFgwFXIhFGidlkh4WVWVOPu3ybNHY00cr6dfyI9');

// Subscription plans
export const SUBSCRIPTION_PLANS = {
  driver_basic: {
    name: 'Motorista',
    price: 30000, // R$ 300,00 in cents
    interval: 'month' as const,
    features: [
      'Acesso ilimitado à plataforma',
      'Receba corridas 24/7',
      'Suporte prioritário',
      'Relatórios de ganhos'
    ]
  },
  security_professional: {
    name: 'Segurança Particular',
    price: 35000, // R$ 350,00 in cents
    interval: 'month' as const,
    features: [
      'Acesso a clientes VIP',
      'Agendamentos exclusivos',
      'Seguro profissional incluído',
      'Treinamento especializado'
    ]
  },
  air_taxi_pilot: {
    name: 'Piloto de Táxi Aéreo',
    price: 350000, // R$ 3.500,00 in cents
    interval: 'month' as const,
    features: [
      'Rotas aéreas exclusivas',
      'Manutenção incluída',
      'Hangar gratuito',
      'Licenças e certificações'
    ]
  }
};
