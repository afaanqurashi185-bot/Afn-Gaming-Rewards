
export interface User {
  uid: string;
  robloxUsername: string;
  password?: string;
  activeTime: string;
  lastLogin: number;
  displayName: string;
  lastDisplayNameChange: number;
  isAdmin: boolean;
  isBanned?: boolean;
  deviceId: string;
}

export interface Giveaway {
  id: string;
  title: string;
  description: string;
  maxPlayers: number;
  endTime: number;
  entrants: string[]; 
  winner?: string; 
  winnerAnnouncedAt?: number;
  removeAfterHrs?: number;
}

export interface Message {
  id: string;
  fromUid: string;
  toUid: string;
  content: string;
  timestamp: number;
  read: boolean;
}

export interface ChatMessage {
  id: string;
  uid: string;
  username: string;
  content: string;
  timestamp: number;
}

export interface AppNotification {
  id: string;
  type: 'message' | 'reward' | 'info';
  title: string;
  message: string;
  action?: () => void;
}

export enum View {
  REWARDS,
  ADMIN,
  PROFILE,
  INBOX,
  CHAT,
  CONFIRM,
  PRIVATE_CONVO
}

export const ADMIN_UIDS = ['932193'];
