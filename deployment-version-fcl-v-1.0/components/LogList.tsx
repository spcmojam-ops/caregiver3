
import React from 'react';
import { User, Calendar, Clock, CheckCircle2, Trash2, Edit2, LogOut } from 'lucide-react';
import { VisitationLog, StaffMember } from '../types';

interface LogListProps {
  logs: VisitationLog[];
  currentUser: StaffMember;
  onClockOut: (logId: string) => void;
  onEdit: (log: VisitationLog) => void;
  onDelete: (logId: string) => void;
  canManageLogs?: boolean;
}

const LogList: React.FC<LogListProps> = ({ logs, currentUser, onClockOut, onEdit, onDelete, canManageLogs = true }) => {
  const isSuper = (currentUser.role === 'Professional' || currentUser.role === 'Admin' || currentUser.role === 'CCR') && canManageLogs;

  const handleRowClick = (e: React.MouseEvent, log: VisitationLog) => {
    if (!canManageLogs) return;
    const target = e.target as HTMLElement;
    if (target.closest('.clock-out-btn') || target.closest('.delete-btn') || target.closest('.edit-btn')) return;
    onEdit(log);
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-[1.5rem] sm:rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-sm overflow-hidden transition-all duration-300">
      <div className="overflow-x-auto no-scrollbar">
        <table className="w-full text-left border-collapse min-w-[750px] sm:min-w-0">
          <thead>
            <tr className="bg-slate-50/50 dark:bg-slate-800/30 border-b border-slate-100 dark:border-slate-800">
              <th className="px-6 sm:px-8 py-4 sm:py-6 text-[9px] sm:text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest">Guest & Patient Profile</th>
              <th className="px-6 sm:px-8 py-4 sm:py-6 text-[9px] sm:text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest">Access Session</th>
              <th className="px-6 sm:px-8 py-4 sm:py-6 text-[9px] sm:text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest">Protocol Status</th>
              {canManageLogs && <th className="px-6 sm:px-8 py-4 sm:py-6 text-[9px] sm:text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest text-right">Control</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50 dark:divide-slate-800">
            {logs.length === 0 ? (
              <tr>
                <td colSpan={canManageLogs ? 4 : 3} className="px-8 py-16 sm:py-24 text-center">
                  <div className="flex flex-col items-center gap-3 sm:gap-4 text-slate-300 dark:text-slate-700">
                    {/* Fixed: Use className for responsive Lucide icon sizing instead of invalid sm:size prop */}
                    <Calendar className="w-10 h-10 sm:w-12 sm:h-12" strokeWidth={1} />
                    <p className="text-[9px] sm:text-[10px] font-black uppercase tracking-[0.2em]">No ward activity logged</p>
                  </div>
                </td>
              </tr>
            ) : (
              logs.map(log => {
                const hasBreach = log.securityBreach || log.ipcBreach || log.behavioralBreach;
                const isActive = !log.timeOut;
                
                return (
                  <tr 
                    key={log.id} 
                    className={`hover:bg-slate-50/50 dark:hover:bg-slate-800/20 transition-colors group ${canManageLogs ? 'cursor-pointer' : ''}`} 
                    onClick={(e) => handleRowClick(e, log)}
                  >
                    <td className="px-6 sm:px-8 py-4 sm:py-6">
                      <div className="flex items-center gap-3 sm:gap-4">
                        <div className="relative shrink-0">
                          <div className={`w-10 h-10 sm:w-12 h-12 rounded-xl sm:rounded-2xl flex items-center justify-center font-black shadow-inner text-xs sm:text-base ${isActive ? 'bg-blue-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'}`}>
                            {log.caregiverName.charAt(0)}
                          </div>
                          {isActive && (
                            <div className="absolute -top-1 -right-1 flex h-3 w-3 sm:h-4 sm:w-4">
                              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                              <span className="relative inline-flex rounded-full h-3 w-3 sm:h-4 sm:w-4 bg-emerald-500 border-2 border-white dark:border-slate-900"></span>
                            </div>
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className={`font-black text-slate-900 dark:text-slate-50 tracking-tight transition-colors text-sm sm:text-base truncate ${canManageLogs ? 'group-hover:text-blue-700 dark:group-hover:text-blue-300' : ''}`}>
                            {log.patientName}
                          </p>
                          <p className="text-[8px] sm:text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider flex items-center gap-1 sm:gap-1.5 mt-0.5 truncate">
                            <User size={10} /> {log.caregiverName}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 sm:px-8 py-4 sm:py-6">
                      <div className="flex flex-col gap-0.5 sm:gap-1">
                        <div className="flex items-center gap-1.5 sm:gap-2">
                          <span className="text-[11px] sm:text-xs font-black text-slate-900 dark:text-slate-200">{log.timeIn}</span>
                          <span className="text-slate-300 dark:text-slate-700 font-black">—</span>
                          <span className={`text-[11px] sm:text-xs font-black ${isActive ? 'text-emerald-700 dark:text-emerald-400 animate-pulse' : 'text-slate-500 dark:text-slate-400'}`}>
                            {log.timeOut || 'ACTIVE'}
                          </span>
                        </div>
                        <p className="text-[8px] sm:text-[9px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest flex items-center gap-1">
                          <Calendar size={10} /> {new Date(log.date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })}
                        </p>
                      </div>
                    </td>
                    <td className="px-6 sm:px-8 py-4 sm:py-6">
                      {hasBreach ? (
                        <div className="flex flex-wrap gap-1">
                          {log.securityBreach && <span className="px-1.5 sm:px-2 py-0.5 bg-rose-50 dark:bg-rose-950/30 text-rose-700 dark:text-rose-400 text-[8px] sm:text-[9px] font-black uppercase rounded-lg border border-rose-100 dark:border-rose-900/50">Security</span>}
                          {log.ipcBreach && <span className="px-1.5 sm:px-2 py-0.5 bg-amber-50 dark:bg-amber-950/30 text-amber-700 dark:text-amber-400 text-[8px] sm:text-[9px] font-black uppercase rounded-lg border border-amber-100 dark:border-amber-900/50">IPC</span>}
                          {log.behavioralBreach && <span className="px-1.5 sm:px-2 py-0.5 bg-purple-50 dark:bg-purple-950/30 text-purple-700 dark:text-purple-400 text-[8px] sm:text-[9px] font-black uppercase rounded-lg border border-purple-100 dark:border-purple-900/50">Behavioral</span>}
                        </div>
                      ) : (
                        <div className="flex items-center gap-1 sm:gap-1.5 text-emerald-700 dark:text-emerald-400">
                          {/* Fixed: Use className for responsive Lucide icon sizing instead of invalid sm:size prop */}
                          <CheckCircle2 className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                          <span className="text-[8px] sm:text-[10px] font-black uppercase tracking-widest">Protocol Met</span>
                        </div>
                      )}
                    </td>
                    {canManageLogs && (
                      <td className="px-6 sm:px-8 py-4 sm:py-6 text-right">
                        <div className="flex items-center justify-end gap-1.5 sm:gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          {isActive && (
                            <button 
                              onClick={(e) => { e.stopPropagation(); onClockOut(log.id); }}
                              className="clock-out-btn flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-1.5 sm:py-2 bg-emerald-600 dark:bg-emerald-700 text-white rounded-lg sm:rounded-xl text-[8px] sm:text-[9px] font-black uppercase tracking-widest hover:bg-emerald-700 transition-all active:scale-95"
                            >
                              <LogOut size={12} /> <span className="hidden sm:inline">Log Out</span>
                            </button>
                          )}
                          <button 
                            onClick={(e) => { e.stopPropagation(); onEdit(log); }}
                            className="edit-btn p-2.5 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-lg sm:rounded-xl hover:bg-slate-900 dark:hover:bg-slate-700 hover:text-white transition-all shadow-sm"
                          >
                            {/* Fixed: Use className for responsive Lucide icon sizing instead of invalid sm:size prop */}
                            <Edit2 className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                          </button>
                          {isSuper && (
                            <button 
                              onClick={(e) => { e.stopPropagation(); onDelete(log.id); }}
                              className="delete-btn p-2.5 bg-rose-50 dark:bg-rose-950/30 text-rose-600 dark:text-rose-400 hover:bg-rose-600 hover:text-white rounded-lg sm:rounded-xl transition-all border border-rose-100 dark:border-rose-900/50"
                            >
                              {/* Fixed: Use className for responsive Lucide icon sizing instead of invalid sm:size prop */}
                              <Trash2 className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    )}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default LogList;
