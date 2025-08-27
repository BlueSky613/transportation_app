import {
  collection,
  doc,
  addDoc,
  query,
  where,
  onSnapshot,
  orderBy,
  updateDoc,
  arrayUnion,
  getDocs
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Message, Chat } from '@/types';

export class ChatService {
  // Create or get chat for a ride
  async getOrCreateChat(rideId: string): Promise<string> {
    const q = query(collection(db, 'chats'), where('rideId', '==', rideId));
    const snapshot = await getDocs(q);

    if (!snapshot.empty) {
      return snapshot.docs[0].id;
    }

    // Create new chat
    const docRef = await addDoc(collection(db, 'chats'), {
      rideId,
      messages: [],
      createdAt: new Date(),
    });

    return docRef.id;
  }

  // Send a message
  async sendMessage(
    chatId: string,
    senderId: string,
    senderName: string,
    text: string
  ): Promise<void> {
    const message: Message = {
      id: Date.now().toString(),
      senderId,
      senderName,
      text,
      timestamp: new Date(),
    };

    await updateDoc(doc(db, 'chats', chatId), {
      messages: arrayUnion(message),
      lastMessage: text,
      lastMessageAt: new Date(),
    });
  }

  // Subscribe to chat messages
  subscribeToChat(chatId: string, onMessagesUpdate: (messages: Message[]) => void) {
    return onSnapshot(doc(db, 'chats', chatId), (doc) => {
      if (doc.exists()) {
        const data = doc.data();
        onMessagesUpdate(data.messages || []);
      }
    });
  }

  // Mark messages as read
  async markAsRead(chatId: string, userId: string): Promise<void> {
    await updateDoc(doc(db, 'chats', chatId), {
      [`readBy.${userId}`]: new Date(),
    });
  }
}

export const chatService = new ChatService();
