
import React, { useState } from 'react';
import { X, Save, Key, Lock, ShieldCheck, LogOut } from 'lucide-react';
import { StaffMember } from '../types';

interface ProfileModalProps {
  user: StaffMember;
  onSave: (updatedUser: StaffMember) => void;
  onClose: () => void;
  onLogout: () => void;
}

const ProfileModal: React.FC<ProfileModalProps> = ({ user, onSave, onClose, onLogout }) => {
  const [password, setPassword] = useState(user.password);
  const [pin, setPin] = useState(user.pin);
  const [confirmPin, setConfirmPin] = useState(user.pin);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pin.length !== 4) {
      alert("PIN must be exactly 4 digits.");
      return;
    }
    if (pin !== confirmPin) {
      alert("PINs do not match.");
      return;
    }
    if (!password) {
      alert("Password cannot be empty.");
      return;
    }

    onSave({
      ...user,
      password,
      pin
    });
    
    setIsSuccess(true);
    setTimeout(onClose, 1500);
  };

  return (
    <div className="fixed inset-0 bg-slate-900/70 backdrop-blur-md flex items-center justify-center z-[70] p-4">
      <div className="bg-white w-full max-w-md rounded-[2.5rem] shadow-2xl flex flex-col overflow-hidden animate-in fade-in zoom-in duration-300">
        <div className="px-8 py-6 border-b border-slate-100 flex justify-between items-center">
          <div>
            <h2 className="text-xl font-black text-slate-900 tracking-tight">Security Credentials</h2>
            <p className="text-slate-500 text-xs font-medium">Update your private access tokens.</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full text-slate-400 transition-colors"><X size={20} /></button>
        </div>

        <div className="p-8 space-y-6">
          {isSuccess ? (
            <div className="py-12 flex flex-col items-center text-center animate-in zoom-in">
              <div className="w-20 h-20 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mb-4 shadow-inner">
                <ShieldCheck size={40} />
              </div>
              <h3 className="text-xl font-black text-slate-900">Security Updated</h3>
              <p className="text-sm text-slate-500 mt-2">Your new credentials have been authorized.</p>
            </div>
          ) : (
            <>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Master Password</label>
                    <div className="relative">
                      <Lock size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" />
                      <input
                        required
                        type="password"
                        className="w-full pl-12 pr-4 py-4 border border-slate-200 rounded-2xl text-slate-900 bg-white focus:ring-4 focus:ring-blue-500/10 outline-none shadow-sm transition-all font-medium"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Enter new password"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">New 4-Digit PIN</label>
                      <div className="relative">
                        <Key size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" />
                        <input
                          required
                          maxLength={4}
                          type="password"
                          className="w-full pl-12 pr-4 py-4 border border-slate-200 rounded-2xl text-slate-900 bg-white focus:ring-4 focus:ring-blue-500/10 outline-none shadow-sm font-mono tracking-widest text-lg font-black"
                          value={pin}
                          onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
                          placeholder="****"
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Confirm PIN</label>
                      <input
                        required
                        maxLength={4}
                        type="password"
                        className="w-full px-4 py-4 border border-slate-200 rounded-2xl text-slate-900 bg-white focus:ring-4 focus:ring-blue-500/10 outline-none shadow-sm font-mono tracking-widest text-lg font-black"
                        value={confirmPin}
                        onChange={(e) => setConfirmPin(e.target.value.replace(/\D/g, ''))}
                        placeholder="****"
                      />
                    </div>
                  </div>
                </div>

                <div className="pt-2 flex gap-3">
                  <button type="button" onClick={onClose} className="flex-1 py-4 text-slate-500 font-bold hover:bg-slate-50 rounded-2xl transition-all">Cancel</button>
                  <button type="submit" className="flex-1 py-4 bg-slate-900 text-white rounded-2xl font-black shadow-xl shadow-slate-900/20 hover:bg-black active:scale-95 transition-all flex items-center justify-center gap-2">
                    <Save size={18} /> Update
                  </button>
                </div>
              </form>

              <div className="pt-6 border-t border-slate-100">
                <button 
                  type="button" 
                  onClick={() => {
                    if (confirm("End your clinical session?")) {
                      onLogout();
                    }
                  }}
                  className="w-full py-4 bg-rose-50 text-rose-600 rounded-2xl font-black uppercase tracking-widest text-[10px] flex items-center justify-center gap-3 hover:bg-rose-100 transition-all border border-rose-100"
                >
                  <LogOut size={16} /> Sign Out of System
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProfileModal;
