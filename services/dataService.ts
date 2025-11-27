import { initializeApp } from "firebase/app";
import { getFirestore, collection, addDoc, query, where, orderBy, getDocs, Timestamp, doc, setDoc } from "firebase/firestore";
import { Conversation, Message } from "../types";

// NOTE: Replace with your actual Firebase config
const firebaseConfig = {
  apiKey: process.env.FIREBASE_API_KEY,
  authDomain: "medassist-ai.firebaseapp.com",
  projectId: "medassist-ai",
  storageBucket: "medassist-ai.appspot.com",
  messagingSenderId: "00000000000",
  appId: "1:00000000000:web:0000000000000"
};

let db: any = null;
const useLocalStorage = !process.env.FIREBASE_API_KEY; // Fallback if no key provided

// Initialize Firebase only if config is present (simulated)
if (!useLocalStorage) {
  try {
    const app = initializeApp(firebaseConfig);
    db = getFirestore(app);
  } catch (e) {
    console.warn("Firebase initialization failed, falling back to local storage", e);
  }
}

const LOCAL_STORAGE_KEY = 'medassist_conversations';
const MOCK_USER_ID = 'dr_mercer_123';

export const getUserId = () => MOCK_USER_ID;

export const saveConversation = async (conversation: Conversation): Promise<void> => {
  if (useLocalStorage || !db) {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
    const conversations: Conversation[] = saved ? JSON.parse(saved) : [];
    
    const index = conversations.findIndex(c => c.id === conversation.id);
    if (index >= 0) {
      conversations[index] = conversation;
    } else {
      conversations.push(conversation);
    }
    
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(conversations));
    return;
  }

  // Firestore Implementation
  try {
    const docRef = doc(db, "conversations", conversation.id);
    await setDoc(docRef, {
      ...conversation,
      updatedAt: Timestamp.fromDate(conversation.updatedAt),
      // Flatten messages or store as subcollection depending on size/needs
      // For simplicity in this demo, storing as array field
      messages: conversation.messages.map(m => ({
        ...m,
        timestamp: Timestamp.fromDate(m.timestamp)
      }))
    });
  } catch (error) {
    console.error("Error saving to Firestore:", error);
  }
};

export const getHistory = async (userId: string): Promise<Conversation[]> => {
  if (useLocalStorage || !db) {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!saved) return [];
    const conversations: any[] = JSON.parse(saved);
    return conversations
      .filter(c => c.userId === userId)
      .map(c => ({
        ...c,
        updatedAt: new Date(c.updatedAt),
        messages: c.messages.map((m: any) => ({
          ...m,
          timestamp: new Date(m.timestamp)
        }))
      }))
      .sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime());
  }

  // Firestore Implementation
  try {
    const q = query(
      collection(db, "conversations"), 
      where("userId", "==", userId),
      orderBy("updatedAt", "desc")
    );
    
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => {
      const data = doc.data();
      return {
        id: doc.id,
        userId: data.userId,
        title: data.title,
        preview: data.preview,
        messages: data.messages.map((m: any) => ({
          ...m,
          timestamp: m.timestamp.toDate()
        })),
        updatedAt: data.updatedAt.toDate()
      } as Conversation;
    });
  } catch (error) {
    console.error("Error fetching history:", error);
    return [];
  }
};
