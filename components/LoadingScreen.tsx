
import React, { useEffect, useState } from 'react';

interface LoadingScreenProps {
  message: string;
}

const LoadingScreen: React.FC<LoadingScreenProps> = ({ message }) => {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress(prev => (prev < 100 ? prev + Math.random() * 15 : 100));
    }, 150);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#0B0F14] overflow-hidden">
      <div className="absolute inset-0 opacity-40">
        <div className="absolute top-0 left-0 w-full h-full bg-[linear-gradient(rgba(11,15,20,0)_50%,rgba(34,211,238,0.05)_50%),linear-gradient(90deg,rgba(255,255,255,0.02),rgba(34,211,238,0.02),rgba(11,15,20,0.06))] z-10 bg-[length:100%_2px,3px_100%] pointer-events-none"></div>
        <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_50%_50%,rgba(34,211,238,0.1),transparent_70%)]"></div>
      </div>
      
      <div className="relative z-10 flex flex-col items-center">
        <div className="relative w-40 h-40 mb-12">
          <div className="absolute inset-0 rounded-full border-4 border-cyan-500/20 animate-[spin_4s_linear_infinite]"></div>
          <div className="absolute inset-2 rounded-full border-4 border-t-white border-r-transparent border-b-cyan-500 border-l-transparent animate-[spin_1.5s_linear_infinite]"></div>
          <div className="absolute inset-6 rounded-full border-2 border-dashed border-cyan-400/30 animate-[spin_8s_linear_infinite_reverse]"></div>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-16 h-16 bg-cyan-500 rounded-2xl rotate-45 animate-pulse shadow-[0_0_40px_rgba(34,211,238,0.8)] flex items-center justify-center border-2 border-white/20">
              <i className="fas fa-bolt text-white -rotate-45 text-2xl"></i>
            </div>
          </div>
        </div>

        <div className="text-center">
          <h1 className="text-5xl font-black italic tracking-tighter text-white mb-2 drop-shadow-[0_0_10px_rgba(34,211,238,0.3)]">
            AFN <span className="text-cyan-400">GAMING</span>
          </h1>
          <p className="text-white/60 font-black text-[12px] uppercase tracking-[0.8em] mb-10 pl-[0.8em]">{message}</p>
          
          <div className="w-72 h-2 bg-white/5 rounded-full overflow-hidden border border-white/10 relative p-[1px]">
            <div 
              className="absolute top-0 left-0 h-full transition-all duration-300 shadow-[0_0_20px_rgba(34,211,238,0.6)]"
              style={{ 
                width: `${progress}%`,
                background: 'linear-gradient(90deg, #ffffff 0%, #0B0F14 50%, #22D3EE 100%)'
              }}
            ></div>
          </div>
          
          <div className="mt-6 flex justify-between w-72 px-1">
            <span className="text-[10px] font-black text-cyan-500/80 uppercase tracking-widest animate-pulse">Establishing Secure Uplink</span>
            <span className="text-[10px] font-black text-white uppercase">{Math.floor(progress)}%</span>
          </div>
        </div>
      </div>

      <div className="absolute bottom-12 left-12 text-[10px] font-mono text-cyan-500/50 uppercase space-y-1">
        <p className="flex items-center gap-2"><span className="w-1 h-1 bg-cyan-500 rounded-full"></span> BOOTING_CORE_V3</p>
        <p className="flex items-center gap-2"><span className="w-1 h-1 bg-white rounded-full"></span> SYNCING_AFN_DATABASE</p>
        <p className="flex items-center gap-2"><span className="w-1 h-1 bg-cyan-500 rounded-full"></span> ENCRYPTING_REWARD_PIPELINE</p>
      </div>
    </div>
  );
};

export default LoadingScreen;
