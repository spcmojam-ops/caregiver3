import React, { useState, useEffect } from 'react';
import { Shield, Delete, RefreshCw } from 'lucide-react';
import { StaffMember } from '../types';
import { DEFAULT_PIN_LENGTH } from '../constants';
import { cryptoService } from '../services/cryptoService';

interface PinPadProps {
  staffList: StaffMember[];
  facilityName: string;
  onLogin: (user: StaffMember) => void;
}

const PinPad: React.FC<PinPadProps> = ({ staffList, facilityName, onLogin }) => {
  const [pin, setPin] = useState('');
  const [error, setError] = useState(false);
  const [isLandscape, setIsLandscape] = useState(window.innerWidth > window.innerHeight);
  const [isVerifying, setIsVerifying] = useState(false);

  useEffect(() => {
    const handleResize = () => setIsLandscape(window.innerWidth > window.innerHeight);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleNumber = (num: string) => {
    if (pin.length < DEFAULT_PIN_LENGTH && !isVerifying) {
      setPin(prev => prev + num);
      setError(false);
    }
  };

  const handleDelete = () => {
    if (!isVerifying) setPin(prev => prev.slice(0, -1));
  };

  useEffect(() => {
    const verifyPin = async () => {
      if (pin.length === DEFAULT_PIN_LENGTH) {
        setIsVerifying(true);
        let foundUser: StaffMember | null = null;

        try {
          // Perform sequential hashing against all users
          for (const user of staffList) {
            // Use user's salt or a fallback for legacy/initial accounts
            const salt = user.salt || 'legacy-salt-v1'; 
            const hashedInput = await cryptoService.hashSecret(pin, salt);
            
            // Check 1: Does it match the cryptographic hash?
            // Check 2: Does it match the plain text (for initial hardcoded accounts)?
            if (user.pin === hashedInput || user.pin === pin) {
              foundUser = user;
              break;
            }
          }

          if (foundUser) {
            // Success: Log the user in
            onLogin(foundUser);
          } else {
            // Failure: Shake the UI and reset
            setError(true);
            setTimeout(() => {
              setPin('');
              setError(false);
              setIsVerifying(false);
            }, 800);
          }
        } catch (err) {
          console.error("Crypto verification failed:", err);
          setIsVerifying(false);
          setPin('');
          setError(true);
        }
      }
    };

    verifyPin();
  }, [pin, staffList, onLogin]);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-slate-950 text-white overflow-hidden p-4 sm:p-6 lg:p-12">
      <div className={`flex flex-col items-center w-full max-w-5xl transition-all duration-500 ${isLandscape ? 'lg:flex-row lg:justify-center lg:gap-16' : 'space-y-6 sm:space-y-10'}`}>
        
        <div className={`flex flex-col items-center text-center ${isLandscape ? 'lg:items-start lg:text-left lg:max-w-md' : 'max-w-[320px] sm:max-w-md'}`}>
          <div className="p-3 bg-blue-600 rounded-2xl mb-4 shadow-2xl shadow-blue-500/20 border-b-4 border-blue-800 shrink-0">
            {isVerifying ? <RefreshCw size={isLandscape ? 48 : 32} className="text-white animate-spin" /> : <Shield size={isLandscape ? 48 : 32} className="text-white" />}
          </div>
          
          <h1 className="text-xl sm:text-2xl lg:text-4xl font-black mb-2 tracking-tighter leading-tight">
            {facilityName.split(' ').map((word, i) => (
              <React.Fragment key={i}>{word} {i === 1 ? <br className="hidden sm:block" /> : ''}</React.Fragment>
            ))}
          </h1>
          
          <p className="text-slate-500 font-bold uppercase tracking-widest text-[9px] lg:text-xs">
            {isVerifying ? "Verifying Hashed Session..." : "Secure Access Protocol Required"}
          </p>
          
          <div className="flex gap-3 mt-6 mb-2">
            {[...Array(DEFAULT_PIN_LENGTH)].map((_, i) => (
              <div
                key={i}
                className={`w-3.5 h-3.5 rounded-full border-2 transition-all duration-300 ${
                  i < pin.length 
                    ? 'bg-blue-500 border-blue-500 scale-125 shadow-[0_0_15px_rgba(59,130,246,0.5)]' 
                    : error ? 'border-red-500 animate-pulse' : 'border-slate-800'
                }`}
              />
            ))}
          </div>
          
          {error && (
            <p className="text-red-400 text-[10px] font-black uppercase tracking-widest animate-bounce mt-2">Access Denied</p>
          )}
        </div>

        <div className="grid grid-cols-3 gap-3 sm:gap-4 w-full max-w-[280px] sm:max-w-[360px] lg:max-w-[400px]">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(num => (
            <button
              key={num}
              disabled={isVerifying}
              onClick={() => handleNumber(num.toString())}
              className="h-14 sm:h-20 lg:h-24 w-full rounded-2xl bg-slate-900 hover:bg-slate-800 text-lg sm:text-2xl lg:text-3xl font-black transition-all flex items-center justify-center active:scale-90 border-b-4 border-slate-950 shadow-lg text-slate-200 disabled:opacity-30"
            >
              {num}
            </button>
          ))}
          <div />
          <button
            disabled={isVerifying}
            onClick={() => handleNumber('0')}
            className="h-14 sm:h-20 lg:h-24 w-full rounded-2xl bg-slate-900 hover:bg-slate-800 text-lg sm:text-2xl lg:text-3xl font-black transition-all flex items-center justify-center active:scale-90 border-b-4 border-slate-950 shadow-lg text-slate-200 disabled:opacity-30"
          >
            0
          </button>
          <button
            disabled={isVerifying}
            onClick={handleDelete}
            className="h-14 sm:h-20 lg:h-24 w-full rounded-2xl bg-slate-900 hover:bg-rose-950/40 text-rose-500 transition-all flex items-center justify-center active:scale-90 border-b-4 border-slate-950 shadow-lg disabled:opacity-30"
          >
            <Delete size={isLandscape ? 28 : 20} />
          </button>
        </div>
      </div>

      <div className="mt-8 sm:mt-12 text-center opacity-40">
        <p className="text-[8px] sm:text-[10px] text-slate-600 font-black uppercase tracking-[0.3em]">Hashed Session Area • {new Date().getFullYear()}</p>
      </div>
    </div>
  );
};

export default PinPad;