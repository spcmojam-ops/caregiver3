import React, { useState } from 'react';
import { X, Save, Shield, User, Key, Lock, RefreshCw } from 'lucide-react';
import { StaffMember, UserRole } from '../types';
import { cryptoService } from '../services/cryptoService';

interface StaffFormProps {
  onSave: (staff: StaffMember) => void;
  onClose: () => void;
  initialStaff?: StaffMember;
  currentUserRole: UserRole;
}

const StaffForm: React.FC<StaffFormProps> = ({ onSave, onClose, initialStaff, currentUserRole }) => {
  const [firstName, setFirstName] = useState(initialStaff?.firstName || '');
  const [lastName, setLastName] = useState(initialStaff?.lastName || '');
  const [username, setUsername] = useState(initialStaff?.username || '');
  const [password, setPassword] = useState('');
  const [pin, setPin] = useState('');
  const [role, setRole] = useState<UserRole>(initialStaff?.role || 'Staff');
  const [isProcessing, setIsProcessing] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firstName || !lastName || !username) return;
    
    // If new staff, PIN/Password required. If existing, only if changing them.
    if (!initialStaff && (!password || pin.length !== 4)) {
      alert("Credentials required for new user provisioning.");
      return;
    }

    setIsProcessing(true);
    try {
      const salt = cryptoService.generateSalt();
      
      // We only re-hash if the fields were actually typed in
      const hashedPin = pin ? await cryptoService.hashSecret(pin, salt) : initialStaff?.pin;
      const hashedPass = password ? await cryptoService.hashSecret(password, salt) : initialStaff?.password;

      onSave({
        id: initialStaff?.id || crypto.randomUUID(),
        firstName,
        lastName,
        username,
        password: hashedPass || '',
        pin: hashedPin || '',
        role,
        // @ts-ignore - appending salt for storage persistence
        salt: salt
      });
    } catch (err) {
      console.error(err);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/70 backdrop-blur-md flex items-center justify-center z-[60] p-4">
      <div className="bg-white dark:bg-slate-900 w-full max-w-xl rounded-[2.5rem] shadow-2xl flex flex-col overflow-hidden animate-in fade-in zoom-in duration-300">
        <div className="px-10 py-8 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">Provision Access</h2>
            <p className="text-slate-500 text-sm font-medium">Hashed identity management system.</p>
          </div>
          <button onClick={onClose} className="p-3 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full text-slate-400 transition-colors"><X size={24} /></button>
        </div>

        <form onSubmit={handleSubmit} className="p-10 space-y-6 overflow-y-auto max-h-[80vh]">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">First Name</label>
              <input required className="w-full px-6 py-4 border border-slate-200 dark:border-slate-700 rounded-2xl bg-white dark:bg-slate-800 font-bold dark:text-white outline-none" value={firstName} onChange={e => setFirstName(e.target.value)} />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Last Name</label>
              <input required className="w-full px-6 py-4 border border-slate-200 dark:border-slate-700 rounded-2xl bg-white dark:bg-slate-800 font-bold dark:text-white outline-none" value={lastName} onChange={e => setLastName(e.target.value)} />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Username</label>
            <input required className="w-full px-6 py-4 border border-slate-200 dark:border-slate-700 rounded-2xl bg-white dark:bg-slate-800 font-bold dark:text-white outline-none" value={username} onChange={e => setUsername(e.target.value)} />
          </div>

          <div className="p-6 bg-slate-50 dark:bg-slate-800/50 rounded-[2rem] border border-slate-100 dark:border-slate-700 space-y-6">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] flex items-center gap-2">
              <Lock size={12} /> {initialStaff ? 'Reset Credentials (Optional)' : 'Initialize Credentials'}
            </p>
            <div className="grid grid-cols-2 gap-4">
              <input 
                type="password" 
                placeholder="New Password" 
                className="w-full px-6 py-4 border border-slate-200 dark:border-slate-700 rounded-2xl bg-white dark:bg-slate-800 font-bold dark:text-white outline-none" 
                value={password} 
                onChange={e => setPassword(e.target.value)} 
              />
              <input 
                maxLength={4} 
                type="password" 
                placeholder="4-Digit PIN" 
                className="w-full px-6 py-4 border border-slate-200 dark:border-slate-700 rounded-2xl bg-white dark:bg-slate-800 font-black tracking-widest dark:text-white outline-none" 
                value={pin} 
                onChange={e => setPin(e.target.value.replace(/\D/g, ''))} 
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Role Privileges</label>
            <select
              className="w-full px-6 py-4 border border-slate-200 dark:border-slate-700 rounded-2xl bg-white dark:bg-slate-800 font-bold dark:text-white outline-none"
              value={role}
              onChange={(e) => setRole(e.target.value as UserRole)}
            >
              <option value="Staff">Ward Staff</option>
              <option value="Professional">Professional</option>
              <option value="CCR">CCR</option>
              {currentUserRole === 'Admin' && <option value="Admin">Administrator</option>}
            </select>
          </div>

          <div className="pt-4 flex justify-end gap-4">
            <button type="button" onClick={onClose} className="px-8 py-4 text-slate-500 font-bold hover:bg-slate-50 rounded-2xl transition-all">Cancel</button>
            <button disabled={isProcessing} type="submit" className="px-12 py-4 bg-blue-600 text-white rounded-2xl font-black shadow-xl hover:bg-blue-700 active:scale-95 transition-all flex items-center gap-2">
              {isProcessing ? <RefreshCw className="animate-spin" size={20} /> : <Save size={20} />}
              {initialStaff ? 'Update User' : 'Provision User'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default StaffForm;