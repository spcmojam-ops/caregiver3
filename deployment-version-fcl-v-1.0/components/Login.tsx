
import React, { useState, useEffect } from 'react';
import { Shield, Delete, RefreshCw, User, Lock, Key, ChevronRight } from 'lucide-react';
import { StaffMember } from '../types';
import { DEFAULT_PIN_LENGTH, PROGRAM_NAME } from '../constants';

interface LoginProps {
  staffList: StaffMember[];
  facilityName: string;
  onLogin: (user: StaffMember) => void;
}

const Login: React.FC<LoginProps> = ({ staffList, facilityName, onLogin }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [pin, setPin] = useState('');
  const [method, setMethod] = useState<'pin' | 'password'>('pin');
  const [error, setError] = useState<string | null>(null);
  const [verifying, setVerifying] = useState(false);

  const handleNumber = (n: string) => {
    if (pin.length < DEFAULT_PIN_LENGTH && !verifying) setPin(prev => prev + n);
  };

  const handleDelete = () => {
    if (!verifying) setPin(p => p.slice(0, -1));
  };

  const attemptLogin = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!username) return setError("Identifier Required");
    
    setVerifying(true);
    setError(null);

    try {
      const user = staffList.find(s => s.username.toLowerCase() === username.toLowerCase());
      if (!user) throw new Error("Verification Failed");

      const input = method === 'pin' ? pin : password;
      const isValid = (user.pin === input || user.password === input);

      if (isValid) {
        onLogin(user);
      } else {
        throw new Error("Verification Failed");
      }
    } catch (err: any) {
      setError(err.message);
      setPin('');
      setPassword('');
      setTimeout(() => setError(null), 2000);
    } finally {
      setVerifying(false);
    }
  };

  useEffect(() => {
    if (method === 'pin' && pin.length === DEFAULT_PIN_LENGTH) attemptLogin();
  }, [pin]);

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-6 selection:bg-blue-500/30 overflow-y-auto custom-scrollbar relative">
      <div className="fixed inset-0 opacity-10 pointer-events-none bg-[radial-gradient(circle_at_20%_20%,#003876_0%,transparent_50%),radial-gradient(circle_at_80%_80%,#003876_0%,transparent_50%)]"></div>
      
      <div className="w-full max-w-6xl flex flex-col lg:flex-row items-center justify-center gap-16 xl:gap-24 animate-in fade-in zoom-in duration-1000 relative z-10">
        
        <div className="flex flex-col items-center lg:items-start text-center lg:text-left max-w-2xl">
          <div className="w-16 h-1 w-24 bg-jamaicaGold mb-8 rounded-full"></div>
          <p className="text-blue-500 font-bold uppercase tracking-[0.4em] text-[10px] mb-4 leading-none">MOHW Jamaica</p>
          <h1 className="text-xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-white tracking-tight uppercase leading-tight mb-8 whitespace-normal lg:whitespace-nowrap">
            {PROGRAM_NAME}
          </h1>
          <p className="text-slate-400 font-medium text-sm sm:text-base leading-relaxed max-w-md">
            Ministry of Health & Wellness Caregivers' Programme log terminal. Secured clinical access portal.
          </p>
          <div className="mt-10 flex items-center gap-4 py-3 px-6 bg-white/5 rounded-3xl border border-white/5 backdrop-blur-sm">
             <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
             <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Node: {facilityName}</span>
          </div>
        </div>

        <div className="w-full max-w-[440px] bg-slate-900/40 p-10 sm:p-14 rounded-5xl border border-white/5 shadow-2xl backdrop-blur-3xl flex flex-col space-y-10 relative">
          <div className="space-y-8">
            <div className="space-y-3">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1 flex items-center gap-2">
                <User size={12} className="text-blue-500" /> Operator ID
              </label>
              <input 
                type="text" 
                placeholder="Username" 
                className="w-full px-8 py-5 bg-slate-950 border border-slate-800 rounded-3xl text-white font-bold outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500/50 transition-all placeholder:text-slate-800 text-sm" 
                value={username} 
                onChange={e => setUsername(e.target.value)} 
              />
            </div>

            <div className="flex p-1.5 bg-slate-950 rounded-[24px] border border-slate-800">
              {['pin', 'password'].map(m => (
                <button 
                  key={m} 
                  onClick={() => setMethod(m as any)} 
                  className={`flex-1 py-3 rounded-2xl text-[10px] font-bold uppercase tracking-widest transition-all duration-300 ${method === m ? 'bg-jamaicaBlue text-white shadow-xl' : 'text-slate-600 hover:text-slate-400'}`}
                >
                  {m} Mode
                </button>
              ))}
            </div>

            {method === 'pin' ? (
              <div className="space-y-10">
                <div className="flex justify-center gap-4">
                  {[...Array(DEFAULT_PIN_LENGTH)].map((_, i) => (
                    <div 
                      key={i} 
                      className={`w-4 h-4 rounded-full border-2 transition-all duration-300 ${i < pin.length ? 'bg-jamaicaGold border-jamaicaGold scale-125 shadow-[0_0_20px_rgba(255,209,0,0.5)]' : 'border-slate-800'}`} 
                    />
                  ))}
                </div>
                <div className="grid grid-cols-3 gap-3">
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 'empty', 0, 'del'].map((n, i) => (
                    n === 'empty' ? <div key={i} /> : 
                    <button 
                      key={i} 
                      onClick={() => n === 'del' ? handleDelete() : handleNumber(n.toString())} 
                      className={`h-16 rounded-2xl ${n === 'del' ? 'text-rose-500 bg-rose-500/5' : 'bg-slate-950 text-slate-200'} text-xl font-bold hover:brightness-125 active:scale-95 transition-all shadow-lg border-b-2 border-black flex items-center justify-center`}
                    >
                      {n === 'del' ? <Delete size={20} /> : n}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <form onSubmit={attemptLogin} className="space-y-6 animate-in fade-in slide-in-from-right-4">
                <div className="space-y-3">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1 flex items-center gap-2">
                    <Lock size={12} className="text-blue-500" /> Credentials
                  </label>
                  <input 
                    type="password" 
                    placeholder="••••••••" 
                    className="w-full px-8 py-5 bg-slate-950 border border-slate-800 rounded-3xl text-white font-bold outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500/50 transition-all placeholder:text-slate-800 text-sm" 
                    value={password} 
                    onChange={e => setPassword(e.target.value)} 
                  />
                </div>
                <button 
                  type="submit" 
                  disabled={verifying} 
                  className="w-full py-6 bg-jamaicaBlue text-white rounded-[24px] font-bold uppercase tracking-widest text-xs shadow-2xl shadow-blue-500/20 hover:brightness-110 flex items-center justify-center gap-3 active:scale-95 transition-all"
                >
                  {verifying ? <RefreshCw className="animate-spin" size={18} /> : <>Verify Identity <ChevronRight size={18} /></>}
                </button>
              </form>
            )}
          </div>
          {error && <p className="text-center text-[11px] font-bold text-rose-500 uppercase tracking-widest animate-pulse absolute -bottom-1 left-0 right-0">{error}</p>}
        </div>
      </div>
      
      <div className="absolute bottom-10 left-10 hidden lg:block opacity-20 pointer-events-none">
        <p className="text-[10px] font-bold text-white uppercase tracking-[0.6em]">
          {PROGRAM_NAME} • Jamaica
        </p>
      </div>
    </div>
  );
};

export default Login;
