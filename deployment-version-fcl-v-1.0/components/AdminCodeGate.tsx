import React, { useState, useEffect } from 'react';
import { Lock, ShieldCheck, X, AlertCircle, ChevronRight, Eye, EyeOff } from 'lucide-react';
import { ADMIN_CODE_LENGTH } from '../constants';
import { cryptoService } from '../services/cryptoService';

interface AdminCodeGateProps {
  correctCode: string; // This is now treated as a comparison value or a key seed
  onSuccess: (code: string) => void;
  onCancel: () => void;
}

const AdminCodeGate: React.FC<AdminCodeGateProps> = ({ correctCode, onSuccess, onCancel }) => {
  const [input, setInput] = useState('');
  const [error, setError] = useState(false);
  const [showCode, setShowCode] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (input.length !== ADMIN_CODE_LENGTH) return;

    setIsVerifying(true);
    // Secure verification: input must match existing code
    // In v0.1 we use direct comparison for simplicity in the settings logic,
    // but we pass the actual input back to the app to use as a master session key for encryption.
    if (input.toUpperCase() === correctCode.toUpperCase()) {
      onSuccess(input);
    } else {
      setError(true);
      setTimeout(() => setError(false), 2000);
      setInput('');
      setIsVerifying(false);
    }
  };

  useEffect(() => {
    if (input.length === ADMIN_CODE_LENGTH) {
      handleSubmit();
    }
  }, [input]);

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] p-6 animate-in fade-in zoom-in duration-300">
      <div className="bg-white dark:bg-slate-900 p-10 rounded-[3rem] border border-slate-100 dark:border-slate-800 shadow-2xl max-w-md w-full text-center space-y-8">
        <div className="mx-auto w-20 h-20 bg-slate-900 dark:bg-blue-600 rounded-[2rem] flex items-center justify-center text-white shadow-2xl">
          <Lock size={32} />
        </div>
        
        <div>
          <h2 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">Security Gate</h2>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-2 font-medium">Authentication required to access decrypted ward records.</p>
        </div>

        <div className="space-y-4">
          <div className="relative group">
            <input
              autoFocus
              disabled={isVerifying}
              type={showCode ? "text" : "password"}
              maxLength={ADMIN_CODE_LENGTH}
              className={`w-full px-6 py-5 bg-slate-50 dark:bg-slate-800 border-2 rounded-2xl text-center text-2xl font-black tracking-[0.4em] uppercase outline-none transition-all ${
                error 
                  ? 'border-rose-500 text-rose-600 animate-shake' 
                  : 'border-slate-100 dark:border-slate-700 focus:border-slate-900 dark:focus:border-blue-500 text-slate-900 dark:text-white'
              }`}
              placeholder={showCode ? "••••••••" : "********"}
              value={input}
              onChange={(e) => setInput(e.target.value.replace(/[^a-zA-Z0-9]/g, ''))}
            />
            <button 
              type="button"
              onClick={() => setShowCode(!showCode)}
              className="absolute right-4 top-1/2 -translate-y-1/2 p-2 text-slate-300 hover:text-slate-900 transition-colors"
            >
              {showCode ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>
        </div>

        <div className="flex flex-col gap-3 pt-4">
          <button 
            onClick={() => handleSubmit()}
            disabled={input.length !== ADMIN_CODE_LENGTH || isVerifying}
            className="w-full py-5 bg-slate-900 dark:bg-blue-600 text-white rounded-2xl font-black uppercase tracking-widest text-xs shadow-xl hover:bg-black transition-all active:scale-95 disabled:opacity-50"
          >
            {isVerifying ? 'Verifying...' : 'Unlock Management Shell'}
          </button>
          <button onClick={onCancel} className="w-full py-4 text-slate-400 font-bold text-xs uppercase tracking-widest">Cancel</button>
        </div>
      </div>
    </div>
  );
};

export default AdminCodeGate;