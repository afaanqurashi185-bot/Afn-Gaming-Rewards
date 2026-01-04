
import React, { useState } from 'react';

interface LoginProps {
  onAuth: (mode: 'login' | 'signup', identity: string, pass: string) => { success: boolean; error?: string };
}

const Login: React.FC<LoginProps> = ({ onAuth }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (username.trim().length < 3 || password.length < 4) {
      setError('Check username (3+) and password (4+)');
      return;
    }
    const result = onAuth(isLogin ? 'login' : 'signup', username, password);
    if (!result.success) {
      setError(result.error || 'Authentication failed');
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen p-4 bg-[#0B0F14]">
      <div className="w-full max-w-md glass rounded-[3rem] p-10 shadow-[0_0_100px_-20px_rgba(34,211,238,0.2)] relative overflow-hidden">
        <div className="absolute -top-24 -left-24 w-64 h-64 bg-cyan-600/10 rounded-full blur-[100px]"></div>
        <div className="absolute -bottom-24 -right-24 w-64 h-64 bg-cyan-900/10 rounded-full blur-[100px]"></div>

        <div className="relative z-10">
          <div className="text-center mb-10">
            <h1 className="text-5xl font-black italic tracking-tighter text-white glow-cyan">
              AFN <span className="text-cyan-400">GAMING</span>
            </h1>
            <p className="text-cyan-500/60 font-black text-[10px] uppercase tracking-[0.4em] mt-2">SECURE PERSISTENCE ACTIVE</p>
          </div>

          <div className="flex bg-cyan-950/20 p-1.5 rounded-2xl mb-8 border border-cyan-900/30">
            <button 
              onClick={() => {setIsLogin(true); setError(null);}}
              className={`flex-1 py-3 rounded-xl text-xs font-black uppercase transition-all ${isLogin ? 'bg-cyan-500 text-white shadow-lg' : 'text-cyan-800 hover:text-cyan-500'}`}
            >
              Log In
            </button>
            <button 
              onClick={() => {setIsLogin(false); setError(null);}}
              className={`flex-1 py-3 rounded-xl text-xs font-black uppercase transition-all ${!isLogin ? 'bg-cyan-500 text-white shadow-lg' : 'text-cyan-800 hover:text-cyan-500'}`}
            >
              Sign Up
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="group">
              <label className="block text-[10px] font-black text-cyan-800 uppercase tracking-widest mb-3 ml-1">
                {isLogin ? 'Username or UID' : 'Username'}
              </label>
              <div className="flex items-center bg-black/40 border border-cyan-900/30 rounded-2xl px-5 py-4 focus-within:ring-2 focus-within:ring-cyan-500 transition-all">
                <i className={`fas ${isLogin ? 'fa-id-card' : 'fa-user'} text-cyan-900 mr-4 group-focus-within:text-cyan-500`}></i>
                <input 
                  type="text" 
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder={isLogin ? "Username or UID" : "Choose Username"}
                  className="w-full bg-transparent text-white font-bold outline-none placeholder:text-cyan-900/50"
                  required
                />
              </div>
            </div>

            <div className="group">
              <label className="block text-[10px] font-black text-cyan-800 uppercase tracking-widest mb-3 ml-1">Password</label>
              <div className="flex items-center bg-black/40 border border-cyan-900/30 rounded-2xl px-5 py-4 focus-within:ring-2 focus-within:ring-cyan-500 transition-all">
                <i className="fas fa-lock text-cyan-900 mr-4 group-focus-within:text-cyan-500"></i>
                <input 
                  type="password" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-transparent text-white font-bold outline-none placeholder:text-cyan-900/50"
                  required
                />
              </div>
            </div>

            {error && (
              <div className="bg-red-500/10 border border-red-500/30 text-red-500 px-4 py-3 rounded-xl text-[10px] font-black uppercase text-center">
                {error}
              </div>
            )}

            <button 
              type="submit"
              className="w-full h-16 cta-gradient text-white font-black text-lg rounded-2xl shadow-[0_15px_30px_-10px_rgba(34,197,94,0.4)] hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-3"
            >
              {isLogin ? 'ENTER SYSTEM' : 'CREATE ACCOUNT'}
              <i className="fas fa-chevron-right text-xs"></i>
            </button>
          </form>

          <div className="mt-8 pt-8 border-t border-cyan-900/20">
            <p className="text-center text-cyan-900 text-[9px] leading-relaxed font-bold uppercase tracking-[0.2em]">
              {isLogin ? "Log in with your chosen name or unique UID." : "Sign up with a username. Your UID will be generated."}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
