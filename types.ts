export interface Message {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: Date;
  image?: string; // Data URL string
}

export interface Conversation {
  id: string;
  userId: string;
  title: string;
  preview: string;
  messages: Message[];
  updatedAt: Date;
}

export interface DoctorProfile {
  name: string;
  connections: number;
  qualifications: string[];
  school: string;
  avatarUrl: string;
}

export interface NewsItem {
  id: string;
  title: string;
  summary: string;
  category: string;
}

export type Theme = 'sky' | 'ocean' | 'lavender' | 'mint';