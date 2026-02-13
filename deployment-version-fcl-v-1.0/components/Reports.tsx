
import React, { useMemo, useState } from 'react';
import { VisitationLog, Patient } from '../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Download, FileText, TrendingUp, Clock, ShieldAlert, MapPin, Calendar, Building2 } from 'lucide-react';

interface ReportsProps {
  logs: VisitationLog[];
  patients: Patient[];
  canExport?: boolean;
  facilityName?: string;
}

const Reports: React.FC<ReportsProps> = ({ logs, patients, canExport = false, facilityName = "Clinical Facility" }) => {
  const [dateFilter, setDateFilter] = useState<'all' | 'today' | 'month' | 'year'>('all');

  const getDurationMinutes = (start: string, end: string | null) => {
    if (!end) return 0;
    try {
      const [h1, m1] = start.split(':').map(Number);
      const [h2, m2] = end.split(':').map(Number);
      return (h2 * 60 + m2) - (h1 * 60 + m1);
    } catch (e) {
      return 0;
    }
  };

  const filteredLogs = useMemo(() => {
    const now = new Date();
    const todayStr = now.toISOString().split('T')[0];
    const monthStr = now.toISOString().slice(0, 7);
    const yearStr = now.toISOString().slice(0, 4);

    return logs.filter(log => {
      if (dateFilter === 'today') return log.date === todayStr;
      if (dateFilter === 'month') return log.date.startsWith(monthStr);
      if (dateFilter === 'year') return log.date.startsWith(yearStr);
      return true;
    });
  }, [logs, dateFilter]);

  const wardMetrics = useMemo(() => {
    const metrics: Record<string, { visits: number, uniqueCaregivers: Set<string>, breaches: number, totalMinutes: number, closedSessions: number }> = {};
    
    filteredLogs.forEach(log => {
      const patient = patients.find(p => p.id === log.patientId);
      const ward = patient?.ward || 'Unassigned';
      
      if (!metrics[ward]) {
        metrics[ward] = { visits: 0, uniqueCaregivers: new Set(), breaches: 0, totalMinutes: 0, closedSessions: 0 };
      }
      
      metrics[ward].visits += 1;
      metrics[ward].uniqueCaregivers.add(log.caregiverName);
      if (log.securityBreach || log.ipcBreach || log.behavioralBreach) {
        metrics[ward].breaches += 1;
      }
      if (log.timeOut) {
        metrics[ward].totalMinutes += getDurationMinutes(log.timeIn, log.timeOut);
        metrics[ward].closedSessions += 1;
      }
    });

    return Object.entries(metrics).map(([name, data]) => ({
      name,
      visits: data.visits,
      caregivers: data.uniqueCaregivers.size,
      breaches: data.breaches,
      avgDuration: data.closedSessions > 0 ? Math.round(data.totalMinutes / data.closedSessions) : 0
    })).sort((a, b) => b.visits - a.visits);
  }, [filteredLogs, patients]);

  const COLORS = ['#0f172a', '#3b82f6', '#6366f1', '#a855f7', '#ec4899', '#f43f5e'];

  const exportToCSV = () => {
    if (!canExport) return;
    const headers = ['Date', 'Ward', 'Patient', 'Caregiver', 'Time In', 'Time Out', 'Breaches', 'Remarks'];
    const rows = filteredLogs.map(log => {
      const p = patients.find(pat => pat.id === log.patientId);
      const breachStr = [
        log.securityBreach ? 'Security' : '',
        log.ipcBreach ? 'IPC' : '',
        log.behavioralBreach ? 'Behavioral' : ''
      ].filter(Boolean).join('|') || 'None';
      
      return [
        log.date,
        p?.ward || 'Unknown',
        log.patientName,
        log.caregiverName,
        log.timeIn,
        log.timeOut || 'Active',
        breachStr,
        log.remarks.replace(/,/g, ';').replace(/\n/g, ' ')
      ];
    });

    const csvContent = [headers, ...rows].map(e => e.join(",")).join("\n");
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `ward_report_${facilityName}_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="max-w-7xl mx-auto space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Building2 size={16} className="text-blue-600" />
            <span className="text-[10px] font-black uppercase text-blue-600 tracking-[0.2em]">{facilityName}</span>
          </div>
          <h1 className="text-4xl font-black text-slate-900 dark:text-white tracking-tighter uppercase">Utilization Reports</h1>
          <p className="text-slate-500 font-medium text-sm mt-1">Advanced data analytics for program compliance and ward throughput.</p>
        </div>
        
        <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
          <div className="flex bg-white dark:bg-slate-900 p-1.5 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm w-full lg:w-auto">
            {(['all', 'today', 'month', 'year'] as const).map(f => (
              <button 
                key={f}
                onClick={() => setDateFilter(f)}
                className={`flex-1 lg:px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${dateFilter === f ? 'bg-slate-900 dark:bg-blue-600 text-white shadow-lg' : 'text-slate-400 hover:text-slate-600'}`}
              >
                {f}
              </button>
            ))}
          </div>
          {canExport && (
            <button 
              onClick={exportToCSV}
              className="w-full lg:w-auto bg-blue-600 text-white px-8 py-3.5 rounded-2xl font-black uppercase tracking-widest text-[10px] flex items-center justify-center gap-3 hover:bg-blue-700 shadow-xl shadow-blue-600/20 active:scale-95 transition-all"
            >
              <Download size={16} /> Export CSV
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
         <div className="bg-white dark:bg-slate-900 p-8 rounded-[2rem] border border-slate-100 dark:border-slate-800 shadow-sm flex flex-col justify-between">
            <div className="w-12 h-12 bg-slate-50 dark:bg-slate-800 rounded-2xl flex items-center justify-center mb-6 shadow-inner"><TrendingUp size={24} className="text-slate-900 dark:text-blue-400" /></div>
            <div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Total Visistations</p>
              <p className="text-3xl font-black text-slate-900 dark:text-white">{filteredLogs.length}</p>
            </div>
         </div>
         <div className="bg-white dark:bg-slate-900 p-8 rounded-[2rem] border border-slate-100 dark:border-slate-800 shadow-sm flex flex-col justify-between">
            <div className="w-12 h-12 bg-blue-50 dark:bg-blue-900/30 rounded-2xl flex items-center justify-center mb-6 shadow-inner"><MapPin size={24} className="text-blue-600" /></div>
            <div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Active Ward Units</p>
              <p className="text-3xl font-black text-slate-900 dark:text-white">{wardMetrics.length}</p>
            </div>
         </div>
         <div className="bg-white dark:bg-slate-900 p-8 rounded-[2rem] border border-slate-100 dark:border-slate-800 shadow-sm flex flex-col justify-between">
            <div className="w-12 h-12 bg-emerald-50 dark:bg-emerald-900/30 rounded-2xl flex items-center justify-center mb-6 shadow-inner"><Clock size={24} className="text-emerald-600" /></div>
            <div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Avg. Visitation Stay</p>
              <p className="text-3xl font-black text-slate-900 dark:text-white">{wardMetrics.length > 0 ? Math.round(wardMetrics.reduce((acc, curr) => acc + curr.avgDuration, 0) / wardMetrics.length) : 0} <span className="text-xs text-slate-300">mins</span></p>
            </div>
         </div>
         <div className="bg-rose-50 dark:bg-rose-950/20 p-8 rounded-[2rem] border border-rose-100 dark:border-rose-900/50 shadow-sm flex flex-col justify-between">
            <div className="w-12 h-12 bg-rose-100 dark:bg-rose-900/40 rounded-2xl flex items-center justify-center mb-6"><ShieldAlert size={24} className="text-rose-600" /></div>
            <div>
              <p className="text-[10px] font-black text-rose-400 uppercase tracking-widest mb-1">Total Unit Breaches</p>
              <p className="text-3xl font-black text-rose-900 dark:text-rose-400">{wardMetrics.reduce((acc, curr) => acc + curr.breaches, 0)}</p>
            </div>
         </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 p-10 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-sm">
          <div className="flex justify-between items-center mb-10">
            <div>
              <h3 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">Ward Utilization Analytics</h3>
              <p className="text-xs text-slate-400 font-medium">Visitor volume distribution across ward infrastructure</p>
            </div>
            <Calendar size={20} className="text-slate-200" />
          </div>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={wardMetrics} layout="vertical" margin={{ left: 20, right: 20 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#f1f5f9" />
                <XAxis type="number" hide />
                <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 10, fontWeight: 800}} width={140} />
                <Tooltip 
                  cursor={{fill: '#f8fafc'}}
                  contentStyle={{borderRadius: '16px', border: 'none', boxShadow: '0 10px 30px rgba(0,0,0,0.1)', fontWeight: 800, textTransform: 'uppercase', fontSize: '10px'}}
                />
                <Bar dataKey="visits" fill="#3b82f6" radius={[0, 6, 6, 0]} barSize={24} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-10 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-sm flex flex-col">
           <div className="mb-8">
             <h3 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">Breach Vector Analysis</h3>
             <p className="text-xs text-slate-400 font-medium">Protocol violations by ward unit</p>
           </div>
           <div className="flex-1 flex flex-col items-center justify-center">
             <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={wardMetrics.filter(m => m.breaches > 0)}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={85}
                      paddingAngle={5}
                      dataKey="breaches"
                    >
                      {wardMetrics.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
             </div>
             <div className="grid grid-cols-2 gap-x-6 gap-y-3 mt-8 w-full">
                {wardMetrics.slice(0, 6).map((m, i) => (
                  <div key={m.name} className="flex items-center gap-2 overflow-hidden">
                    <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{backgroundColor: COLORS[i % COLORS.length]}} />
                    <span className="text-[9px] font-black text-slate-500 uppercase truncate tracking-tight">{m.name}</span>
                  </div>
                ))}
             </div>
           </div>
        </div>
      </div>
    </div>
  );
};

export default Reports;
