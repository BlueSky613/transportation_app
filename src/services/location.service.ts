import { doc, updateDoc, onSnapshot, getDoc, setDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Location } from '@/types';

export class LocationService {
  private watchId: number | null = null;
  private unsubscribe: (() => void) | null = null;

  // Start tracking driver location
  startTracking(driverId: string, onError?: (error: GeolocationPositionError) => void) {
    if ('geolocation' in navigator) {
      this.watchId = navigator.geolocation.watchPosition(
        async (position) => {
          const location: Location = {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
            // heading: position.coords.heading || undefined,
            // speed: position.coords.speed || undefined,
            heading: position.coords.heading || -1,
            speed: position.coords.speed || -1
          };

          // Update driver location in Firestore
          const userDoc = await getDoc(doc(db, 'drivers', driverId))
          if (!userDoc.exists()) {
            await setDoc(doc(db, 'drivers', driverId), {
            currentLocation: location,
            lastUpdated: new Date(),
          })
          } else {
          await updateDoc(doc(db, 'drivers', driverId), {
            currentLocation: location,
            lastUpdated: new Date(),
          });}
        },
        (error) => {
          console.error('Location error:', error);
          onError?.(error);
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 0,
        }
      );
    }
  }

  // Stop tracking
  stopTracking() {
    if (this.watchId !== null) {
      navigator.geolocation.clearWatch(this.watchId);
      this.watchId = null;
    }
    if (this.unsubscribe) {
      this.unsubscribe();
      this.unsubscribe = null;
    }
  }

  // Subscribe to driver location updates
  subscribeToDriverLocation(
    driverId: string,
    onLocationUpdate: (location: Location) => void
  ) {
    const driverRef = doc(db, 'drivers', driverId);

    this.unsubscribe = onSnapshot(driverRef, (doc) => {
      const data = doc.data();
      if (data?.currentLocation) {
        onLocationUpdate(data.currentLocation);
      }
    });
  }

  // Calculate distance between two points (in km)
  calculateDistance(from: Location, to: Location): number {
    const R = 6371; // Earth's radius in km
    const dLat = this.toRad(to.lat - from.lat);
    const dLon = this.toRad(to.lng - from.lng);
    const lat1 = this.toRad(from.lat);
    const lat2 = this.toRad(to.lat);

    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.sin(dLon/2) * Math.sin(dLon/2) * Math.cos(lat1) * Math.cos(lat2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));

    return R * c;
  }

  // Estimate price based on distance and ride type
  estimatePrice(distance: number, rideType: 'standard' | 'security' | 'air_taxi'): number {
    const basePrices = {
      standard: 5,      // R$ 5 base
      security: 20,     // R$ 20 base
      air_taxi: 200,    // R$ 200 base
    };

    const perKmPrices = {
      standard: 2,      // R$ 2/km
      security: 5,      // R$ 5/km
      air_taxi: 50,     // R$ 50/km
    };

    return basePrices[rideType] + (distance * perKmPrices[rideType]);
  }

  private toRad(value: number): number {
    return value * Math.PI / 180;
  }
}

export const locationService = new LocationService();
