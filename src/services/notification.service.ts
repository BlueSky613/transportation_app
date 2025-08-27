import {
  collection,
  doc,
  addDoc,
  query,
  where,
  onSnapshot,
  orderBy,
  updateDoc,
  getDocs
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Notification } from '@/types';

export class NotificationService {
  // Create a notification
  async createNotification(notificationData: Omit<Notification, 'id' | 'createdAt' | 'read'>): Promise<void> {
    await addDoc(collection(db, 'notifications'), {
      ...notificationData,
      read: false,
      createdAt: new Date(),
    });
  }

  // Mark notification as read
  async markAsRead(notificationId: string): Promise<void> {
    await updateDoc(doc(db, 'notifications', notificationId), {
      read: true,
    });
  }

  // Mark all notifications as read
  async markAllAsRead(userId: string): Promise<void> {
    const q = query(
      collection(db, 'notifications'),
      where('userId', '==', userId),
      where('read', '==', false)
    );

    const snapshot = await getDocs(q);
    const updates = snapshot.docs.map(doc =>
      updateDoc(doc.ref, { read: true })
    );

    await Promise.all(updates);
  }

  // Subscribe to user notifications
  subscribeToNotifications(
    userId: string,
    onNotificationsUpdate: (notifications: Notification[]) => void
  ) {
    const q = query(
      collection(db, 'notifications'),
      where('userId', '==', userId),
      orderBy('createdAt', 'desc')
    );

    return onSnapshot(q, (snapshot) => {
      const notifications: Notification[] = [];
      snapshot.forEach((doc) => {
        notifications.push({ id: doc.id, ...doc.data() } as Notification);
      });
      onNotificationsUpdate(notifications);
    });
  }

  // Send ride request notification
  async notifyRideRequest(driverId: string, passengerName: string, pickup: string): Promise<void> {
    await this.createNotification({
      userId: driverId,
      title: 'Nova solicitação de corrida',
      body: `${passengerName} solicitou uma corrida de ${pickup}`,
      type: 'ride_request',
    });
  }

  // Send ride accepted notification
  async notifyRideAccepted(passengerId: string, driverName: string): Promise<void> {
    await this.createNotification({
      userId: passengerId,
      title: 'Corrida aceita',
      body: `${driverName} aceitou sua corrida`,
      type: 'ride_accepted',
    });
  }

  // Send ride completed notification
  async notifyRideCompleted(userId: string, price: number): Promise<void> {
    await this.createNotification({
      userId,
      title: 'Corrida concluída',
      body: `Sua corrida foi concluída. Valor: R$ ${price.toFixed(2)}`,
      type: 'ride_completed',
    });
  }

  // Send payment notification
  async notifyPayment(userId: string, amount: number, status: 'success' | 'failed'): Promise<void> {
    await this.createNotification({
      userId,
      title: status === 'success' ? 'Pagamento confirmado' : 'Pagamento falhou',
      body: status === 'success'
        ? `Pagamento de R$ ${amount.toFixed(2)} foi processado com sucesso`
        : `Falha ao processar pagamento de R$ ${amount.toFixed(2)}`,
      type: 'payment',
    });
  }
}

export const notificationService = new NotificationService();
