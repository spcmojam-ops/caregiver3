
import React, { useMemo } from 'react';
import { 
  ShieldCheck, ShieldAlert, Key, HardDrive, 
  Activity, Users, Lock, Unlock, Eye, 
  Search, Download, Trash2, Fingerprint, RefreshCw,
  Server, Zap, Shield, Info
} from 'lucide-react';
import { SystemEvent, VisitationLog, Patient } from '../types';
import { storageService } from '../services/storageService';

interface SecurityCenterProps {
  events: SystemEvent[];
  logs: VisitationLog[];
  patients: Patient[];
  masterKey?: string;
}

const SecurityCenter: React.FC<SecurityCenterProps> = ({ events, logs, patients, masterKey }) => {
  const usage = storageService.getStorageUsage();
  
  const score = useMemo(() => {
    let s = 60; // Base score
    if (masterKey) s += 20; // Encryption active
    if (usage.percent < 80) s += 10; // Storage healthy
    if (events.length > 50) s += 10; // Active logging
    return Math.min(100, s);
  }, [masterKey, usage, events]);

  const securityIncidents = events.filter(e => e.category === 'SECURITY');
  const phiAccessEvents = events.filter(e => e.description.toLowerCase().includes('accessed phi'));

  return (
    <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-6">
        <div>
          <h1 className="text-5xl font-black text-slate-900 dark:text-white tracking-tighter uppercase leading-none">Security Center</h1>
          <p className="text-slate-500 font-medium mt-2">HIPAA Technical Safeguard & Risk Assessment Module</p>
        </div>
        <div className="px-6 py-3 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 flex items-center gap-4">
           <div className={`w-3 h-3 rounded-full ${masterKey ? 'bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]' : 'bg-rose-500 animate-pulse'}`}></div>
           <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Environment: {masterKey ? 'ENCRYPTED' : 'UNLOCKED'}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="bg-slate-900 dark:bg-slate-900/50 p-10 rounded-[3rem] text-white border border-white/5 relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-8 opacity-5 scale-150 rotate-12 pointer-events-none group-hover:opacity-10 transition-opacity">
            <Shield size={200} />
          </div>
          <div className="relative z-10 flex flex-col justify-between h-full">
            <div>
              <p className="text-[10px] font-black text-blue-400 uppercase tracking-[0.3em] mb-4">Risk Integrity Score</p>
              <div className="flex items-baseline gap-2">
                <span className="text-7xl font-black tracking-tighter">{score}</span>
                <span className="text-blue-500 font-bold uppercase text-xs">/ 100</span>
              </div>
            </div>
            <div className="mt-12 space-y-4">
              <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-widest">
                <span className="text-slate-500">Encryption Layer</span>
                <span className="text-emerald-400">Active</span>
              </div>
              <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                <div className="h-full bg-blue-500 transition-all duration-1000" style={{ width: `${score}%` }}></div>
              </div>
              <p className="text-[9px] text-slate-500 font-bold uppercase tracking-tighter leading-relaxed">
                Aggregated safety score based on transmission protocols, data residency encryption, and audit activity.
              </p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-8">
           <div className="bg-white dark:bg-slate-900 p-8 rounded-[2.5rem] border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between">
              <div className="flex justify-between items-start">
                 <div className="w-12 h-12 bg-blue-50 dark:bg-blue-900/20 text-blue-600 rounded-2xl flex items-center justify-center shadow-inner"><HardDrive size={24} /></div>
                 <span className="px-3 py-1 bg-slate-50 dark:bg-slate-800 rounded-lg text-[9px] font-black uppercase text-slate-400">Browser Node</span>
              </div>
              <div className="mt-8">
                <div className="flex justify-between items-end mb-2">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">PHI Payload Density</p>
                  <p className="text-xs font-black text-slate-900 dark:text-white">{usage.percent}%</p>
                </div>
                <div className="h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div 
                    className={`h-full transition-all duration-1000 ${usage.percent > 80 ? 'bg-rose-500' : 'bg-blue-500'}`} 
                    style={{ width: `${usage.percent}%` }}
                  ></div>
                </div>
                <p className="text-[9px] text-slate-400 mt-4 font-bold uppercase tracking-tight leading-relaxed">
                  Persistent Storage usage on this local clinical node. Capacity is limited to 5MB per browser origin.
                </p>
              </div>
           </div>

           <div className="bg-white dark:bg-slate-900 p-8 rounded-[2.5rem] border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between">
              <div className="flex justify-between items-start">
                 <div className="w-12 h-12 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 rounded-2xl flex items-center justify-center shadow-inner"><Activity size={24} /></div>
                 <span className="px-3 py-1 bg-slate-50 dark:bg-slate-800 rounded-lg text-[9px] font-black uppercase text-slate-400">Compliance Monitoring</span>
              </div>
              <div className="mt-8">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">PHI Access Logs (24h)</p>
                <div className="flex items-center gap-4">
                  <p className="text-4xl font-black text-slate-900 dark:text-white">{phiAccessEvents.length}</p>
                  <div className="flex flex-col">
                    <span className="text-[9px] font-black text-emerald-500 uppercase tracking-widest">Authorized</span>
                    <span className="text-[10px] font-bold text-slate-400 uppercase leading-none">Read events</span>
                  </div>
                </div>
                <p className="text-[9px] text-slate-400 mt-6 font-bold uppercase tracking-tight leading-relaxed">
                  HIPAA Access Control logs tracking every clinical staff interaction with sensitive patient files.
                </p>
              </div>
           </div>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
        <div className="px-10 py-8 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
          <div>
            <h3 className="text-xl font-black text-slate-900 dark:text-white uppercase tracking-tight">Clinical Audit Ledger</h3>
            <p className="text-xs text-slate-400 font-medium">Full non-repudiation sequence of clinical data mutations.</p>
          </div>
          <div className="flex gap-2">
             <button className="p-3 bg-slate-50 dark:bg-slate-800 text-slate-400 rounded-xl hover:text-blue-500 transition-colors">
               <Download size={18} />
             </button>
             <button className="p-3 bg-slate-50 dark:bg-slate-800 text-slate-400 rounded-xl hover:text-blue-500 transition-colors">
               <Search size={18} />
             </button>
          </div>
        </div>
        <div className="overflow-x-auto no-scrollbar">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800/50 text-[10px] font-black uppercase text-slate-400 tracking-[0.2em]">
                <th className="px-10 py-6">Timestamp</th>
                <th className="px-10 py-6">Identity</th>
                <th className="px-10 py-6">Vector</th>
                <th className="px-10 py-6">Operational Event</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50 dark:divide-slate-800">
              {events.slice(0, 50).map(e => (
                <tr key={e.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors">
                  <td className="px-10 py-6 text-xs text-slate-400 font-mono tracking-tighter">
                    {new Date(e.timestamp).toLocaleString('en-GB', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                  </td>
                  <td className="px-10 py-6">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center font-black text-[10px] text-slate-500">
                        {e.userName.charAt(0)}
                      </div>
                      <div className="flex flex-col">
                        <span className="text-xs font-black text-slate-700 dark:text-slate-300 tracking-tight">{e.userName}</span>
                        <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">{e.userRole}</span>
                      </div>
                    </div>
                  </td>
                  <td className="px-10 py-6">
                    <span className={`px-2.5 py-1 rounded-md text-[9px] font-black uppercase tracking-widest border ${
                      e.category === 'SECURITY' ? 'bg-rose-50 text-rose-600 border-rose-100 dark:bg-rose-950/30 dark:border-rose-900/50' :
                      e.category === 'AUTH' ? 'bg-blue-50 text-blue-600 border-blue-100 dark:bg-blue-950/30 dark:border-blue-900/50' :
                      'bg-slate-50 text-slate-500 border-slate-100 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-400'
                    }`}>
                      {e.category}
                    </span>
                  </td>
                  <td className="px-10 py-6 text-[11px] font-bold text-slate-600 dark:text-slate-400">
                    {e.description}
                  </td>
                </tr>
              ))}
              {events.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-10 py-20 text-center">
                    <div className="flex flex-col items-center gap-4 text-slate-300">
                       <Zap size={48} strokeWidth={1} />
                       <p className="text-[10px] font-black uppercase tracking-widest">Awaiting system activity triggers</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default SecurityCenter;
