export interface Ride {
  id: string;
  passengerId: string;
  driverId?: string;
  passengerName: string;
  driverName?: string;
  status: 'pending' | 'accepted' | 'in_progress' | 'completed' | 'cancelled';
  pickupLocation: {
    address: string;
    lat: number;
    lng: number;
  };
  dropoffLocation: {
    address: string;
    lat: number;
    lng: number;
  };
  rideType: 'mobi_x' | 'mobi_confort' | 'mobi_premium' | 'mobi_familia' | 'mobi_air' | 'mobi_guard' | 'mobi_flash';
  serviceCategory: 'transport' | 'security' | 'air_taxi' | 'delivery';
  price: number;
  distance: number;
  duration: number;
  rating?: number;
  feedback?: string;
  paymentMethod: 'pix' | 'credit_card' | 'debit_card' | 'cash' | 'wallet';
  createdAt: Date;
  acceptedAt?: Date;
  startedAt?: Date;
  completedAt?: Date;
  additionalInfo?: {
    passengers?: number;
    securityDuration?: number;
    securityShift?: 'day' | 'night';
    securityRisk?: 'low' | 'medium' | 'high';
    packageSize?: 'small' | 'medium' | 'large';
    packageWeight?: number;
  };
}

export interface UserProfile {
  uid: string;
  email: string;
  name: string;
  userType: 'passenger' | 'driver' | 'security' | 'pilot' | 'delivery';
  phone?: string;
  document?: string;
  profilePhoto?: string;
  isVerified: boolean;
  createdAt: Date;

  // Professional specific fields
  professionalInfo?: {
    // Driver
    vehicleInfo?: {
      model: string;
      plate: string;
      year: string;
      category: 'standard' | 'confort' | 'premium' | 'familia';
      documents: string[]; // URLs to uploaded documents
    };

    // Security
    securityInfo?: {
      experience: string;
      certifications: string[];
      specializations: string[];
      hasWeaponLicense: boolean;
      documents: string[];
    };

    // Pilot
    pilotInfo?: {
      license: string;
      flightHours: string;
      aircraftType: string;
      certifications: string[];
      documents: string[];
    };

    // Delivery
    deliveryInfo?: {
      vehicleType: 'motorcycle' | 'car' | 'bicycle';
      vehiclePlate?: string;
      documents: string[];
    };

    // Common professional fields
    bankAccount?: {
      type: 'pix' | 'bank_transfer';
      pixKey?: string;
      bankName?: string;
      accountNumber?: string;
      agencyNumber?: string;
    };

    wallet: {
      balance: number;
      pendingBalance: number;
      transactions: WalletTransaction[];
    };
  };

  subscriptionStatus?: 'active' | 'inactive' | 'pending' | 'suspended';
  subscriptionPlan?: 'driver_basic' | 'security_professional' | 'air_taxi_pilot' | 'delivery_basic';
  subscriptionExpiry?: Date;
  stripeCustomerId?: string;

  // Verification
  verificationStatus: {
    email: boolean;
    phone: boolean;
    document: boolean;
    face: boolean;
    background: boolean;
    professional: boolean;
  };
}

export interface WalletTransaction {
  id: string;
  type: 'ride_payment' | 'withdrawal' | 'refund' | 'bonus';
  amount: number;
  status: 'pending' | 'completed' | 'failed';
  description: string;
  createdAt: Date;
  rideId?: string;
}

export interface PricingConfig {
  country: string;
  currency: string;
  services: {
    transport: {
      mobi_x: { basePrice: number; pricePerKm: number; pricePerMin: number; minPrice: number };
      mobi_confort: { basePrice: number; pricePerKm: number; pricePerMin: number; minPrice: number };
      mobi_premium: { basePrice: number; pricePerKm: number; pricePerMin: number; minPrice: number };
      mobi_familia: { basePrice: number; pricePerKm: number; pricePerMin: number; minPrice: number };
    };
    security: {
      pricePerHour: number;
      nightShiftMultiplier: number;
      highRiskMultiplier: number;
      minHours: number;
    };
    airTaxi: {
      pricePerKm: number;
      takeoffFee: number;
      perPassengerFee: number;
      minPrice: number;
    };
    delivery: {
      basePrice: number;
      pricePerKm: number;
      weightMultiplier: number;
      urgencyMultiplier: number;
    };
  };
  discountPercentage: number; // 10% global discount
}

export interface Chat {
  id: string;
  rideId: string;
  messages: Message[];
}

export interface Message {
  id: string;
  senderId: string;
  senderName: string;
  text: string;
  timestamp: Date;
}

export interface Location {
  lat: number;
  lng: number;
  heading?: number;
  speed?: number;
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  body: string;
  type: 'ride_request' | 'ride_accepted' | 'ride_completed' | 'payment' | 'general' | 'verification' | 'subscription';
  read: boolean;
  createdAt: Date;
  data?: any;
}
