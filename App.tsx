
import React, { useState, useEffect } from 'react';
import { User, Giveaway, Message, ChatMessage, ADMIN_UIDS } from './types';
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import LoadingScreen from './components/LoadingScreen';

const KEYS = {
  USER: 'AFN_V5_SESSION',
  ACCOUNTS: 'AFN_V5_ACCOUNTS',
  GIVEAWAYS: 'AFN_V5_GIVEAWAYS',
  MESSAGES: 'AFN_V5_MESSAGES',
  CHAT: 'AFN_V5_CHAT',
  DEVICE: 'AFN_V5_DEVICE'
};

const App: React.FC = () => {
  const [loading, setLoading] = useState<boolean>(true);

  // Synchronous initialization from localStorage
  const [accounts, setAccounts] = useState<User[]>(() => {
    const saved = localStorage.getItem(KEYS.ACCOUNTS);
    return saved ? JSON.parse(saved) : [];
  });

  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem(KEYS.USER);
    return saved ? JSON.parse(saved) : null;
  });

  const [giveaways, setGiveaways] = useState<Giveaway[]>(() => {
    const saved = localStorage.getItem(KEYS.GIVEAWAYS);
    return saved ? JSON.parse(saved) : [];
  });

  const [messages, setMessages] = useState<Message[]>(() => {
    const saved = localStorage.getItem(KEYS.MESSAGES);
    return saved ? JSON.parse(saved) : [];
  });

  const [chatHistory, setChatHistory] = useState<ChatMessage[]>(() => {
    const saved = localStorage.getItem(KEYS.CHAT);
    return saved ? JSON.parse(saved) : [];
  });

  // Global Persistence Watchers
  useEffect(() => {
    localStorage.setItem(KEYS.ACCOUNTS, JSON.stringify(accounts));
  }, [accounts]);

  useEffect(() => {
    if (user) {
      localStorage.setItem(KEYS.USER, JSON.stringify(user));
      // Atomically sync session changes back to accounts
      setAccounts(prev => prev.map(u => u.uid === user.uid ? user : u));
    } else {
      localStorage.removeItem(KEYS.USER);
    }
  }, [user]);

  useEffect(() => {
    localStorage.setItem(KEYS.GIVEAWAYS, JSON.stringify(giveaways));
  }, [giveaways]);

  useEffect(() => {
    localStorage.setItem(KEYS.MESSAGES, JSON.stringify(messages));
  }, [messages]);

  useEffect(() => {
    localStorage.setItem(KEYS.CHAT, JSON.stringify(chatHistory));
  }, [chatHistory]);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 1500);
    return () => clearTimeout(timer);
  }, []);

  const handleAuth = (mode: 'login' | 'signup', identity: string, pass: string): { success: boolean; error?: string } => {
    const cleanId = identity.trim();
    const deviceId = localStorage.getItem(KEYS.DEVICE) || Math.random().toString(36).substring(7);
    localStorage.setItem(KEYS.DEVICE, deviceId);

    if (mode === 'signup') {
      const exists = accounts.find(u => u.robloxUsername.toLowerCase() === cleanId.toLowerCase());
      if (exists) return { success: false, error: 'Username already taken' };

      const isFirst = accounts.length === 0;
      const uid = isFirst ? '932193' : Math.floor(100000 + Math.random() * 800000).toString();
      
      const newUser: User = {
        uid,
        robloxUsername: cleanId,
        password: pass,
        activeTime: '0h 0m',
        lastLogin: Date.now(),
        displayName: cleanId,
        lastDisplayNameChange: 0,
        isAdmin: ADMIN_UIDS.includes(uid),
        isBanned: false,
        deviceId
      };

      setAccounts(prev => [...prev, newUser]);
      setUser(newUser);
      return { success: true };
    } else {
      // Login by Username OR UID
      const account = accounts.find(u => 
        u.robloxUsername.toLowerCase() === cleanId.toLowerCase() || 
        u.uid === cleanId
      );

      if (!account) return { success: false, error: 'Account not found' };
      if (account.password !== pass) return { success: false, error: 'Incorrect password' };
      if (account.isBanned) return { success: false, error: 'Access Denied: Banned' };

      const updatedAccount = { ...account, lastLogin: Date.now() };
      setUser(updatedAccount);
      return { success: true };
    }
  };

  if (loading) return <LoadingScreen message="Syncing Local Database" />;
  if (!user) return <Login onAuth={handleAuth} />;

  return (
    <Dashboard 
      user={user} 
      setUser={setUser}
      accounts={accounts}
      setAccounts={setAccounts}
      giveaways={giveaways}
      setGiveaways={setGiveaways}
      messages={messages}
      setMessages={setMessages}
      chatHistory={chatHistory}
      setChatHistory={setChatHistory}
      onLogout={() => setUser(null)}
    />
  );
};

export default App;
