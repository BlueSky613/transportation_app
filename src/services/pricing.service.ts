import { PricingConfig } from '@/types';

// Mock pricing data for Brazil (in BRL)
// In production, this would come from an API or database
const PRICING_CONFIGS: Record<string, PricingConfig> = {
  BR: {
    country: 'Brazil',
    currency: 'BRL',
    services: {
      transport: {
        mobi_x: { basePrice: 5.00, pricePerKm: 2.50, pricePerMin: 0.50, minPrice: 8.00 },
        mobi_confort: { basePrice: 7.00, pricePerKm: 3.50, pricePerMin: 0.70, minPrice: 12.00 },
        mobi_premium: { basePrice: 10.00, pricePerKm: 5.00, pricePerMin: 1.00, minPrice: 20.00 },
        mobi_familia: { basePrice: 8.00, pricePerKm: 4.00, pricePerMin: 0.80, minPrice: 15.00 },
      },
      security: {
        pricePerHour: 150.00,
        nightShiftMultiplier: 1.15,
        highRiskMultiplier: 1.20,
        minHours: 2,
      },
      airTaxi: {
        pricePerKm: 120.00,
        takeoffFee: 800.00,
        perPassengerFee: 150.00,
        minPrice: 2000.00,
      },
      delivery: {
        basePrice: 8.00,
        pricePerKm: 2.00,
        weightMultiplier: 1.10, // 10% extra per 5kg
        urgencyMultiplier: 1.50, // 50% extra for urgent
      },
    },
    discountPercentage: 0.10, // 10% global discount
  },
  US: {
    country: 'United States',
    currency: 'USD',
    services: {
      transport: {
        mobi_x: { basePrice: 2.00, pricePerKm: 1.50, pricePerMin: 0.30, minPrice: 5.00 },
        mobi_confort: { basePrice: 3.00, pricePerKm: 2.00, pricePerMin: 0.40, minPrice: 8.00 },
        mobi_premium: { basePrice: 5.00, pricePerKm: 3.50, pricePerMin: 0.60, minPrice: 15.00 },
        mobi_familia: { basePrice: 4.00, pricePerKm: 2.50, pricePerMin: 0.50, minPrice: 10.00 },
      },
      security: {
        pricePerHour: 100.00,
        nightShiftMultiplier: 1.15,
        highRiskMultiplier: 1.20,
        minHours: 2,
      },
      airTaxi: {
        pricePerKm: 80.00,
        takeoffFee: 500.00,
        perPassengerFee: 100.00,
        minPrice: 1500.00,
      },
      delivery: {
        basePrice: 5.00,
        pricePerKm: 1.20,
        weightMultiplier: 1.10,
        urgencyMultiplier: 1.50,
      },
    },
    discountPercentage: 0.10,
  },
};

export class PricingService {
  private currentCountry: string = 'BR'; // Default to Brazil

  // Set country based on user location
  setCountry(countryCode: string) {
    this.currentCountry = countryCode;
  }

  // Get pricing config for current country
  private getConfig(): PricingConfig {
    return PRICING_CONFIGS[this.currentCountry] || PRICING_CONFIGS['BR'];
  }

  // Apply global discount
  private applyDiscount(price: number): number {
    const config = this.getConfig();
    return price * (1 - config.discountPercentage);
  }

  // Calculate transport price (MOBI X, Confort, Premium, Família)
  calculateTransportPrice(
    type: 'mobi_x' | 'mobi_confort' | 'mobi_premium' | 'mobi_familia',
    distanceKm: number,
    durationMin: number
  ): { price: number; currency: string; breakdown: any } {
    const config = this.getConfig();
    const service = config.services.transport[type];

    // Base calculation
    const distancePrice = service.pricePerKm * distanceKm;
    const timePrice = service.pricePerMin * durationMin;
    const subtotal = service.basePrice + distancePrice + timePrice;

    // Apply discount
    const finalPrice = Math.max(this.applyDiscount(subtotal), service.minPrice);

    return {
      price: Math.round(finalPrice * 100) / 100,
      currency: config.currency,
      breakdown: {
        basePrice: service.basePrice,
        distancePrice,
        timePrice,
        subtotal,
        discount: subtotal * config.discountPercentage,
        finalPrice,
      },
    };
  }

