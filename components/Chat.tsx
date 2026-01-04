
import React, { useState, useEffect, useRef } from 'react';
import { User, ChatMessage } from '../types';

interface ChatProps {
  user: User;
  chatHistory: ChatMessage[];
  setChatHistory: (updater: (prev: ChatMessage[]) => ChatMessage[]) => void;
}

const Chat: React.FC<ChatProps> = ({ user, chatHistory, setChatHistory }) => {
  const [msg, setMsg] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [chatHistory]);

  const send = (e: React.FormEvent) => {
    e.preventDefault();
    if (!msg.trim()) return;
    const c: ChatMessage = {
      id: Math.random().toString(36).substring(2),
      uid: user.uid,
      username: user.displayName,
      content: msg.trim(),
      timestamp: Date.now()
    };
    setChatHistory(prev => [...prev, c].slice(-50));
    setMsg('');
  };

  return (
    <div className="flex flex-col h-full animate-slide-up px-4">
      <div className="flex-1 overflow-y-auto custom-scroll space-y-4 pb-4 pr-1">
        {chatHistory.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center opacity-30 text-center">
             <i className="fas fa-comments text-4xl mb-4 text-cyan-900"></i>
             <p className="text-xs font-black uppercase tracking-widest text-cyan-900">Global Chat Empty</p>
          </div>
        ) : (
          chatHistory.map(c => {
            const isMe = c.uid === user.uid;
            return (
              <div key={c.id} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                <div className="flex items-center gap-2 mb-1 px-1">
                   <span className={`text-[9px] font-black uppercase ${isMe ? 'text-cyan-400' : 'text-cyan-800'}`}>{c.username}</span>
                   <span className="text-[8px] text-cyan-950 font-bold">{new Date(c.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                </div>
                <div className={`max-w-[85%] px-4 py-2.5 rounded-2xl text-sm ${isMe ? 'accent-gradient text-white rounded-tr-none shadow-[0_0_15px_rgba(34,211,238,0.2)]' : 'glass text-cyan-50 border-cyan-900/30 rounded-tl-none'}`}>
                  {c.content}
                </div>
              </div>
            );
          })
        )}
        <div ref={scrollRef} />
      </div>

      <form onSubmit={send} className="py-4 mt-auto">
        <div className="flex gap-2 bg-black/60 p-2 rounded-[1.5rem] border border-cyan-900/30 backdrop-blur-xl">
           <input 
             value={msg} 
             onChange={e => setMsg(e.target.value)}
             placeholder="Message..." 
             className="flex-1 bg-transparent border-none px-4 text-sm text-white focus:outline-none placeholder:text-cyan-950" 
           />
           <button type="submit" className="w-12 h-12 accent-gradient rounded-xl flex items-center justify-center shadow-lg shadow-cyan-600/20 active:scale-95 transition-all text-white">
             <i className="fas fa-paper-plane text-xs"></i>
           </button>
        </div>
      </form>
    </div>
  );
};

export default Chat;
