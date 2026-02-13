
import React, { useState, useMemo } from 'react';
import { X, Save, MessageSquare, AlertTriangle, ShieldCheck, MapPin, User, ChevronRight, Fingerprint, Users, Ban, Lock, Edit3 } from 'lucide-react';
import { VisitationLog, StaffMember, Patient, Caregiver } from '../types';
import { BREACH_TYPES } from '../constants';

interface LogFormProps {
  currentUser: StaffMember;
  patients: Patient[];
  activeLogs: VisitationLog[];
  allLogs: VisitationLog[];
  onSave: (log: VisitationLog) => void;
  onClose: () => void;
  initialLog?: VisitationLog;
}

const LogForm: React.FC<LogFormProps> = ({ currentUser, patients, activeLogs, allLogs, onSave, onClose, initialLog }) => {
  const availableWards = useMemo(() => {
    const wards = patients.filter(p => !p.isDischarged).map(p => p.ward).filter(Boolean);
    return Array.from(new Set(wards)).sort();
  }, [patients]);

  const [selectedWard, setSelectedWard] = useState<string>(() => {
    if (initialLog) {
      const p = patients.find(p => p.id === initialLog.patientId);
      return p?.ward || '';
    }
    return '';
  });

  const [selectedPatientId, setSelectedPatientId] = useState(initialLog?.patientId || '');
  const [selectedCaregiverHash, setSelectedCaregiverHash] = useState(initialLog?.caregiverHash || '');
  const [remarks, setRemarks] = useState(initialLog?.remarks || '');
  
  const [breaches, setBreaches] = useState({
    securityBreach: initialLog?.securityBreach || false,
    ipcBreach: initialLog?.ipcBreach || false,
    behavioralBreach: initialLog?.behavioralBreach || false
  });

  const [breachComments, setBreachComments] = useState({
    securityBreachComment: initialLog?.securityBreachComment || '',
    ipcBreachComment: initialLog?.ipcBreachComment || '',
    behavioralBreachComment: initialLog?.behavioralBreachComment || ''
  });

  const isEdit = !!initialLog;
  
  const filteredPatients = useMemo(() => {
    if (!selectedWard) return [];
    return patients.filter(p => p.ward === selectedWard && !p.isDischarged);
  }, [selectedWard, patients]);

  const selectedPatient = patients.find(p => p.id === selectedPatientId);
  
  const availableCaregivers = useMemo(() => {
    if (!selectedPatient) return [];
    return selectedPatient.caregivers.filter(c => !c.isSuspended);
  }, [selectedPatient]);

  const selectedCaregiver = selectedPatient?.caregivers.find(c => c.hash === selectedCaregiverHash);
  
  const existingActiveVisit = useMemo(() => {
    if (isEdit) return null;
    return activeLogs.find(l => l.patientId === selectedPatientId && !l.timeOut);
  }, [selectedPatientId, activeLogs, isEdit]);

  const patientIsBusy = !!existingActiveVisit;

  const getBreachStatus = (hash: string) => {
    if (!hash) return false;
    return allLogs.some(l => 
      l.caregiverHash === hash && 
      (l.securityBreach || l.ipcBreach || l.behavioralBreach)
    );
  };

  const hasBreachHistory = useMemo(() => getBreachStatus(selectedCaregiverHash), [selectedCaregiverHash, allLogs]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPatientId || !selectedCaregiver) return;
    if (patientIsBusy) return;

    const now = new Date();
    const updatedLog: VisitationLog = {
      ...(initialLog || {
        id: crypto.randomUUID(),
        date: now.toISOString().split('T')[0],
        timeIn: now.toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' }),
        timeOut: null,
        recordedBy: `${currentUser.firstName} ${currentUser.lastName}`,
        isSynced: false
      }),
      patientId: selectedPatientId,
      patientName: `${selectedPatient?.firstName} ${selectedPatient?.lastName}`,
      caregiverName: `${selectedCaregiver.firstName} ${selectedCaregiver.lastName}`,
      caregiverHash: selectedCaregiver.hash,
      remarks,
      ...breaches,
      ...breachComments,
      isSynced: false,
      lastEditedBy: isEdit ? `${currentUser.firstName} ${currentUser.lastName}` : initialLog?.lastEditedBy
    };

    onSave(updatedLog);
  };

  return (
    <div className="fixed inset-0 bg-slate-900/70 backdrop-blur-md flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-slate-900 w-full max-w-3xl rounded-[2rem] shadow-2xl flex flex-col overflow-hidden animate-in fade-in zoom-in duration-300 border border-slate-100 dark:border-slate-800">
        <div className={`px-8 py-6 border-b dark:border-slate-800 flex justify-between items-center ${isEdit ? 'bg-amber-50/50 dark:bg-amber-900/10' : 'bg-slate-50 dark:bg-slate-800/50'}`}>
          <div className="flex items-center gap-3">
            {isEdit ? <Edit3 className="text-amber-600 dark:text-amber-400" size={24} /> : <div className="p-2 bg-blue-600 rounded-xl"><Save size={20} className="text-white" /></div>}
            <div>
              <h2 className="text-2xl font-black text-slate-900 dark:text-slate-50 tracking-tight">
                {isEdit ? 'Authorized Clinical Edit' : 'New Visitation Record'}
              </h2>
              <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 dark:text-slate-400">Security & Protocol Compliance Shell</p>
            </div>
          </div>
          <button onClick={onClose} className="p-3 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-full text-slate-400 transition-colors"><X size={24} /></button>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-8 overflow-y-auto max-h-[75vh] bg-white dark:bg-slate-900 custom-scrollbar">
          <div className="space-y-8">
            {patientIsBusy && (
              <div className="p-5 bg-amber-50 dark:bg-amber-950/20 border-2 border-amber-200 dark:border-amber-900/50 rounded-[1.5rem] flex items-start gap-4 animate-in slide-in-from-top-4 duration-500">
                <div className="p-3 bg-amber-100 dark:bg-amber-900/50 text-amber-700 dark:text-amber-400 rounded-2xl shrink-0"><Users size={24} /></div>
                <div>
                  <h3 className="text-sm font-black text-amber-900 dark:text-amber-300 uppercase tracking-tight">Concurrent Visitation Alert</h3>
                  <p className="text-xs text-amber-800 dark:text-amber-400 font-bold leading-relaxed mt-1">
                    System check indicates <span className="underline">{existingActiveVisit?.caregiverName}</span> is already logged.
                  </p>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <div className="space-y-3">
                <label className="text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest flex items-center gap-2">
                  <MapPin size={12} className="text-blue-600 dark:text-blue-400" /> Ward
                </label>
                <select
                  disabled={isEdit}
                  required
                  className="w-full px-5 py-4 border border-slate-200 dark:border-slate-700 rounded-2xl text-slate-900 dark:text-slate-100 bg-white dark:bg-slate-800 font-bold focus:ring-4 focus:ring-blue-500/10 outline-none transition-all shadow-sm appearance-none cursor-pointer"
                  value={selectedWard}
                  onChange={(e) => {
                    setSelectedWard(e.target.value);
                    setSelectedPatientId('');
                    setSelectedCaregiverHash('');
                  }}
                >
                  <option value="">-- Unit --</option>
                  {availableWards.map(w => (
                    <option key={w} value={w}>{w}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-3">
                <label className="text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest flex items-center gap-2">
                  <User size={12} className="text-blue-600 dark:text-blue-400" /> Patient
                </label>
                <select
                  disabled={!selectedWard || isEdit}
                  required
                  className="w-full px-5 py-4 border border-slate-200 dark:border-slate-700 rounded-2xl text-slate-900 dark:text-slate-100 bg-white dark:bg-slate-800 font-bold focus:ring-4 focus:ring-blue-500/10 outline-none transition-all shadow-sm appearance-none cursor-pointer"
                  value={selectedPatientId}
                  onChange={(e) => {
                    setSelectedPatientId(e.target.value);
                    setSelectedCaregiverHash('');
                  }}
                >
                  <option value="">-- Select Profile --</option>
                  {filteredPatients.map(p => (
                    <option key={p.id} value={p.id}>{p.firstName} {p.lastName}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-3">
                <label className="text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest flex items-center gap-2">
                  <Fingerprint size={12} className="text-blue-600 dark:text-blue-400" /> Caregiver
                </label>
                <div className="relative">
                  <select
                    disabled={!selectedPatientId || isEdit}
                    required
                    className={`w-full px-5 py-4 border rounded-2xl text-slate-900 dark:text-slate-100 bg-white dark:bg-slate-800 font-bold focus:ring-4 focus:ring-blue-500/10 outline-none transition-all shadow-sm appearance-none cursor-pointer ${
                      hasBreachHistory ? 'border-amber-400 ring-2 ring-amber-500/10' : 'border-slate-200 dark:border-slate-700'
                    }`}
                    value={selectedCaregiverHash}
                    onChange={(e) => setSelectedCaregiverHash(e.target.value)}
                  >
                    <option value="">-- Select Guest --</option>
                    {availableCaregivers.map(cg => (
                      <option key={cg.hash} value={cg.hash}>{cg.firstName} {cg.lastName}</option>
                    ))}
                  </select>
                  {hasBreachHistory && (
                    <div className="absolute -top-2 -right-1">
                      <div className="bg-amber-500 text-white p-1 rounded-full shadow-lg" title="Breach History Detected">
                        <AlertTriangle size={10} strokeWidth={3} />
                      </div>
                    </div>
                  )}
                </div>
                {!availableCaregivers.length && selectedPatientId && (
                  <p className="text-[9px] text-rose-500 font-black uppercase tracking-tight mt-1">No Authorized Guests Registered</p>
                )}
              </div>
            </div>

            <div className="space-y-4">
              <label className="text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest">Protocol Compliance & Observations</label>
              <div className="space-y-4">
                {BREACH_TYPES.map(type => (
                  <div key={type.id} className="space-y-2">
                    <label className={`flex items-center gap-3 p-4 border rounded-2xl cursor-pointer transition-all bg-white dark:bg-slate-800 shadow-sm ${
                      breaches[type.id as keyof typeof breaches] ? 'border-rose-600 ring-2 ring-rose-500/20' : 'border-slate-100 dark:border-slate-700 hover:border-slate-200 dark:hover:border-slate-600'
                    }`}>
                      <input
                        type="checkbox"
                        className="w-5 h-5 rounded-lg border-slate-300 dark:border-slate-600 text-rose-600 focus:ring-rose-500"
                        checked={breaches[type.id as keyof typeof breaches]}
                        onChange={(e) => setBreaches({...breaches, [type.id]: e.target.checked})}
                      />
                      <span className="text-xs font-black text-slate-800 dark:text-slate-200 uppercase tracking-tight">{type.label}</span>
                    </label>
                    {breaches[type.id as keyof typeof breaches] && (
                      <div className="animate-in slide-in-from-top-2 duration-300 pl-4">
                        <textarea
                          required
                          className="w-full px-5 py-3 border-2 border-rose-100 dark:border-rose-900/50 rounded-xl bg-rose-50/30 dark:bg-rose-950/10 text-slate-900 dark:text-slate-50 outline-none focus:border-rose-500 transition-all text-[11px] font-bold"
                          placeholder={`Specify details regarding the ${type.label} violation...`}
                          value={breachComments[`${type.id}Comment` as keyof typeof breachComments]}
                          onChange={(e) => setBreachComments({...breachComments, [`${type.id}Comment`]: e.target.value})}
                        />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              <label className="text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest flex items-center gap-2">
                <MessageSquare size={12} className="text-slate-500 dark:text-slate-400" /> Log Observations
              </label>
              <textarea
                className="w-full px-5 py-4 border border-slate-200 dark:border-slate-700 rounded-2xl text-slate-900 dark:text-slate-50 bg-white dark:bg-slate-800 outline-none focus:ring-4 focus:ring-blue-500/10 min-h-[100px] transition-all shadow-sm font-medium"
                placeholder="General visitation remarks..."
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
              />
            </div>
          </div>

          <div className="flex justify-end gap-4 pt-6 border-t border-slate-100 dark:border-slate-800">
            <button type="button" onClick={onClose} className="px-10 py-4 text-slate-600 dark:text-slate-400 font-bold hover:bg-slate-50 dark:hover:bg-slate-800 rounded-2xl transition-all">Cancel</button>
            <button 
              type="submit" 
              disabled={patientIsBusy || (availableCaregivers.length === 0 && !isEdit && !!selectedPatientId)}
              className={`px-14 py-4 rounded-2xl font-black shadow-xl transition-all active:scale-95 disabled:opacity-30 flex items-center gap-3 ${isEdit ? 'bg-amber-600 hover:bg-amber-700 text-white' : 'bg-slate-900 dark:bg-blue-600 text-white'}`}
            >
              {isEdit ? 'Commit Authorization' : 'Authorize Visit'}
              <ChevronRight size={18} />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default LogForm;
