
import React, { useState, useEffect, useRef } from 'react';
import { User, Message } from '../types';

interface PrivateConversationProps {
  user: User;
  partnerUid: string;
  messages: Message[];
  setMessages: (updater: Message[] | ((prev: Message[]) => Message[])) => void;
  onBack: () => void;
  accounts: User[];
}

const PrivateConversation: React.FC<PrivateConversationProps> = ({ user, partnerUid, messages, setMessages, onBack, accounts }) => {
  const [msgInput, setMsgInput] = useState('');
  const [showCloseConfirm, setShowCloseConfirm] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const partner = accounts.find(u => u.uid === partnerUid);
  const partnerUsername = partner?.robloxUsername || 'Uplink Peer';

  const conversationMessages = messages
    .filter(m => 
      (m.fromUid === user.uid && m.toUid === partnerUid) || 
      (m.fromUid === partnerUid && m.toUid === user.uid)
    )
    .sort((a, b) => a.timestamp - b.timestamp);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [conversationMessages]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!msgInput.trim()) return;

    const newMsg: Message = {
      id: Math.random().toString(36).substring(2),
      fromUid: user.uid,
      toUid: partnerUid,
      content: msgInput.trim(),
      timestamp: Date.now(),
      read: false
    };

    setMessages(prev => [newMsg, ...(Array.isArray(prev) ? prev : [])]);
    setMsgInput('');
  };

  const handleTerminateSession = () => {
    setMessages(prev => {
      const current = Array.isArray(prev) ? prev : [];
      return current.filter(m => 
        !((m.fromUid === user.uid && m.toUid === partnerUid) || 
          (m.fromUid === partnerUid && m.toUid === user.uid))
      );
    });
    onBack();
  };

  return (
    <div className="flex flex-col h-[100dvh] bg-[#0B0F14] animate-slide-up">
      {showCloseConfirm && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 backdrop-blur-md p-6">
          <div className="w-full max-w-sm glass rounded-[2.5rem] p-8 text-center border-red-500/30 shadow-[0_0_50px_rgba(239,68,68,0.2)] animate-in zoom-in duration-200">
            <div className="w-16 h-16 bg-red-500/20 rounded-2xl flex items-center justify-center mx-auto mb-6 border border-red-500/40">
              <i className="fas fa-exclamation-triangle text-2xl text-red-500"></i>
            </div>
            <h2 className="text-xl font-black text-white mb-2 uppercase tracking-tighter">Terminate?</h2>
            <p className="text-red-900/60 text-xs mb-8 leading-relaxed px-4">Permanent channel closure. All logs for this uplink will be purged.</p>
            <div className="space-y-3">
              <button 
                onClick={handleTerminateSession} 
                className="w-full h-14 bg-red-600 text-white font-black rounded-xl shadow-lg active:scale-95 transition-all uppercase text-sm tracking-widest"
              >
                TERMINATE SESSION
              </button>
              <button 
                onClick={() => setShowCloseConfirm(false)} 
                className="w-full h-12 bg-cyan-950/20 text-cyan-600 font-bold rounded-xl border border-cyan-900/20 text-xs uppercase"
              >
                GO BACK
              </button>
            </div>
          </div>
        </div>
      )}

      <header className="px-6 py-5 glass border-b-0 rounded-b-[2rem] z-20 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button onClick={onBack} className="w-10 h-10 bg-cyan-950/40 text-cyan-400 rounded-xl flex items-center justify-center active:scale-90 transition-all">
            <i className="fas fa-chevron-left"></i>
          </button>
          <div>
            <h2 className="text-lg font-black text-white glow-cyan uppercase tracking-tighter">Private Uplink</h2>
            <p className="text-[10px] text-cyan-500 font-black uppercase tracking-widest flex items-center gap-2">
              <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></span>
              {partnerUsername}
            </p>
          </div>
        </div>
        
        {user.isAdmin && (
          <button 
            onClick={() => setShowCloseConfirm(true)}
            className="w-10 h-10 bg-red-500/10 text-red-500 border border-red-500/20 rounded-xl flex items-center justify-center active:scale-90 transition-all hover:bg-red-500 hover:text-white"
          >
            <i className="fas fa-power-off text-sm"></i>
          </button>
        )}
      </header>

      <div className="flex-1 overflow-y-auto custom-scroll p-4 space-y-4">
        {conversationMessages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center opacity-20 text-center px-10">
            <i className="fas fa-shield-halved text-5xl mb-6 text-cyan-900"></i>
            <p className="text-sm font-black uppercase tracking-widest text-cyan-900">Encrypted Bridge Active</p>
          </div>
        ) : (
          conversationMessages.map(m => {
            const isMe = m.fromUid === user.uid;
            return (
              <div key={m.id} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'} animate-in fade-in duration-300`}>
                <div className={`max-w-[85%] px-4 py-3 rounded-2xl text-sm ${
                  isMe 
                  ? 'cta-gradient text-white rounded-tr-none shadow-[0_10px_20px_rgba(34,197,94,0.15)]' 
                  : 'glass text-white border-cyan-900/30 rounded-tl-none'
                }`}>
                  {m.content}
                </div>
                <span className="text-[8px] text-cyan-950 font-bold mt-1 px-1">
                  {new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            );
          })
        )}
        <div ref={scrollRef} />
      </div>

      <div className="p-4 bg-black/40 backdrop-blur-xl border-t border-cyan-900/10">
        <form onSubmit={handleSend} className="flex gap-3">
          <input 
            value={msgInput}
            onChange={e => setMsgInput(e.target.value)}
            placeholder="Type your message..."
            className="flex-1 bg-black/60 border border-cyan-900/30 rounded-2xl px-6 py-4 text-sm text-white focus:ring-2 focus:ring-cyan-500 outline-none transition-all placeholder:text-cyan-950"
          />
          <button 
            type="submit" 
            className="w-14 h-14 cta-gradient rounded-2xl flex items-center justify-center text-white shadow-xl shadow-green-600/20 active:scale-95 transition-all"
          >
            <i className="fas fa-paper-plane"></i>
          </button>
        </form>
        <p className="text-center text-[8px] text-cyan-950 font-black uppercase tracking-[0.3em] mt-4">Data Persistence Active • Version 4.0.0</p>
      </div>
    </div>
  );
};

export default PrivateConversation;
