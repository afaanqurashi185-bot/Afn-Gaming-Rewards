
import React, { useState } from 'react';
import { Message, User, ADMIN_UIDS } from '../types';

interface MessagesProps {
  messages: Message[];
  user: User;
  setMessages: (updater: Message[] | ((prev: Message[]) => Message[])) => void;
  setView: (view: any) => void;
  openPrivateChat: (partnerUid: string) => void;
}

const Messages: React.FC<MessagesProps> = ({ messages, user, setMessages, openPrivateChat }) => {
  const userMessages = messages.filter(m => m.toUid === user.uid || m.fromUid === user.uid);

  const markRead = (id: string) => {
    setMessages(prev => (Array.isArray(prev) ? prev : []).map(m => m.id === id ? { ...m, read: true } : m));
  };

  const handleOpenConversation = (msg: Message) => {
    markRead(msg.id);
    const partnerUid = msg.fromUid === user.uid ? msg.toUid : msg.fromUid;
    openPrivateChat(partnerUid);
  };

  return (
    <div className="space-y-4 px-4">
      <h2 className="text-xl font-bold flex items-center gap-2 mb-4">
        <i className="fas fa-inbox text-cyan-500"></i> My Inbox
      </h2>
      
      {userMessages.length === 0 ? (
        <div className="glass rounded-2xl p-10 text-center text-cyan-900 italic">
          No private messages yet. Winners get contacted here!
        </div>
      ) : (
        userMessages.map(m => (
          <div 
            key={m.id} 
            onClick={() => handleOpenConversation(m)}
            className={`glass rounded-2xl p-4 border-l-4 transition-all cursor-pointer hover:bg-cyan-500/5 ${
              m.fromUid === user.uid 
              ? 'border-cyan-500/30 opacity-80' 
              : m.read ? 'border-cyan-900/40' : 'border-cyan-500 bg-cyan-500/10'
            }`}
          >
            <div className="flex justify-between items-start mb-2">
              <span className="text-[10px] font-black uppercase tracking-widest text-cyan-700">
                {m.fromUid === user.uid ? 'Sent to Admin' : 'Admin Message'}
              </span>
              <span className="text-[10px] text-cyan-900">{new Date(m.timestamp).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}</span>
            </div>
            <p className="text-sm leading-relaxed text-white truncate pr-4">{m.content}</p>
            <div className="mt-3 flex items-center gap-2">
              <span className="text-[10px] font-black text-cyan-400 uppercase tracking-tight flex items-center gap-1">
                <i className="fas fa-comment-dots"></i> Click to chat properly
              </span>
              {!m.read && m.toUid === user.uid && <span className="w-1.5 h-1.5 bg-cyan-500 rounded-full animate-pulse"></span>}
            </div>
          </div>
        ))
      )}
    </div>
  );
};

export default Messages;
