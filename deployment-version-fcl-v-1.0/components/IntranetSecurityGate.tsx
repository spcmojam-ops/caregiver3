
import React, { useState, useEffect } from 'react';
import { ShieldX, Globe, Server, AlertTriangle, Lock } from 'lucide-react';

interface IntranetSecurityGateProps {
  children: React.ReactNode;
  enabled?: boolean;
}

const IntranetSecurityGate: React.FC<IntranetSecurityGateProps> = ({ children, enabled = false }) => {
  const [isPublic, setIsPublic] = useState(false);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    const checkNetwork = () => {
      if (!enabled) {
        setChecking(false);
        return;
      }

      const hostname = window.location.hostname;
      
      // Standard Local/Intranet Signatures
      const isLocal = 
        hostname === 'localhost' || 
        hostname === '127.0.0.1' || 
        hostname === '[::1]' ||
        hostname.endsWith('.local') ||
        // Private IP Ranges (IPv4)
        /^10\./.test(hostname) ||
        /^192\.168\./.test(hostname) ||
        /^172\.(1[6-9]|2[0-9]|3[0-1])\./.test(hostname);

      // If it's not local, it's considered public internet
      if (!isLocal) {
        setIsPublic(true);
      }
      setChecking(false);
    };

    checkNetwork();
  }, [enabled]);

  if (checking) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4 animate-pulse">
          <Server className="text-blue-500" size={48} />
          <p className="text-slate-500 font-black uppercase tracking-[0.3em] text-[10px]">Validating Network Origin...</p>
        </div>
      </div>
    );
  }

  if (enabled && isPublic) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center p-6 selection:bg-rose-500/30">
        <div className="fixed inset-0 bg-[radial-gradient(circle_at_50%_50%,#450a0a_0%,transparent_70%)] opacity-40"></div>
        
        <div className="w-full max-w-2xl bg-slate-900/40 border-2 border-rose-500/20 rounded-[3rem] p-12 sm:p-20 backdrop-blur-3xl shadow-2xl relative z-10 text-center space-y-10 animate-in fade-in zoom-in duration-700">
          <div className="relative inline-block">
             <div className="w-32 h-32 bg-rose-600/10 rounded-[2.5rem] flex items-center justify-center text-rose-500 ring-8 ring-rose-600/5">
                <ShieldX size={64} strokeWidth={1.5} />
             </div>
             <div className="absolute -bottom-2 -right-2 bg-rose-600 p-2 rounded-xl shadow-xl">
                <Globe size={20} className="text-white" />
             </div>
          </div>

          <div className="space-y-4">
            <h1 className="text-3xl sm:text-4xl font-black text-white uppercase tracking-tighter leading-none">
              Public Internet Access <span className="text-rose-500">Restricted</span>
            </h1>
            <p className="text-slate-400 font-medium text-sm sm:text-base leading-relaxed max-w-md mx-auto">
              Network Security Violation: This clinical terminal is strictly configured for <strong>Intranet use only</strong> to comply with HIPAA data residency protocols.
            </p>
          </div>

          <div className="p-6 bg-rose-950/20 rounded-3xl border border-rose-500/10 space-y-3">
             <div className="flex items-center justify-center gap-2 text-rose-500 mb-1">
                <AlertTriangle size={16} />
                <span className="text-[10px] font-black uppercase tracking-widest">Security Advisory</span>
             </div>
             <p className="text-[11px] font-bold text-slate-500 uppercase leading-relaxed">
               Access attempt logged from <span className="text-slate-300 font-mono">{window.location.hostname}</span>. 
               Please deploy this application within the facility's localized secure network or disable this restriction in System Settings.
             </p>
          </div>

          <div className="pt-4 flex flex-col items-center gap-6">
             <div className="flex items-center gap-4 text-slate-600">
                <Lock size={14} />
                <span className="text-[9px] font-black uppercase tracking-[0.3em]">HIPAA Technical Safeguard: Active</span>
             </div>
             <p className="text-[8px] font-bold text-slate-700 uppercase tracking-widest leading-none">
               Ministry of Health & Wellness • Jamaica
             </p>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};

export default IntranetSecurityGate;
