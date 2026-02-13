
import React, { useState, useMemo } from 'react';
import { Plus, Users, Clock, ShieldAlert, Cloud, RefreshCw, CheckCircle2, Building2, TrendingUp, Calendar, ArrowUpRight, CloudOff } from 'lucide-react';
import { VisitationLog } from '../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface DashboardProps {
  logs: VisitationLog[];
  onNewEntry: () => void;
  searchTerm: string;
  setSearchTerm: (term: string) => void;
  canLog?: boolean;
  isOnline?: boolean;
  onSync?: () => void;
  isSyncing?: boolean;
  facilityName?: string;
}

const Dashboard: React.FC<DashboardProps> = ({ 
  logs, onNewEntry, canLog = true, 
  isOnline = true, onSync, isSyncing = false,
  facilityName = "Facility"
}) => {
  const [range, setRange] = useState<'today' | 'month' | 'all'>('today');
  const lastSyncTime = localStorage.getItem('fcl_last_sync') || "Never";

  const stats = useMemo(() => {
    const now = new Date();
    const today = now.toISOString().split('T')[0];
    const filtered = logs.filter(l => range === 'all' || (range === 'today' && l.date === today) || (range === 'month' && l.date.startsWith(today.slice(0, 7))));
    
    return {
      total: filtered.length,
      active: logs.filter(l => !l.timeOut).length,
      breaches: filtered.filter(l => l.securityBreach || l.ipcBreach || l.behavioralBreach).length,
      unsynced: logs.filter(l => !l.isSynced).length
    };
  }, [logs, range]);

  const chartData = useMemo(() => {
    return [...Array(7)].map((_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (6 - i));
      const dStr = d.toISOString().split('T')[0];
      return {
        name: d.toLocaleDateString('en-US', { weekday: 'short' }),
        count: logs.filter(l => l.date === dStr).length
      };
    });
  }, [logs]);

  return (
    <div className="space-y-10 animate-in fade-in slide-in-from-bottom-6 duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div>
          <h1 className="text-5xl font-bold text-slate-900 dark:text-white tracking-tight uppercase leading-none">Clinical Status</h1>
          <p className="text-slate-500 font-medium mt-2">Activity overview for <span className="text-jamaicaBlue dark:text-blue-400 font-bold">{facilityName}</span></p>
        </div>
        
        <div className="flex items-center gap-2 p-1.5 bg-white dark:bg-slate-900 rounded-[20px] border border-slate-200 dark:border-slate-800 shadow-sm overflow-x-auto no-scrollbar">
          {['today', 'month', 'all'].map((t) => (
            <button 
              key={t} 
              onClick={() => setRange(t as any)} 
              className={`px-6 py-2 rounded-2xl text-[10px] font-bold uppercase tracking-widest transition-all duration-300 ${range === t ? 'bg-slate-900 dark:bg-blue-600 text-white shadow-xl' : 'text-slate-400 hover:text-slate-900 dark:hover:text-white'}`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: 'Volume', value: stats.total, icon: Users, color: 'blue', sub: 'Visits' },
          { label: 'Active', value: stats.active, icon: Clock, color: 'emerald', sub: 'In-Ward' },
          { label: 'Breaches', value: stats.breaches, icon: ShieldAlert, color: 'rose', sub: 'Incidents' },
          { label: 'Cloud Status', value: isOnline ? 'Linked' : 'Offline', icon: isOnline ? Cloud : CloudOff, color: isOnline ? 'blue' : 'slate', sub: `Last Sync: ${lastSyncTime}` },
        ].map((s, i) => (
          <div key={i} className="bg-white dark:bg-slate-900 p-8 rounded-5xl border border-slate-200/60 dark:border-slate-800 shadow-sm flex flex-col justify-between group hover:shadow-2xl hover:border-blue-200 dark:hover:border-blue-900 transition-all duration-500">
            <div className={`w-14 h-14 bg-${s.color}-50 dark:bg-${s.color}-950/30 rounded-2xl flex items-center justify-center text-${s.color}-600 dark:text-${s.color}-400 mb-10 shadow-inner group-hover:scale-110 transition-transform`}>
              <s.icon size={28} />
            </div>
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] mb-2">{s.label}</p>
              <div className="flex items-end justify-between">
                <p className={`text-4xl font-bold text-slate-900 dark:text-white tracking-tight ${s.label === 'Cloud Status' ? 'text-2xl' : ''}`}>{s.value}</p>
                <p className="text-[10px] font-bold text-slate-400 uppercase mb-1 max-w-[100px] text-right">{s.sub}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        <div className="xl:col-span-2 bg-white dark:bg-slate-900 p-10 rounded-5xl border border-slate-200/50 dark:border-slate-800 shadow-sm">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-12">
            <div>
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight uppercase leading-none">Visits Metric</h2>
              <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-widest mt-2">Last 7 Days Output</p>
            </div>
            {canLog && (
              <button onClick={onNewEntry} className="w-full sm:w-auto bg-jamaicaBlue text-white px-8 py-4 rounded-3xl font-bold uppercase text-[10px] tracking-widest flex items-center justify-center gap-2 hover:brightness-110 shadow-xl shadow-blue-500/10 active:scale-95 transition-all">
                <Plus size={18} /> New Entry
              </button>
            )}
          </div>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="currentColor" className="text-slate-100 dark:text-slate-800/50" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 10, fontWeight: 700}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 10, fontWeight: 700}} dx={-10} />
                <Tooltip 
                  cursor={{fill: 'currentColor', className: 'text-slate-50/50 dark:text-slate-800/30'}} 
                  contentStyle={{backgroundColor: 'white', className: 'dark:bg-slate-800 dark:border-slate-700', borderRadius: '24px', border: 'none', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.15)', fontWeight: 700, textTransform: 'uppercase', fontSize: '10px'}} 
                />
                <Bar dataKey="count" fill="#3b82f6" radius={[12, 12, 4, 4]} barSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-slate-900 dark:bg-blue-900/10 p-12 rounded-5xl text-white flex flex-col justify-between overflow-hidden relative border border-white/5 dark:border-blue-900/30">
          <div className="absolute top-0 right-0 p-8 opacity-10 rotate-12 pointer-events-none scale-150"><TrendingUp size={240} /></div>
          <div className="relative z-10">
            <h2 className="text-3xl font-bold tracking-tight uppercase leading-tight mb-6">Safe Ward<br/>Infrastructure</h2>
            <p className="text-slate-400 font-medium leading-relaxed">Protocols are live. All system events are being logged to the tamper-proof clinical ledger.</p>
          </div>
          
          <div className="relative z-10 space-y-4 mt-8">
            <div className="flex items-center gap-4 bg-white/5 backdrop-blur-xl p-5 rounded-3xl border border-white/10">
              <Calendar className="text-blue-400 shrink-0" size={24} />
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-widest opacity-40">System Date</p>
                <p className="text-sm font-bold uppercase tracking-tight">{new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</p>
              </div>
              <ArrowUpRight className="ml-auto text-slate-600" size={16} />
            </div>
            <button 
              onClick={onSync}
              disabled={!isOnline || isSyncing}
              className="w-full flex items-center gap-4 bg-white/5 backdrop-blur-xl p-5 rounded-3xl border border-white/10 hover:bg-white/10 transition-all text-left group"
            >
              <RefreshCw className={`${isSyncing ? 'animate-spin text-blue-400' : 'text-emerald-400 group-hover:rotate-180 transition-transform duration-500'}`} size={24} />
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-widest opacity-40">Cloud Node</p>
                <p className="text-sm font-bold uppercase tracking-tight">{isOnline ? (isSyncing ? 'Syncing...' : 'Sync Now') : 'Offline Mode'}</p>
              </div>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
