
import React, { useState, useEffect } from 'react';
import { X, Save, User, UserPlus, Trash2, MapPin, Ban, Edit2, RotateCcw, ClipboardList, ShieldAlert, Key, ShieldX } from 'lucide-react';
import { Patient, UserRole, VisitationLog, Caregiver, StaffMember } from '../types';

interface PatientFormProps {
  currentUser: StaffMember;
  onSave: (patient: Patient) => void;
  onClose: () => void;
  onRegisterCaregiver: () => void;
  onEditCaregiver: (caregiver: Caregiver) => void;
  allLogs: VisitationLog[];
  initialPatient?: Patient;
  currentUserRole: UserRole;
  pendingCaregivers?: Caregiver[];
}

const PatientForm: React.FC<PatientFormProps> = ({ 
  currentUser,
  onSave, 
  onClose, 
  onRegisterCaregiver,
  onEditCaregiver,
  allLogs, 
  initialPatient, 
  currentUserRole,
  pendingCaregivers = []
}) => {
  const [firstName, setFirstName] = useState(initialPatient?.firstName || '');
  const [lastName, setLastName] = useState(initialPatient?.lastName || '');
  const [ward, setWard] = useState(initialPatient?.ward || '');
  const [caregivers, setCaregivers] = useState<Caregiver[]>(initialPatient?.caregivers || []);
  const [isDischarged, setIsDischarged] = useState(initialPatient?.isDischarged || false);
  
  const [showPinGate, setShowPinGate] = useState(false);
  const [enteredPin, setEnteredPin] = useState('');
  const [pinError, setPinError] = useState(false);

  // Authorization check for administrative actions
  const isSuper = currentUserRole === 'Professional' || currentUserRole === 'Admin' || currentUserRole === 'CCR';

  useEffect(() => {
    if (pendingCaregivers.length > 0) {
      setCaregivers(prev => {
        const updated = [...prev];
        pendingCaregivers.forEach(pending => {
          const index = updated.findIndex(c => c.id === pending.id);
          if (index !== -1) {
            updated[index] = pending;
          } else {
            updated.push(pending);
          }
        });
        return updated;
      });
    }
  }, [pendingCaregivers]);

  const handleRemoveCaregiver = (id: string) => {
    if (!isSuper) return;
    if (confirm("Revoke this caregiver's authorization permanently?")) {
      setCaregivers(prev => prev.filter(c => c.id !== id));
    }
  };

  const handleToggleSuspension = (id: string) => {
    if (!isSuper) return;
    setCaregivers(prev => prev.map(c => 
      c.id === id ? { ...c, isSuspended: !c.isSuspended } : c
    ));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!firstName || !lastName || !ward) return;

    // Check if patient is being discharged for the first time
    const isActuallyDischargingNow = isDischarged && !initialPatient?.isDischarged;
    
    if (isActuallyDischargingNow && !showPinGate) {
      setShowPinGate(true);
      return;
    }

    commitSave();
  };

  const commitSave = () => {
    const patientId = initialPatient?.id || crypto.randomUUID();
    onSave({
      id: patientId,
      firstName,
      lastName,
      ward,
      caregivers,
      isDischarged
    });
  };

  const handleVerifyPin = () => {
    if (enteredPin === currentUser.pin) {
      commitSave();
    } else {
      setPinError(true);
      setEnteredPin('');
      setTimeout(() => setPinError(false), 2000);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/70 backdrop-blur-md flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-slate-900 w-full max-w-4xl rounded-[2.5rem] shadow-2xl flex flex-col overflow-hidden animate-in fade-in zoom-in duration-300 border border-slate-100 dark:border-slate-800">
        <div className="px-10 py-8 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50/50 dark:bg-slate-800/20">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-slate-900 dark:bg-blue-600 text-white rounded-2xl shadow-lg">
              <User size={24} />
            </div>
            <div>
              <h2 className="text-2xl font-black text-slate-900 dark:text-slate-50 tracking-tight">
                {initialPatient ? 'Update Patient Record' : 'Ward Registry Enrollment'}
              </h2>
              <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">Manage patient location and authorized visitor whitelist.</p>
            </div>
          </div>
          <button onClick={onClose} className="p-3 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full text-slate-400 transition-all shadow-sm"><X size={24} /></button>
        </div>

        {showPinGate ? (
          <div className="p-12 flex flex-col items-center text-center space-y-8 animate-in slide-in-from-bottom-8 duration-500">
             <div className="w-20 h-20 bg-rose-50 dark:bg-rose-950/30 text-rose-600 rounded-[2rem] flex items-center justify-center ring-8 ring-rose-50/50 dark:ring-rose-900/10">
                <ShieldAlert size={40} />
             </div>
             <div className="max-w-md">
                <h3 className="text-2xl font-black text-slate-900 dark:text-white uppercase tracking-tight">Security Clearance Required</h3>
                <p className="text-slate-500 dark:text-slate-400 text-sm mt-3 font-medium">Discharging a patient removes them from the active registry. Please verify your operator identity to proceed.</p>
             </div>
             
             <div className="w-full max-w-xs space-y-4">
                <div className="relative">
                   <Key size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                   <input 
                      autoFocus
                      type="password"
                      maxLength={4}
                      className={`w-full pl-12 pr-4 py-5 bg-slate-50 dark:bg-slate-800 border-2 rounded-2xl text-center text-3xl font-black tracking-[0.5em] outline-none transition-all ${pinError ? 'border-rose-500 animate-shake' : 'border-slate-100 dark:border-slate-700 focus:border-blue-500'}`}
                      value={enteredPin}
                      onChange={(e) => setEnteredPin(e.target.value.replace(/\D/g, ''))}
                      placeholder="****"
                   />
                </div>
                <div className="flex gap-3">
                   <button type="button" onClick={() => setShowPinGate(false)} className="flex-1 py-4 text-slate-400 font-bold text-xs uppercase tracking-widest">Abort Action</button>
                   <button 
                      type="button" 
                      onClick={handleVerifyPin}
                      disabled={enteredPin.length !== 4}
                      className="flex-1 py-4 bg-rose-600 text-white rounded-xl font-black uppercase text-xs tracking-widest shadow-xl shadow-rose-500/20 active:scale-95 transition-all disabled:opacity-50"
                   >
                      Verify PIN
                   </button>
                </div>
             </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-10 space-y-10 overflow-y-auto max-h-[75vh] custom-scrollbar bg-white dark:bg-slate-900">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
              <div className="lg:col-span-4 space-y-8">
                <div className="p-8 bg-slate-50 dark:bg-slate-800/40 rounded-[2.5rem] border border-slate-100 dark:border-slate-700 flex flex-col items-center justify-center text-center">
                  <div className="w-24 h-24 bg-white dark:bg-slate-800 rounded-[2rem] shadow-inner flex items-center justify-center mb-6 text-slate-300 dark:text-slate-600">
                    <ClipboardList size={48} />
                  </div>
                  <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">Patient Status</h4>
                  <label className="flex items-center gap-3 cursor-pointer group mb-4">
                    <div className={`w-12 h-6 rounded-full transition-colors relative ${isDischarged ? 'bg-rose-500' : 'bg-emerald-500'}`}>
                      <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${isDischarged ? 'left-7' : 'left-1'}`} />
                    </div>
                    <input type="checkbox" className="hidden" checked={isDischarged} onChange={e => setIsDischarged(e.target.checked)} />
                    <span className={`text-[10px] font-black uppercase tracking-widest ${isDischarged ? 'text-rose-500' : 'text-emerald-500'}`}>
                      {isDischarged ? 'Discharged' : 'Active'}
                    </span>
                  </label>
                  <p className="text-[9px] text-slate-400 leading-relaxed font-bold uppercase tracking-tighter">
                    Discharged patients are removed from the registry and archived in the vault.
                  </p>
                </div>
              </div>

              <div className="lg:col-span-8 space-y-10">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Legal First Name</label>
                    <input
                      required
                      type="text"
                      className="w-full px-6 py-4 border border-slate-200 dark:border-slate-700 rounded-2xl text-slate-900 dark:text-slate-100 bg-white dark:bg-slate-800 focus:ring-4 focus:ring-slate-900/5 outline-none transition-all font-bold"
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Legal Last Name</label>
                    <input
                      required
                      type="text"
                      className="w-full px-6 py-4 border border-slate-200 dark:border-slate-700 rounded-2xl text-slate-900 dark:text-slate-100 bg-white dark:bg-slate-800 focus:ring-4 focus:ring-slate-900/5 outline-none transition-all font-bold"
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2 md:col-span-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Ward / Unit</label>
                    <div className="relative">
                      <MapPin size={18} className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300" />
                      <input
                        required
                        type="text"
                        className="w-full pl-14 pr-6 py-4 border border-slate-200 dark:border-slate-700 rounded-2xl text-slate-900 dark:text-slate-100 bg-white dark:bg-slate-800 focus:ring-4 focus:ring-slate-900/5 outline-none transition-all font-bold"
                        value={ward}
                        onChange={(e) => setWard(e.target.value)}
                        placeholder="e.g. Ward 4B, Intensive Care"
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-6">
                  <div className="flex justify-between items-center">
                    <div>
                      <h3 className="text-lg font-black text-slate-900 dark:text-slate-50 tracking-tight">Authorized Caregivers</h3>
                      <p className="text-xs text-slate-400 font-medium">Identity capture required for each authorized guest.</p>
                    </div>
                    <button 
                      type="button" 
                      onClick={onRegisterCaregiver}
                      className="flex items-center gap-2 px-5 py-2.5 bg-slate-900 dark:bg-blue-600 text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:brightness-110 transition-all shadow-lg active:scale-95"
                    >
                      <UserPlus size={14} /> Add Caregiver
                    </button>
                  </div>

                  <div className="space-y-3">
                    {caregivers.length === 0 ? (
                      <div className="py-12 border-2 border-dashed border-slate-100 dark:border-slate-800 rounded-[2rem] flex flex-col items-center justify-center text-slate-300">
                         <UserPlus size={40} strokeWidth={1} className="mb-2" />
                         <p className="text-[10px] font-black uppercase tracking-widest">No authorized caregivers registered</p>
                      </div>
                    ) : (
                      caregivers.map((cg) => (
                        <div key={cg.id} className={`flex items-center justify-between p-5 rounded-[1.5rem] border transition-all ${cg.isSuspended ? 'bg-rose-50 dark:bg-rose-950/20 border-rose-200 dark:border-rose-900/50' : 'bg-white dark:bg-slate-800 border-slate-100 dark:border-slate-700 shadow-sm hover:shadow-md'}`}>
                          <div className="flex items-center gap-4">
                            <div className={`w-12 h-12 rounded-xl overflow-hidden flex items-center justify-center font-black relative ${cg.isSuspended ? 'bg-rose-200 text-rose-700' : 'bg-blue-100 text-blue-600 dark:bg-blue-900/50'}`}>
                              {cg.photo ? <img src={cg.photo} className={`w-full h-full object-cover ${cg.isSuspended ? 'grayscale opacity-50' : ''}`} /> : <User size={20} />}
                              {cg.isSuspended && <div className="absolute inset-0 flex items-center justify-center text-rose-600"><ShieldX size={20} /></div>}
                            </div>
                            <div>
                              <div className="flex items-center gap-2">
                                <p className={`text-sm font-black ${cg.isSuspended ? 'text-rose-900 dark:text-rose-100' : 'text-slate-900 dark:text-slate-100'}`}>
                                  {cg.firstName} {cg.lastName}
                                </p>
                                {cg.isSuspended && (
                                  <span className="px-2 py-0.5 bg-rose-600 text-white text-[8px] font-black uppercase tracking-widest rounded-md animate-pulse">Suspended</span>
                                )}
                              </div>
                              <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">
                                {cg.idType} • Identity Verified
                              </p>
                            </div>
                          </div>
                          
                          {isSuper && (
                            <div className="flex items-center gap-1">
                              <button 
                                type="button" 
                                onClick={() => onEditCaregiver(cg)}
                                className="p-2.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-all"
                                title="Edit Details"
                              >
                                <Edit2 size={16} />
                              </button>
                              
                              {/* RESTORED SUSPEND ABILITY WITH MODERN UI FEEDBACK */}
                              <button 
                                type="button" 
                                onClick={() => handleToggleSuspension(cg.id)}
                                className={`p-2.5 rounded-lg transition-all ${cg.isSuspended ? 'text-emerald-500 bg-emerald-50 dark:bg-emerald-900/20 hover:bg-emerald-100' : 'text-amber-500 bg-amber-50 dark:bg-amber-900/20 hover:bg-amber-100'}`}
                                title={cg.isSuspended ? 'Reactivate Access' : 'Suspend Access'}
                              >
                                {cg.isSuspended ? <RotateCcw size={16} /> : <Ban size={16} />}
                              </button>
                              
                              <button 
                                type="button" 
                                onClick={() => handleRemoveCaregiver(cg.id)}
                                className="p-2.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/20 rounded-lg transition-all"
                                title="Remove permanently"
                              >
                                <Trash2 size={16} />
                              </button>
                            </div>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-4 pt-10 border-t border-slate-100 dark:border-slate-800">
              <button type="button" onClick={onClose} className="px-8 py-4 text-slate-500 font-bold hover:bg-slate-50 dark:hover:bg-slate-800 rounded-2xl transition-all">Cancel</button>
              <button type="submit" className="px-14 py-4 bg-slate-900 dark:bg-blue-600 text-white rounded-2xl font-black shadow-2xl shadow-slate-900/20 hover:brightness-110 active:scale-95 transition-all flex items-center gap-3">
                <Save size={20} /> Commit to Registry
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default PatientForm;
