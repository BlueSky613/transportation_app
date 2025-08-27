import {
  collection,
  doc,
  addDoc,
  updateDoc,
  query,
  where,
  onSnapshot,
  orderBy,
  getDocs,
  getDoc
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Ride } from '@/types';

export class RideService {
  // Create a new ride request
  async createRide(rideData: Omit<Ride, 'id' | 'createdAt'>): Promise<string> {
    const docRef = await addDoc(collection(db, 'rides'), {
      ...rideData,
      createdAt: new Date(),
    });
    return docRef.id;
  }

  // Accept a ride (for drivers)
  async acceptRide(rideId: string, driverId: string, driverName: string): Promise<void> {
    await updateDoc(doc(db, 'rides', rideId), {
      driverId,
      driverName,
      status: 'accepted',
      acceptedAt: new Date(),
    });
  }

  // Start a ride
  async startRide(rideId: string): Promise<void> {
    await updateDoc(doc(db, 'rides', rideId), {
      status: 'in_progress',
      startedAt: new Date(),
    });
  }

  // Complete a ride
  async completeRide(rideId: string): Promise<void> {
    await updateDoc(doc(db, 'rides', rideId), {
      status: 'completed',
      completedAt: new Date(),
    });
  }

  // Cancel a ride
  async cancelRide(rideId: string): Promise<void> {
    await updateDoc(doc(db, 'rides', rideId), {
      status: 'cancelled',
    });
  }

  // Rate a ride
  async rateRide(rideId: string, rating: number, feedback?: string): Promise<void> {
    await updateDoc(doc(db, 'rides', rideId), {
      rating,
      feedback,
    });
  }

  // Subscribe to available rides (for drivers)
  subscribeToAvailableRides(
    rideType: 'standard' | 'security' | 'air_taxi' | 'mobi_air',
    onRidesUpdate: (rides: Ride[]) => void
  ) {
    const q = query(
      collection(db, 'rides'),
      where('status', '==', 'pending'),
      where('rideType', '==', rideType),
      orderBy('createdAt', 'desc')
    );

    return onSnapshot(q, (snapshot) => {
      const rides: Ride[] = [];
      snapshot.forEach((doc) => {
        rides.push({ id: doc.id, ...doc.data() } as Ride);
      });
      console.log(rides.length)
      onRidesUpdate(rides);
    });
  }

  // Subscribe to user's rides
  subscribeToUserRides(
    userId: string,
    userType: 'passenger' | 'driver',
    onRidesUpdate: (rides: Ride[]) => void
  ) {
    const field = userType === 'passenger' ? 'passengerId' : 'driverId';
    const q = query(
      collection(db, 'rides'),
      where(field, '==', userId),
      orderBy('createdAt', 'desc')
    );

    return onSnapshot(q, (snapshot) => {
      const rides: Ride[] = [];
      snapshot.forEach((doc) => {
        rides.push({ id: doc.id, ...doc.data() } as Ride);
      });
      onRidesUpdate(rides);
    });
  }

  // Subscribe to a specific ride
  subscribeToRide(rideId: string, onRideUpdate: (ride: Ride) => void) {
    return onSnapshot(doc(db, 'rides', rideId), (doc) => {
      if (doc.exists()) {
        onRideUpdate({ id: doc.id, ...doc.data() } as Ride);
      }
    });
  }

  // Get ride history
  async getRideHistory(userId: string, userType: 'passenger' | 'driver'): Promise<Ride[]> {
    const field = userType === 'passenger' ? 'passengerId' : 'driverId';
    const q = query(
      collection(db, 'rides'),
      where(field, '==', userId),
      where('status', '==', 'completed'),
      orderBy('completedAt', 'desc')
    );

    const snapshot = await getDocs(q);
    const rides: Ride[] = [];
    snapshot.forEach((doc) => {
      rides.push({ id: doc.id, ...doc.data() } as Ride);
    });
    return rides;
  }

  // Get ride statistics
  async getRideStats(userId: string, userType: 'passenger' | 'driver') {
    const rides = await this.getRideHistory(userId, userType);

    const totalRides = rides.length;
    const totalDistance = rides.reduce((sum, ride) => sum + ride.distance, 0);
    const totalSpent = rides.reduce((sum, ride) => sum + ride.price, 0);
    const averageRating = rides.filter(r => r.rating).reduce((sum, ride) => sum + (ride.rating || 0), 0) / rides.filter(r => r.rating).length || 0;

    return {
      totalRides,
      totalDistance: Math.round(totalDistance * 10) / 10,
      totalSpent: Math.round(totalSpent * 100) / 100,
      averageRating: Math.round(averageRating * 10) / 10,
    };
  }
}

export const rideService = new RideService();