  // Calculate security price (MOBI Guard)
  calculateSecurityPrice(
    hours: number,
    shift: 'day' | 'night',
    riskLevel: 'low' | 'medium' | 'high'
  ): { price: number; currency: string; breakdown: any } {
    const config = this.getConfig();
    const service = config.services.security;

    // Ensure minimum hours
    const finalHours = Math.max(hours, service.minHours);

    // Base price per hour
    let pricePerHour = service.pricePerHour;

    // Apply night shift multiplier
    if (shift === 'night') {
      pricePerHour *= service.nightShiftMultiplier;
    }

    // Apply risk level multiplier
    if (riskLevel === 'high') {
      pricePerHour *= service.highRiskMultiplier;
    } else if (riskLevel === 'medium') {
      pricePerHour *= 1.10; // 10% extra for medium risk
    }

    // Calculate total
    const subtotal = pricePerHour * finalHours;
    const finalPrice = this.applyDiscount(subtotal);

    return {
      price: Math.round(finalPrice * 100) / 100,
      currency: config.currency,
      breakdown: {
        basePricePerHour: service.pricePerHour,
        adjustedPricePerHour: pricePerHour,
        hours: finalHours,
        subtotal,
        discount: subtotal * config.discountPercentage,
        finalPrice,
      },
    };
  }

  // Calculate air taxi price (MOBI Air)
  calculateAirTaxiPrice(
    distanceKm: number,
    passengers: number
  ): { price: number; currency: string; breakdown: any } {
    const config = this.getConfig();
    const service = config.services.airTaxi;

    // Calculate components
    const flightPrice = service.pricePerKm * distanceKm;
    const passengerFees = service.perPassengerFee * passengers;
    const subtotal = flightPrice + service.takeoffFee + passengerFees;

    // Apply discount
    const finalPrice = Math.max(this.applyDiscount(subtotal), service.minPrice);

    return {
      price: Math.round(finalPrice * 100) / 100,
      currency: config.currency,
      breakdown: {
        flightPrice,
        takeoffFee: service.takeoffFee,
        passengerFees,
        subtotal,
        discount: subtotal * config.discountPercentage,
        finalPrice,
      },
    };
  }

  // Calculate delivery price (MOBI Flash)
  calculateDeliveryPrice(
    distanceKm: number,
    weight: number,
    isUrgent: boolean
  ): { price: number; currency: string; breakdown: any } {
    const config = this.getConfig();
    const service = config.services.delivery;

    // Base calculation
    let price = service.basePrice + (service.pricePerKm * distanceKm);

    // Apply weight multiplier (every 5kg adds 10%)
    const weightMultiplier = 1 + (Math.floor(weight / 5) * 0.10);
    price *= weightMultiplier;

    // Apply urgency multiplier
    if (isUrgent) {
      price *= service.urgencyMultiplier;
    }

    // Apply discount
    const finalPrice = this.applyDiscount(price);

    return {
      price: Math.round(finalPrice * 100) / 100,
      currency: config.currency,
      breakdown: {
        basePrice: service.basePrice,
        distancePrice: service.pricePerKm * distanceKm,
        weightMultiplier,
        urgencyMultiplier: isUrgent ? service.urgencyMultiplier : 1,
        subtotal: price,
        discount: price * config.discountPercentage,
        finalPrice,
      },
    };
  }

  // Format price for display
  formatPrice(price: number, currency: string): string {
    const formatter = new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: currency,
    });
    return formatter.format(price);
  }
}

export const pricingService = new PricingService();
