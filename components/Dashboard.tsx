
import React, { useState, useEffect } from 'react';
import { User, Giveaway, Message, ChatMessage, ADMIN_UIDS, View } from '../types';
import AdminPanel from './AdminPanel';
import Profile from './Profile';
import Messages from './Messages';
import Chat from './Chat';
import PrivateConversation from './PrivateConversation';

interface DashboardProps {
  user: User;
  setUser: (user: User | null) => void;
  accounts: User[];
  setAccounts: (updater: User[] | ((prev: User[]) => User[])) => void;
  giveaways: Giveaway[];
  setGiveaways: (updater: Giveaway[] | ((prev: Giveaway[]) => Giveaway[])) => void;
  messages: Message[];
  setMessages: (updater: Message[] | ((prev: Message[]) => Message[])) => void;
  chatHistory: ChatMessage[];
  setChatHistory: (updater: ChatMessage[] | ((prev: ChatMessage[]) => ChatMessage[])) => void;
  onLogout: () => void;
}

const Dashboard: React.FC<DashboardProps> = ({ 
  user, setUser, accounts, setAccounts, giveaways, setGiveaways, messages, setMessages, chatHistory, setChatHistory, onLogout 
}) => {
  const [currentView, setCurrentView] = useState<View>(View.REWARDS);
  const [selectedGiveaway, setSelectedGiveaway] = useState<Giveaway | null>(null);
  const [activePartnerUid, setActivePartnerUid] = useState<string | null>(null);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [logoutTimer, setLogoutTimer] = useState(3);
  const [showConfirmLogout, setShowConfirmLogout] = useState(false);
  
  const unreadCount = messages.filter(m => m.toUid === user.uid && !m.read).length;

  const activeGiveaways = giveaways.filter(g => {
    if (g.winnerAnnouncedAt) {
      const removalDelayMs = (g.removeAfterHrs || 2) * 60 * 60 * 1000;
      return (Date.now() - g.winnerAnnouncedAt) < removalDelayMs;
    }
    return true;
  });

  useEffect(() => {
    let interval: any;
    if (isLoggingOut && logoutTimer > 0) {
      interval = setInterval(() => {
        setLogoutTimer((prev) => prev - 1);
      }, 1000);
    } else if (logoutTimer === 0) {
      setShowConfirmLogout(true);
      setIsLoggingOut(false);
    }
    return () => clearInterval(interval);
  }, [isLoggingOut, logoutTimer]);

  const initiateLogout = () => {
    setIsLoggingOut(true);
    setLogoutTimer(3);
    setShowConfirmLogout(false);
  };

  const cancelLogout = () => {
    setIsLoggingOut(false);
    setShowConfirmLogout(false);
    setLogoutTimer(3);
  };

  const handleJoin = (g: Giveaway) => {
    if (g.entrants.includes(user.uid)) return;
    setSelectedGiveaway(g);
    setCurrentView(View.CONFIRM);
  };

  const finalizeJoin = () => {
    if (!selectedGiveaway) return;
    setGiveaways(prev => {
      const current = Array.isArray(prev) ? prev : [];
      return current.map(g => {
        if (g.id === selectedGiveaway.id) {
          return { ...g, entrants: [...g.entrants, user.uid] };
        }
        return g;
      });
    });
    setCurrentView(View.REWARDS);
    setSelectedGiveaway(null);
  };

  const openPrivateChat = (partnerUid: string) => {
    setActivePartnerUid(partnerUid);
    setCurrentView(View.PRIVATE_CONVO);
  };

  const renderView = () => {
    switch (currentView) {
      case View.CHAT: return <Chat user={user} chatHistory={chatHistory} setChatHistory={setChatHistory} />;
      case View.PROFILE: return <Profile user={user} setUser={setUser} setAccounts={setAccounts} />;
      case View.INBOX: return <Messages messages={messages} user={user} setMessages={setMessages} setView={setCurrentView} openPrivateChat={openPrivateChat} />;
      case View.ADMIN: return <AdminPanel giveaways={giveaways} setGiveaways={setGiveaways} accounts={accounts} setAccounts={setAccounts} setMessages={setMessages} user={user} openPrivateChat={openPrivateChat} messages={messages} chatHistory={chatHistory} />;
      case View.PRIVATE_CONVO: return <PrivateConversation user={user} partnerUid={activePartnerUid!} messages={messages} setMessages={setMessages} onBack={() => setCurrentView(user.isAdmin ? View.ADMIN : View.INBOX)} accounts={accounts} />;
      case View.CONFIRM:
        return (
          <div className="p-4 animate-slide-up">
            <div className="glass rounded-[2rem] p-8 text-center border-cyan-500/20 shadow-xl">
              <div className="w-16 h-16 bg-cyan-500/20 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <i className="fas fa-check-circle text-2xl text-cyan-400"></i>
              </div>
              <h2 className="text-xl font-bold mb-2">Confirm Entry?</h2>
              <p className="text-cyan-900/60 text-sm mb-8">You are about to join: <br/><span className="text-white font-bold">{selectedGiveaway?.title}</span></p>
              <button onClick={finalizeJoin} className="w-full h-14 cta-gradient rounded-xl font-black mb-3 text-white">CONFIRM ENTRY</button>
              <button onClick={() => setCurrentView(View.REWARDS)} className="w-full h-14 bg-cyan-950/20 text-cyan-500 rounded-xl font-bold border border-cyan-900/20">CANCEL</button>
            </div>
          </div>
        );
      default:
        return (
          <div className="p-4 space-y-4 animate-slide-up">
            <h2 className="text-xl font-black px-2 flex items-center gap-3">
              <i className="fas fa-sparkles text-cyan-400"></i> Active Drops
            </h2>
            {activeGiveaways.length === 0 ? (
              <div className="glass rounded-[2rem] p-12 text-center opacity-40 border-cyan-900/20">
                <i className="fas fa-clock text-2xl mb-3 block"></i>
                <p className="text-sm font-bold uppercase tracking-widest">No Drops Active</p>
              </div>
            ) : (
              activeGiveaways.map(g => (
                <div key={g.id} className="glass rounded-[2rem] p-6 cyber-card">
                  <div className="flex justify-between items-start mb-4">
                    <h3 className="font-black text-lg text-white glow-cyan">{g.title}</h3>
                    <span className="bg-cyan-600/10 text-cyan-500 text-[9px] font-black px-2 py-1 rounded-full uppercase border border-cyan-600/20">{g.entrants.length}/{g.maxPlayers} Slots</span>
                  </div>
                  <p className="text-cyan-100/60 text-xs mb-6 leading-relaxed">{g.description}</p>
                  {g.winner ? (
                    <div className="space-y-3">
                      <div className="bg-green-500/10 border border-green-500/20 p-4 rounded-xl flex items-center gap-3">
                        <i className="fas fa-trophy text-green-500"></i>
                        <p className="text-xs font-black text-green-400 uppercase">Winner Selected!</p>
                      </div>
                      {g.winner === user.uid && (
                        <button 
                          onClick={() => openPrivateChat(ADMIN_UIDS[0])}
                          className="w-full h-12 rounded-xl font-black text-xs accent-gradient text-white shadow-lg animate-pulse"
                        >
                          <i className="fas fa-comment-dots mr-2"></i> PRIVATE CHAT WITH ADMIN
                        </button>
                      )}
                    </div>
                  ) : (
                    <button 
                      disabled={g.entrants.includes(user.uid)} 
                      onClick={() => handleJoin(g)}
                      className={`w-full h-12 rounded-xl font-black text-xs transition-all ${g.entrants.includes(user.uid) ? 'bg-cyan-950/40 text-cyan-900 border border-cyan-900/30' : 'cta-gradient text-white'}`}
                    >
                      {g.entrants.includes(user.uid) ? 'ENTERED' : 'JOIN NOW'}
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        );
    }
  };

  return (
    <div className="flex flex-col h-[100dvh] w-full max-w-xl mx-auto overflow-hidden bg-[#0B0F14]">
      {(isLoggingOut || showConfirmLogout) && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/95 backdrop-blur-md p-6 animate-in fade-in duration-300">
          <div className="w-full max-w-sm glass rounded-[3rem] p-10 text-center border-cyan-600/30 shadow-[0_0_50px_rgba(34,211,238,0.2)]">
            {isLoggingOut ? (
              <>
                <div className="w-24 h-24 border-4 border-cyan-500 border-t-white rounded-full flex items-center justify-center mx-auto mb-8 animate-spin">
                  <span className="text-4xl font-black text-white animate-none">{logoutTimer}</span>
                </div>
                <h2 className="text-2xl font-black text-white uppercase tracking-tighter mb-4 glow-cyan">Securing Session...</h2>
                <p className="text-cyan-900 text-sm mb-8">Logging out in {logoutTimer} seconds...</p>
                <button onClick={cancelLogout} className="w-full py-4 bg-cyan-950/40 text-cyan-600 border border-cyan-900/30 font-bold rounded-2xl hover:bg-cyan-900/20 transition-all uppercase text-xs tracking-widest">Abort Logout</button>
              </>
            ) : (
              <>
                <div className="w-20 h-20 bg-cyan-600/20 rounded-3xl flex items-center justify-center mx-auto mb-8 border-2 border-cyan-600/50">
                  <i className="fas fa-power-off text-3xl text-cyan-500"></i>
                </div>
                <h2 className="text-2xl font-black text-white uppercase tracking-tighter mb-4 glow-cyan">Confirm Logout</h2>
                <p className="text-cyan-900/60 text-sm mb-8 px-4">Your session will be closed on this device. You will need your UID to re-login.</p>
                <div className="space-y-3">
                  <button onClick={onLogout} className="w-full py-5 bg-red-600 text-white font-black rounded-2xl shadow-xl shadow-red-600/30 hover:bg-red-500 transition-all uppercase tracking-tighter text-lg">LOGOUT NOW</button>
                  <button onClick={cancelLogout} className="w-full py-4 text-cyan-900 font-bold hover:text-cyan-600 transition-all uppercase text-xs tracking-widest">Go Back</button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {currentView !== View.PRIVATE_CONVO && (
        <header className="px-6 py-5 flex items-center justify-between glass border-b-0 rounded-b-[2rem] z-20">
          <div className="flex items-center gap-3">
            <div>
              <h1 className="text-xl font-black italic text-white">AFN <span className="text-cyan-400 glow-cyan">REWARDS</span></h1>
              <div className="flex items-center gap-2 mt-1">
                <p className="text-[9px] font-bold text-cyan-900 uppercase tracking-widest">User: {user.robloxUsername}</p>
                <div className="w-1 h-1 bg-green-500 rounded-full animate-pulse shadow-[0_0_5px_rgba(34,197,94,0.8)]"></div>
                <span className="text-[7px] text-green-500 font-black uppercase tracking-widest">Local Save Active</span>
              </div>
            </div>
          </div>
          <div className="flex gap-2">
            {user.isAdmin && (
              <button onClick={() => setCurrentView(View.ADMIN)} className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${currentView === View.ADMIN ? 'bg-cyan-500 text-white shadow-[0_0_15px_rgba(34,211,238,0.4)]' : 'bg-cyan-950/40 text-cyan-500'}`}>
                <i className="fas fa-shield-alt"></i>
              </button>
            )}
            <button onClick={() => setCurrentView(View.INBOX)} className={`w-10 h-10 rounded-xl flex items-center justify-center relative transition-all ${currentView === View.INBOX ? 'bg-cyan-500 text-white shadow-[0_0_15px_rgba(34,211,238,0.4)]' : 'bg-cyan-950/40 text-cyan-500'}`}>
              <i className="fas fa-bell"></i>
              {unreadCount > 0 && <span className="absolute -top-1 -right-1 w-4 h-4 bg-white rounded-full border-2 border-black text-[8px] flex items-center justify-center font-bold text-cyan-600">{unreadCount}</span>}
            </button>
          </div>
        </header>
      )}

      <main className={`flex-1 overflow-y-auto custom-scroll ${currentView === View.PRIVATE_CONVO ? 'pb-0' : 'pb-24 pt-4'}`}>
        {renderView()}
      </main>

      {currentView !== View.PRIVATE_CONVO && (
        <footer className="fixed bottom-0 left-0 right-0 p-4 z-50">
          <div className="max-w-xl mx-auto glass rounded-[2rem] p-2 flex gap-1 shadow-2xl border border-cyan-900/30">
            <button onClick={() => setCurrentView(View.REWARDS)} className={`flex-1 h-14 rounded-2xl flex flex-col items-center justify-center transition-all ${currentView === View.REWARDS ? 'bg-cyan-600 text-white shadow-lg' : 'text-cyan-900'}`}>
              <i className="fas fa-gift text-sm mb-1"></i>
              <span className="text-[9px] font-black uppercase">Drops</span>
            </button>
            <button onClick={() => setCurrentView(View.CHAT)} className={`flex-1 h-14 rounded-2xl flex flex-col items-center justify-center transition-all ${currentView === View.CHAT ? 'bg-cyan-600 text-white shadow-lg' : 'text-cyan-900'}`}>
              <i className="fas fa-comment text-sm mb-1"></i>
              <span className="text-[9px] font-black uppercase">Chat</span>
            </button>
            <button onClick={() => setCurrentView(View.PROFILE)} className={`flex-1 h-14 rounded-2xl flex flex-col items-center justify-center transition-all ${currentView === View.PROFILE ? 'bg-cyan-600 text-white shadow-lg' : 'text-cyan-900'}`}>
              <i className="fas fa-user text-sm mb-1"></i>
              <span className="text-[9px] font-black uppercase">Profile</span>
            </button>
            <div className="w-[1px] h-8 bg-cyan-900/20 self-center mx-1"></div>
            <button onClick={initiateLogout} className="w-14 h-14 rounded-2xl flex items-center justify-center text-red-500 hover:bg-red-500/10 transition-all">
              <i className="fas fa-power-off"></i>
            </button>
          </div>
        </footer>
      )}
    </div>
  );
};

export default Dashboard;
