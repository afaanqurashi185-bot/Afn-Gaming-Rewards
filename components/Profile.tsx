
import React, { useState } from 'react';
import { User } from '../types';

interface ProfileProps {
  user: User;
  setUser: (user: User) => void;
  setAccounts: (updater: User[] | ((prev: User[]) => User[])) => void;
}

const Profile: React.FC<ProfileProps> = ({ user, setUser, setAccounts }) => {
  const [newName, setNewName] = useState(user.displayName);
  const [newRoblox, setNewRoblox] = useState(user.robloxUsername);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleUpdate = () => {
    const now = Date.now();
    const cooldown = 7 * 24 * 60 * 60 * 1000;
    
    if (now - user.lastDisplayNameChange < cooldown && (newName !== user.displayName || newRoblox !== user.robloxUsername)) {
      const remainingDays = Math.ceil((cooldown - (now - user.lastDisplayNameChange)) / (24 * 60 * 60 * 1000));
      setError(`Change on cooldown. Wait ${remainingDays} days.`);
      setTimeout(() => setError(null), 3000);
      return;
    }

    if (newName.trim().length < 3 || newRoblox.trim().length < 3) {
      setError('Names must be at least 3 characters!');
      setTimeout(() => setError(null), 3000);
      return;
    }

    const updatedUser: User = {
      ...user,
      displayName: newName.trim(),
      robloxUsername: newRoblox.trim(),
      lastDisplayNameChange: now
    };

    setUser(updatedUser);
    setAccounts(prev => (Array.isArray(prev) ? prev : []).map(u => u.uid === user.uid ? updatedUser : u));
    
    setSuccess('Database Synchronized!');
    setTimeout(() => setSuccess(null), 3000);
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="text-center py-6">
        <div className="relative inline-block">
          <div className="w-28 h-28 rounded-[2.5rem] accent-gradient p-1 shadow-2xl shadow-cyan-600/30">
            <div className="w-full h-full bg-[#0B0F14] rounded-[2.3rem] flex items-center justify-center overflow-hidden border-2 border-cyan-900/30">
               <img 
                 src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${user.uid}`} 
                 alt="Avatar" 
                 className="w-full h-full object-cover" 
               />
            </div>
          </div>
          <div className="absolute -bottom-1 -right-1 w-8 h-8 bg-cyan-500 border-4 border-[#0B0F14] rounded-2xl flex items-center justify-center">
            <i className="fas fa-check text-white text-[10px]"></i>
          </div>
        </div>
        <h2 className="text-2xl font-black mt-6 tracking-tight text-white glow-cyan">{user.displayName}</h2>
        <div className="flex items-center justify-center gap-2 mt-1">
          <span className="text-[10px] text-cyan-400 font-black uppercase tracking-widest bg-cyan-600/10 px-3 py-1 rounded-full border border-cyan-600/20">UID: {user.uid}</span>
        </div>
      </div>

      <div className="glass rounded-[2.5rem] p-8 space-y-8 border border-cyan-900/20 relative overflow-hidden shadow-2xl">
        <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-600/5 rounded-full blur-3xl -mr-16 -mt-16"></div>
        
        <div className="space-y-6">
          <div className="relative">
            <label className="block text-[10px] font-black text-cyan-800 uppercase tracking-[0.2em] mb-3 ml-1">Display Name</label>
            <div className="flex items-center bg-black/40 border border-cyan-900/30 rounded-2xl px-5 py-4 focus-within:ring-2 focus-within:ring-cyan-500 transition-all group">
              <i className="fas fa-signature text-cyan-950 mr-4 group-focus-within:text-cyan-500 transition-colors"></i>
              <input 
                value={newName} 
                onChange={e => setNewName(e.target.value)}
                className="bg-transparent border-none flex-1 text-white font-bold outline-none placeholder:text-cyan-950"
                placeholder="Display Name"
              />
            </div>
          </div>

          <div className="relative">
            <label className="block text-[10px] font-black text-cyan-800 uppercase tracking-[0.2em] mb-3 ml-1">Username</label>
            <div className="flex items-center bg-black/40 border border-cyan-900/30 rounded-2xl px-5 py-4 focus-within:ring-2 focus-within:ring-cyan-500 transition-all group">
              <i className="fas fa-user-tag text-cyan-950 mr-4 group-focus-within:text-cyan-500 transition-colors"></i>
              <input 
                value={newRoblox} 
                onChange={e => setNewRoblox(e.target.value)}
                className="bg-transparent border-none flex-1 text-white font-bold outline-none placeholder:text-cyan-950"
                placeholder="Username"
              />
            </div>
          </div>

          {error && (
            <div className="bg-red-500/10 border border-red-500/20 text-red-500 px-4 py-3 rounded-2xl text-xs font-bold flex items-center gap-2 animate-shake">
              <i className="fas fa-exclamation-circle"></i> {error}
            </div>
          )}

          {success && (
            <div className="bg-green-600/10 border border-green-600/20 text-green-400 px-4 py-3 rounded-2xl text-xs font-bold flex items-center gap-2">
              <i className="fas fa-check-circle"></i> {success}
            </div>
          )}

          <button 
            onClick={handleUpdate}
            className="w-full h-16 cta-gradient rounded-2xl font-black text-white shadow-xl shadow-green-600/30 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-3"
          >
            <i className="fas fa-shield-check"></i>
            SECURE UPDATES
          </button>
        </div>

        <div className="pt-4 space-y-4 text-center">
          <p className="text-[9px] text-cyan-900 font-black uppercase tracking-[0.2em]">Session ID: {user.deviceId}</p>
        </div>
      </div>
    </div>
  );
};

export default Profile;
