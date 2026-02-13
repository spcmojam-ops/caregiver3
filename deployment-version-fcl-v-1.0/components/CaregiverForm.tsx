
import React, { useState } from 'react';
import { X, Save, User, ShieldCheck, Fingerprint, AlertCircle, Youtube, FileText, CheckSquare, ExternalLink, Check, ChevronDown } from 'lucide-react';
import { Caregiver, IdentificationType, AppSettings } from '../types';
import { IDENTIFICATION_TYPES } from '../constants';
import CameraCapture from './CameraCapture';

interface CaregiverFormProps {
  onSave: (caregiver: Caregiver) => void;
  onClose: () => void;
  initialCaregiver?: Caregiver;
  settings: AppSettings;
}

const generate64DigitHash = () => {
  const array = new Uint8Array(32);
  window.crypto.getRandomValues(array);
  return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');
};

const CaregiverForm: React.FC<CaregiverFormProps> = ({ onSave, onClose, initialCaregiver, settings }) => {
  const [firstName, setFirstName] = useState(initialCaregiver?.firstName || '');
  const [lastName, setLastName] = useState(initialCaregiver?.lastName || '');
  const [idType, setIdType] = useState<IdentificationType>(initialCaregiver?.idType || 'Passport');
  const [photo, setPhoto] = useState(initialCaregiver?.photo || '');
  const [hash] = useState(initialCaregiver?.hash || generate64DigitHash());
  const [orientationConfirmed, setOrientationConfirmed] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!firstName || !lastName || !idType || !orientationConfirmed) return;

    onSave({
      id: initialCaregiver?.id || crypto.randomUUID(),
      firstName,
      lastName,
      idType,
      photo,
      hash
    });
  };

  return (
    <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md flex items-center justify-center z-[100] p-4">
      <div className="bg-white dark:bg-slate-900 w-full max-w-2xl rounded-[2.5rem] shadow-2xl flex flex-col overflow-hidden animate-in fade-in zoom-in duration-300 border border-slate-100 dark:border-slate-800">
        <div className="px-8 py-6 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-blue-50/30 dark:bg-blue-900/10">
          <div>
            <h2 className="text-xl font-black text-slate-900 dark:text-slate-50 tracking-tight uppercase">Caregiver Registration</h2>
            <p className="text-slate-500 dark:text-slate-400 text-[10px] font-black uppercase tracking-widest mt-1">Verified Guest Identity Provisioning</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-white dark:hover:bg-slate-800 rounded-full text-slate-400 transition-colors shadow-sm"><X size={20} /></button>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-8 overflow-y-auto max-h-[85vh] custom-scrollbar">
          <div className="flex flex-col items-center">
             <CameraCapture onCapture={setPhoto} initialImage={photo} />
          </div>

          <div className="space-y-4">
            <label className="text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest flex items-center gap-2">
              <CheckSquare size={12} className="text-blue-600 dark:text-blue-400" /> 1. Orientation & Compliance
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <a 
                href={settings.orientationVideoUrl} 
                target="_blank" 
                rel="noopener noreferrer"
                className="flex items-center gap-3 p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/20 border border-rose-100 dark:border-rose-900/50 hover:border-rose-300 transition-all group"
              >
                <Youtube size={20} className="text-rose-600 group-hover:scale-110 transition-transform" />
                <div className="flex flex-col">
                  <span className="text-[10px] font-black uppercase text-rose-900 dark:text-rose-100 tracking-tight">Watch Video</span>
                  <span className="text-[8px] font-bold text-rose-500 uppercase">Orientation</span>
                </div>
              </a>
              <a 
                href={settings.agreementUrl} 
                target="_blank" 
                rel="noopener noreferrer"
                className="flex items-center gap-3 p-4 rounded-2xl bg-blue-50 dark:bg-blue-950/20 border border-blue-100 dark:border-blue-900/50 hover:border-blue-300 transition-all group"
              >
                <FileText size={20} className="text-blue-600 group-hover:scale-110 transition-transform" />
                <div className="flex flex-col">
                  <span className="text-[10px] font-black uppercase text-blue-900 dark:text-blue-100 tracking-tight">Read Agreement</span>
                  <span className="text-[8px] font-bold text-blue-500 uppercase">Legal Policy</span>
                </div>
              </a>
              <a 
                href={settings.infoDocUrl} 
                target="_blank" 
                rel="noopener noreferrer"
                className="flex items-center gap-3 p-4 rounded-2xl bg-indigo-50 dark:bg-indigo-950/20 border border-indigo-100 dark:border-indigo-900/50 hover:border-indigo-300 transition-all group"
              >
                <ExternalLink size={20} className="text-indigo-600 group-hover:scale-110 transition-transform" />
                <div className="flex flex-col">
                  <span className="text-[10px] font-black uppercase text-indigo-900 dark:text-indigo-100 tracking-tight">Information</span>
                  <span className="text-[8px] font-bold text-indigo-500 uppercase">Program Guide</span>
                </div>
              </a>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest ml-1">2. First Name</label>
              <div className="relative">
                <User size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 dark:text-slate-600" />
                <input
                  required
                  type="text"
                  className="w-full pl-12 pr-4 py-4 border border-slate-200 dark:border-slate-700 rounded-2xl text-slate-900 dark:text-slate-50 bg-white dark:bg-slate-800 focus:ring-4 focus:ring-blue-500/10 outline-none shadow-sm transition-all font-bold placeholder:text-slate-300 dark:placeholder:text-slate-700"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  placeholder="Legal First Name"
                />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest ml-1">3. Last Name</label>
              <input
                required
                type="text"
                className="w-full px-6 py-4 border border-slate-200 dark:border-slate-700 rounded-2xl text-slate-900 dark:text-slate-50 bg-white dark:bg-slate-800 focus:ring-4 focus:ring-blue-500/10 outline-none shadow-sm transition-all font-bold placeholder:text-slate-300 dark:placeholder:text-slate-700"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                placeholder="Legal Last Name"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest ml-1">4. Primary Identification</label>
            <div className="relative">
              <ShieldCheck size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 dark:text-slate-600" />
              <select
                required
                className="w-full pl-12 pr-10 py-4 border border-slate-200 dark:border-slate-700 rounded-2xl text-slate-900 dark:text-slate-50 bg-white dark:bg-slate-800 focus:ring-4 focus:ring-blue-500/10 outline-none shadow-sm font-bold appearance-none transition-all cursor-pointer"
                value={idType}
                onChange={(e) => setIdType(e.target.value as IdentificationType)}
              >
                {IDENTIFICATION_TYPES.map(type => (
                  <option key={type} value={type}>{type}</option>
                ))}
              </select>
              <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                <ChevronDown size={18} />
              </div>
            </div>
          </div>

          <div className="p-6 rounded-[1.5rem] bg-blue-50 dark:bg-blue-900/20 border-2 border-blue-100 dark:border-blue-900/40 space-y-4">
            <label className="flex items-start gap-4 cursor-pointer group">
              <div className="relative flex items-center mt-1">
                <input
                  required
                  type="checkbox"
                  className="peer h-6 w-6 cursor-pointer appearance-none rounded-lg border-2 border-blue-200 dark:border-blue-800 bg-white dark:bg-slate-900 transition-all checked:bg-blue-600 checked:border-blue-600 focus:outline-none focus:ring-4 focus:ring-blue-500/10"
                  checked={orientationConfirmed}
                  onChange={(e) => setOrientationConfirmed(e.target.checked)}
                />
                <Check className="absolute h-4 w-4 text-white opacity-0 peer-checked:opacity-100 transition-opacity left-1 pointer-events-none" strokeWidth={4} />
              </div>
              <div className="flex-1">
                <p className="text-[11px] font-black text-slate-900 dark:text-blue-300 uppercase tracking-tight">Mandatory Orientation Confirmation</p>
                <p className="text-[10px] text-slate-600 dark:text-slate-400 font-bold leading-relaxed mt-1">
                  I confirm that the required orientation has been completed (video, script, or verbal briefing).
                </p>
              </div>
            </label>
          </div>

          <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 space-y-3">
             <div className="flex items-center gap-3">
                <Fingerprint size={18} className="text-blue-600 dark:text-blue-400" />
                <div>
                   <p className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">Security Protocol 64-Digit Hash</p>
                   <p className="text-[10px] font-mono text-slate-300 dark:text-slate-600 truncate tracking-tighter">****************************************************************</p>
                </div>
             </div>
             <div className="flex items-start gap-3 bg-amber-50 dark:bg-amber-950/20 p-3 rounded-xl border border-amber-100 dark:border-amber-900/50">
                <AlertCircle size={14} className="text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                <p className="text-[9px] text-amber-700 dark:text-amber-300 font-bold uppercase leading-relaxed">
                  Notice: Identification documents are verified by staff but not stored in the system database. Only the identification type is recorded for audit trails.
                </p>
             </div>
          </div>

          <div className="pt-4 flex gap-3">
            <button type="button" onClick={onClose} className="flex-1 py-4 text-slate-500 dark:text-slate-400 font-bold hover:bg-slate-50 dark:hover:bg-slate-800 rounded-2xl transition-all uppercase tracking-widest text-[10px]">Cancel</button>
            <button 
              type="submit" 
              disabled={!orientationConfirmed}
              className={`flex-1 py-4 rounded-2xl font-black shadow-xl transition-all flex items-center justify-center gap-2 uppercase tracking-widest text-[10px] ${
                orientationConfirmed 
                ? 'bg-[#003876] dark:bg-blue-600 text-white shadow-blue-900/20 hover:brightness-110 active:scale-95' 
                : 'bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-600 cursor-not-allowed'
              }`}
            >
              <Save size={18} /> Register Guest
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CaregiverForm;
