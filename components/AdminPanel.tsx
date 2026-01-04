
import React, { useState, useRef } from 'react';
import { Giveaway, Message, User, ADMIN_UIDS, ChatMessage } from '../types';

interface AdminPanelProps {
  giveaways: Giveaway[];
  setGiveaways: (updater: Giveaway[] | ((prev: Giveaway[]) => Giveaway[])) => void;
  accounts: User[];
  setAccounts: (updater: User[] | ((prev: User[]) => User[])) => void;
  setMessages: (updater: Message[] | ((prev: Message[]) => Message[])) => void;
  user: User;
  openPrivateChat: (partnerUid: string) => void;
  messages: Message[];
  chatHistory: ChatMessage[];
}

const AdminPanel: React.FC<AdminPanelProps> = ({ 
  giveaways, setGiveaways, accounts, setAccounts, setMessages, user, openPrivateChat, messages, chatHistory 
}) => {
  const [activeTab, setActiveTab] = useState<'DROPS' | 'MOD' | 'SYSTEM'>('DROPS');
  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');
  const [maxP, setMaxP] = useState('100');
  const [removeHrs, setRemoveHrs] = useState('2');
  const [viewEntrantsFor, setViewEntrantsFor] = useState<Giveaway | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const createDrop = () => {
    if (!title || !desc) return;
    const g: Giveaway = {
      id: Math.random().toString(36).substring(2),
      title,
      description: desc,
      maxPlayers: parseInt(maxP),
      endTime: Date.now() + 3600000,
      entrants: [],
      removeAfterHrs: parseFloat(removeHrs) || 2
    };
    setGiveaways(prev => [g, ...(Array.isArray(prev) ? prev : [])]);
    setTitle(''); setDesc('');
    alert("Reward Drop Published!");
  };

  const pickWinner = (giveawayId: string, manualUid?: string) => {
    setGiveaways(prev => {
      const current = Array.isArray(prev) ? prev : [];
      return current.map(g => {
        if (g.id === giveawayId && g.entrants.length > 0 && !g.winner) {
          const winner = manualUid || g.entrants[Math.floor(Math.random() * g.entrants.length)];
          return { ...g, winner, winnerAnnouncedAt: Date.now() };
        }
        return g;
      });
    });
    setViewEntrantsFor(null);
  };

  const toggleBan = (uid: string) => {
    setAccounts(prev => prev.map(u => u.uid === uid ? { ...u, isBanned: !u.isBanned } : u));
  };

  const deleteDrop = (id: string) => {
    if(confirm("Delete giveaway?")) {
      setGiveaways(prev => {
        const current = Array.isArray(prev) ? prev : [];
        return current.filter(g => g.id !== id);
      });
    }
  };

  const getUsername = (uid: string) => {
    return accounts.find(u => u.uid === uid)?.robloxUsername || "Unknown User";
  };

  const downloadBackup = () => {
    const fullState = {
      accounts,
      giveaways,
      messages,
      chatHistory,
      exportTimestamp: Date.now(),
      version: '4.0.0'
    };
    const blob = new Blob([JSON.stringify(fullState, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `afn_backup_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = JSON.parse(event.target?.result as string);
        if (data.accounts && data.giveaways) {
          if (confirm("This will overwrite your current app data with the backup file. Proceed?")) {
            setAccounts(data.accounts);
            setGiveaways(data.giveaways);
            setMessages(data.messages || []);
            // Chat history is updated via App component context usually, 
            // but for simplicity here we assume the setters trigger storage updates.
            alert("System restored successfully!");
            window.location.reload(); // Reload to sync all session states
          }
        } else {
          alert("Invalid backup file format.");
        }
      } catch (err) {
        alert("Failed to parse backup file.");
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="p-4 space-y-6">
      <div className="bg-cyan-950/20 p-1 rounded-2xl flex border border-cyan-900/30 overflow-x-auto">
        <button onClick={() => setActiveTab('DROPS')} className={`flex-1 py-3 px-4 rounded-xl text-[10px] font-black uppercase transition-all whitespace-nowrap ${activeTab === 'DROPS' ? 'bg-cyan-500 text-white shadow-[0_0_15px_rgba(34,211,238,0.3)]' : 'text-cyan-900'}`}>Rewards</button>
        <button onClick={() => setActiveTab('MOD')} className={`flex-1 py-3 px-4 rounded-xl text-[10px] font-black uppercase transition-all whitespace-nowrap ${activeTab === 'MOD' ? 'bg-cyan-800 text-white shadow-[0_0_15px_rgba(34,211,238,0.3)]' : 'text-cyan-900'}`}>Moderation</button>
        <button onClick={() => setActiveTab('SYSTEM')} className={`flex-1 py-3 px-4 rounded-xl text-[10px] font-black uppercase transition-all whitespace-nowrap ${activeTab === 'SYSTEM' ? 'bg-cyan-950 text-white shadow-[0_0_15px_rgba(34,211,238,0.3)]' : 'text-cyan-900'}`}>Data</button>
      </div>

      {activeTab === 'DROPS' && (
        <div className="space-y-6">
          <div className="glass rounded-3xl p-6 space-y-4 border-cyan-500/20">
             <h3 className="text-sm font-black text-cyan-400 uppercase tracking-widest glow-cyan">Post New Reward</h3>
             <input placeholder="Item Title" value={title} onChange={e => setTitle(e.target.value)} className="w-full h-12 rounded-xl px-4 text-sm text-white outline-none" />
             <textarea placeholder="Reward description..." value={desc} onChange={e => setDesc(e.target.value)} className="w-full h-24 rounded-xl p-4 text-sm text-white outline-none" />
             
             <div className="flex gap-2">
                <input type="number" placeholder="Max Slots" value={maxP} onChange={e => setMaxP(e.target.value)} className="flex-1 h-12 rounded-xl px-4 text-sm text-white outline-none" />
                <div className="flex-1 relative">
                  <input type="number" placeholder="Hide Delay (Hrs)" value={removeHrs} onChange={e => setRemoveHrs(e.target.value)} className="w-full h-12 rounded-xl px-4 text-sm text-white outline-none" />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[8px] font-black text-cyan-800">HRS</span>
                </div>
             </div>
             
             <button onClick={createDrop} className="w-full h-14 cta-gradient rounded-xl font-black shadow-lg text-white">DROP REWARD NOW</button>
          </div>

          <div className="space-y-3 pb-8">
             <h3 className="text-[10px] font-black text-cyan-900 uppercase px-2 tracking-widest">Manage Hosted Drops</h3>
             {giveaways.map(g => (
               <div key={g.id} className="glass rounded-2xl p-4 flex flex-col gap-3 border-cyan-900/20">
                  <div className="flex justify-between items-center">
                    <div>
                       <p className="font-bold text-sm text-white">{g.title}</p>
                       <p className="text-[10px] text-cyan-800 font-black">{g.entrants.length} Enrolled • Auto-hide: {g.removeAfterHrs || 2}h</p>
                    </div>
                    <div className="flex gap-2">
                      <button onClick={() => deleteDrop(g.id)} className="w-10 h-10 rounded-lg bg-red-500/10 text-red-500 flex items-center justify-center border border-red-500/20">
                        <i className="fas fa-trash-alt text-xs"></i>
                      </button>
                    </div>
                  </div>
                  {!g.winner ? (
                    <div className="flex gap-2">
                      <button onClick={() => pickWinner(g.id)} className="flex-1 h-10 bg-cyan-600 text-white rounded-lg text-[10px] font-black uppercase tracking-tight shadow-md">Pick Random</button>
                      <button onClick={() => setViewEntrantsFor(g)} className="flex-1 h-10 bg-cyan-800 text-white rounded-lg text-[10px] font-black uppercase tracking-tight shadow-md">Pick User</button>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <div className="bg-cyan-600/10 p-2 rounded-lg text-center border border-cyan-600/20">
                        <p className="text-[9px] font-black text-cyan-400 uppercase tracking-widest">Winner: {getUsername(g.winner)}</p>
                      </div>
                      <button 
                        onClick={() => openPrivateChat(g.winner!)}
                        className="w-full h-10 bg-green-600/20 text-green-400 border border-green-600/30 rounded-lg text-[10px] font-black uppercase tracking-tight flex items-center justify-center gap-2"
                      >
                        <i className="fas fa-comment-alt"></i> OPEN SECURE UPLINK
                      </button>
                    </div>
                  )}
               </div>
             ))}
          </div>
        </div>
      )}

      {activeTab === 'MOD' && (
        <div className="space-y-4">
           <div className="flex justify-between items-center px-2">
              <h3 className="text-xs font-black text-cyan-500 uppercase tracking-widest glow-cyan">Player Database</h3>
              <span className="text-[10px] text-cyan-900 font-bold">{accounts.length} Users Total</span>
           </div>
           <div className="space-y-3 pb-8">
             {accounts.map(u => (
               <div key={u.uid} className={`glass rounded-2xl p-4 flex items-center justify-between border ${u.isBanned ? 'border-red-600/50 bg-red-900/10' : 'border-cyan-900/20'}`}>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-cyan-950 flex items-center justify-center font-black text-xs uppercase text-cyan-500">{u.robloxUsername[0]}</div>
                    <div>
                       <p className="font-bold text-sm text-white">{u.robloxUsername}</p>
                       <p className="text-[8px] font-mono text-cyan-900 uppercase">UID: {u.uid}</p>
                    </div>
                  </div>
                  {!ADMIN_UIDS.includes(u.uid) && (
                    <button onClick={() => toggleBan(u.uid)} className={`text-[9px] font-black uppercase px-4 py-2 rounded-lg ${u.isBanned ? 'bg-green-600' : 'bg-red-600'} text-white shadow-lg`}>
                      {u.isBanned ? 'Unban User' : 'Ban User'}
                    </button>
                  )}
               </div>
             ))}
           </div>
        </div>
      )}

      {activeTab === 'SYSTEM' && (
        <div className="space-y-6">
           <div className="glass rounded-3xl p-8 text-center border-cyan-500/20">
              <div className="w-20 h-20 bg-cyan-500/10 rounded-[2rem] flex items-center justify-center mx-auto mb-6 border border-cyan-500/20 shadow-xl">
                 <i className="fas fa-database text-3xl text-cyan-400"></i>
              </div>
              <h3 className="text-xl font-black text-white mb-2 uppercase tracking-tighter">Persistence Engine</h3>
              <p className="text-cyan-900/60 text-xs mb-8 leading-relaxed">Your data is automatically synced to local storage. Use the backup tool below to download or restore a permanent copy of all system logs.</p>
              
              <div className="grid grid-cols-2 gap-3 mb-8">
                 <div className="bg-black/40 p-4 rounded-2xl border border-cyan-900/20 text-center">
                    <p className="text-[8px] font-black text-cyan-900 uppercase mb-1">Users</p>
                    <p className="text-xl font-black text-white">{accounts.length}</p>
                 </div>
                 <div className="bg-black/40 p-4 rounded-2xl border border-cyan-900/20 text-center">
                    <p className="text-[8px] font-black text-cyan-900 uppercase mb-1">Drops</p>
                    <p className="text-xl font-black text-white">{giveaways.length}</p>
                 </div>
              </div>

              <div className="space-y-3">
                <button 
                  onClick={downloadBackup}
                  className="w-full h-16 cta-gradient rounded-2xl font-black text-white shadow-xl shadow-green-600/30 flex items-center justify-center gap-3 uppercase tracking-widest text-xs"
                >
                  <i className="fas fa-download"></i>
                  EXPORT BACKUP FILE
                </button>
                
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  onChange={handleImport} 
                  className="hidden" 
                  accept=".json"
                />
                
                <button 
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full h-14 bg-cyan-900/20 border border-cyan-900/40 text-cyan-400 rounded-2xl font-black flex items-center justify-center gap-3 uppercase tracking-widest text-xs"
                >
                  <i className="fas fa-upload"></i>
                  RESTORE FROM BACKUP
                </button>
              </div>

              <div className="mt-8 p-4 bg-yellow-500/10 border border-yellow-500/20 rounded-2xl text-[10px] text-yellow-500 font-bold uppercase tracking-wider text-left flex gap-3">
                 <i className="fas fa-info-circle text-sm"></i>
                 <span>Note: Local persistence is tied to this specific browser. Export backups frequently to prevent data loss if you clear your browser cache.</span>
              </div>
           </div>
        </div>
      )}

      {viewEntrantsFor && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-6 bg-[#0B0F14]/95 backdrop-blur-md">
          <div className="w-full max-w-sm glass rounded-[2.5rem] p-6 flex flex-col h-[70vh] border-cyan-600/30 shadow-[0_0_50px_rgba(34,211,238,0.2)]">
            <div className="flex justify-between items-center mb-6">
              <h3 className="font-black text-lg text-white glow-cyan">Manual Selection</h3>
              <button onClick={() => setViewEntrantsFor(null)} className="text-cyan-600 text-xl"><i className="fas fa-times"></i></button>
            </div>
            <div className="flex-1 overflow-y-auto custom-scroll pr-2 space-y-3">
              {viewEntrantsFor.entrants.length === 0 ? (
                <div className="text-center py-10 opacity-30 italic text-cyan-900 font-bold">Waiting for entries...</div>
              ) : (
                viewEntrantsFor.entrants.map(uid => (
                  <div key={uid} className="glass rounded-xl p-3 flex justify-between items-center border border-cyan-900/20">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-cyan-600/20 flex items-center justify-center text-[10px] font-black text-cyan-500">{getUsername(uid)[0]}</div>
                      <div>
                        <p className="font-bold text-xs text-white">{getUsername(uid)}</p>
                        <p className="text-[8px] font-mono text-cyan-900">ID: {uid}</p>
                      </div>
                    </div>
                    <button 
                      onClick={() => pickWinner(viewEntrantsFor.id, uid)}
                      className="bg-cyan-600 hover:bg-cyan-500 text-white text-[9px] font-black px-3 py-1.5 rounded-lg uppercase transition-all shadow-md"
                    >
                      Pick
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminPanel;
