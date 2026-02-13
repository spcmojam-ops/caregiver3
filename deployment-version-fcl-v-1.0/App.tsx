
import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { StaffMember, VisitationLog, Patient, AppSettings, Caregiver, SystemEvent } from './types';
import { storageService } from './services/storageService';
import { cryptoService } from './services/cryptoService';
import { syncService } from './services/syncService';
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import LogForm from './components/LogForm';
import LogList from './components/LogList';
import PatientForm from './components/PatientForm';
import CaregiverForm from './components/CaregiverForm';
import StaffForm from './components/StaffForm';
import AdminCodeGate from './components/AdminCodeGate';
import ProfileModal from './components/ProfileModal';
import Reports from './components/Reports';
import SecurityCenter from './components/SecurityCenter';
import IntranetSecurityGate from './components/IntranetSecurityGate';
import { AUTO_LOGOFF_SECONDS, PROGRAM_NAME } from './constants';
import { 
  LogOut, LayoutDashboard, Database, 
  Plus, Users, UserCog, 
  Settings, Menu, Archive, ShieldCheck,
  Moon, Sun, RefreshCw, User, ClipboardList, Activity, CheckCircle,
  FileText, ShieldAlert, Key, Globe, ExternalLink, RotateCcw, Trash2,
  Edit2, CloudRain, CloudOff, CloudUpload, Shield, Lock, ShieldAlert as SecurityIcon,
  Wifi, WifiOff, Building2, Clock, Unlock, Youtube
} from 'lucide-react';

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<StaffMember | null>(null);
  const [staffList, setStaffList] = useState<StaffMember[]>([]);
  const [logs, setLogs] = useState<VisitationLog[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [systemEvents, setSystemEvents] = useState<SystemEvent[]>([]);
  const [settings, setSettings] = useState<AppSettings>(storageService.getSettings());
  const [isDarkMode, setIsDarkMode] = useState<boolean>(storageService.getTheme());
  const [isInitializing, setIsInitializing] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [lastSync, setLastSync] = useState<string | null>(localStorage.getItem('fcl_last_sync'));
  
  const [view, setView] = useState<'dashboard' | 'history' | 'patients' | 'settings' | 'staff' | 'vault' | 'reports' | 'security' | 'audit'>('dashboard');
  const [showLogForm, setShowLogForm] = useState(false);
  const [showPatientForm, setShowPatientForm] = useState(false);
  const [showCaregiverForm, setShowCaregiverForm] = useState(false);
  const [showStaffForm, setShowStaffForm] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  
  const [editingLog, setEditingLog] = useState<VisitationLog | undefined>(undefined);
  const [editingPatient, setEditingPatient] = useState<Patient | undefined>(undefined);
  const [editingCaregiver, setEditingCaregiver] = useState<Caregiver | undefined>(undefined);
  const [editingStaff, setEditingStaff] = useState<StaffMember | undefined>(undefined);
  
  const [pendingCaregivers, setPendingCaregivers] = useState<Caregiver[]>([]);
  const [isSidebarOpen, setIsSidebarOpen] = useState(() => storageService.getSidebarState()); 
  const [isAdminUnlocked, setIsAdminUnlocked] = useState(false);
  const [masterKey, setMasterKey] = useState<string | undefined>(undefined);
  const [stickyWard, setStickyWard] = useState<string>(() => storageService.getStickyWard());

  const idleTimerRef = useRef<any | null>(null);

  const isAdmin = currentUser?.role === 'Admin';
  const isClinicalRole = currentUser?.role === 'Professional' || currentUser?.role === 'CCR';
  const isStaffRole = currentUser?.role === 'Staff';

  const handleLogout = useCallback(() => {
    setCurrentUser(null);
    setMasterKey(undefined);
    setIsAdminUnlocked(false);
    setPatients([]);
    setLogs([]);
    setView('dashboard');
    if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
  }, []);

  const resetIdleTimer = useCallback(() => {
    if (!currentUser || !settings.autoLogoffEnabled) return;
    if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
    
    idleTimerRef.current = setTimeout(() => {
      handleLogout();
    }, AUTO_LOGOFF_SECONDS * 1000);
  }, [currentUser, settings.autoLogoffEnabled, handleLogout]);

  useEffect(() => {
    if (currentUser) {
      window.addEventListener('mousemove', resetIdleTimer);
      window.addEventListener('keydown', resetIdleTimer);
      window.addEventListener('touchstart', resetIdleTimer);
      resetIdleTimer();
    }
    return () => {
      window.removeEventListener('mousemove', resetIdleTimer);
      window.removeEventListener('keydown', resetIdleTimer);
      window.removeEventListener('touchstart', resetIdleTimer);
      if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
    };
  }, [currentUser, resetIdleTimer]);

  const logSystemEvent = useCallback((category: SystemEvent['category'], description: string) => {
    if (!currentUser || !masterKey) return;
    const newEvent: SystemEvent = {
      id: crypto.randomUUID(),
      timestamp: new Date().toISOString(),
      userId: currentUser.id,
      userName: `${currentUser.firstName} ${currentUser.lastName}`,
      userRole: currentUser.role,
      category,
      description
    };
    setSystemEvents(prev => {
      const updated = [newEvent, ...prev].slice(0, 1000); 
      storageService.saveSystemEvents(updated, masterKey);
      return updated;
    });
  }, [currentUser, masterKey]);

  const saveLog = (log: VisitationLog) => {
    const key = masterKey || settings.adminAccessCode; 
    const existingLogIndex = logs.findIndex(l => l.id === log.id);
    const isNew = existingLogIndex === -1;
    const updatedLogs = isNew ? [log, ...logs] : logs.map(l => l.id === log.id ? log : l);
    setLogs(updatedLogs);
    storageService.saveLogs(updatedLogs, key);
    if (masterKey) logSystemEvent('DATA', `${isNew ? 'Created' : 'Edited'} visitation log for ${log.patientName}`);
  };

  const savePatient = async (patient: Patient) => {
    const key = masterKey || settings.adminAccessCode;
    const isNew = !patients.some(p => p.id === patient.id);
    const updatedPatients = isNew ? [...patients, patient] : patients.map(p => p.id === patient.id ? patient : p);
    setPatients(updatedPatients);
    storageService.savePatients(updatedPatients, key);
    if (masterKey) logSystemEvent('REGISTRY', `${isNew ? 'Enrolled' : 'Updated'} patient: ${patient.firstName} ${patient.lastName}`);
  };

  const handleSync = useCallback(async () => {
    const key = masterKey || settings.adminAccessCode;
    if (!settings.syncUrl || isSyncing || !navigator.onLine || !key) return;
    setIsSyncing(true);
    try {
      const operatorName = currentUser ? `${currentUser.firstName} ${currentUser.lastName}` : "System";
      const rawData = JSON.stringify({ patients, logs, staffList });
      const encryptedData = await cryptoService.encryptData(rawData, key);
      const pushResult = await syncService.pushState(settings.syncUrl, settings.syncApiKey, { encrypted: encryptedData }, operatorName);
      if (pushResult.success) {
        const syncTime = new Date().toLocaleString();
        setLastSync(syncTime);
        localStorage.setItem('fcl_last_sync', syncTime);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsSyncing(false);
    }
  }, [settings.syncUrl, settings.syncApiKey, isSyncing, currentUser, masterKey, patients, logs, staffList, settings.adminAccessCode]);

  const handleAdminUnlock = async (code: string) => {
    setMasterKey(code);
    setIsAdminUnlocked(true);
    const [savedLogs, savedPatients, savedEvents] = await Promise.all([
      storageService.getLogs(code),
      storageService.getPatients(code),
      storageService.getSystemEvents(code)
    ]);
    setLogs(savedLogs);
    setPatients(savedPatients);
    setSystemEvents(savedEvents);
  };

  useEffect(() => {
    const updateOnlineStatus = () => setIsOnline(navigator.onLine);
    window.addEventListener('online', updateOnlineStatus);
    window.addEventListener('offline', updateOnlineStatus);
    setStaffList(storageService.getStaff());
    
    const loadInitialData = async () => {
       const basicLogs = await storageService.getLogs(settings.adminAccessCode);
       const basicPatients = await storageService.getPatients(settings.adminAccessCode);
       setLogs(basicLogs);
       setPatients(basicPatients);
       setIsInitializing(false);
    };
    loadInitialData();

    return () => {
      window.removeEventListener('online', updateOnlineStatus);
      window.removeEventListener('offline', updateOnlineStatus);
    };
  }, [settings.adminAccessCode]);

  useEffect(() => {
    if (isDarkMode) document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
    storageService.saveTheme(isDarkMode);
  }, [isDarkMode]);

  const handleLogin = (user: StaffMember) => {
    setCurrentUser(user);
    setView('dashboard');
  };

  const handleWardChange = (ward: string) => {
    setStickyWard(ward);
    storageService.saveStickyWard(ward);
  };

  const handleViewPatient = (patient: Patient) => {
    setEditingPatient(patient);
    setShowPatientForm(true);
  };

  const uniqueWards = useMemo(() => {
    const active = patients.filter(p => !p.isDischarged);
    const wards = active.map(p => p.ward).filter(Boolean);
    return Array.from(new Set(wards)).sort();
  }, [patients]);

  const filteredRegistryPatients = useMemo(() => {
    return patients.filter(p => !p.isDischarged && (!stickyWard || p.ward === stickyWard));
  }, [patients, stickyWard]);

  const isSensitiveArea = useMemo(() => {
    return ['security', 'staff', 'vault', 'settings', 'audit'].includes(view);
  }, [view]);

  const navItems = useMemo(() => {
    if (!currentUser) return [];
    
    const items: { id: string, label: string, icon: any, sensitive: boolean }[] = [
      { id: 'dashboard', label: 'Overview', icon: LayoutDashboard, sensitive: false },
    ];

    if (isStaffRole) {
      items.push({ id: 'history', label: 'Visitation Logs', icon: Database, sensitive: false });
    }

    if (isClinicalRole) {
      items.push({ id: 'history', label: 'Visitation Logs', icon: Database, sensitive: false });
      items.push({ id: 'patients', label: 'Registry', icon: Users, sensitive: false });
      items.push({ id: 'reports', label: 'Reports', icon: ClipboardList, sensitive: false });
    }

    if (isAdmin) {
      items.push({ id: 'reports', label: 'Reports', icon: ClipboardList, sensitive: false });
      items.push({ id: 'security', label: 'Security Center', icon: SecurityIcon, sensitive: true });
      items.push({ id: 'staff', label: 'Staff Management', icon: UserCog, sensitive: true });
      items.push({ id: 'vault', label: 'Discharge Vault', icon: Archive, sensitive: true });
      items.push({ id: 'settings', label: 'Settings', icon: Settings, sensitive: true });
    }

    return items;
  }, [currentUser, isAdmin, isClinicalRole, isStaffRole]);

  if (isInitializing) return <div className="min-h-screen bg-slate-950 flex items-center justify-center text-slate-400 font-bold text-sm tracking-widest animate-pulse uppercase">Initializing Secure Terminal...</div>;

  return (
    <IntranetSecurityGate enabled={settings.restrictToIntranet}>
      {!currentUser ? (
        <Login staffList={staffList} facilityName={settings.facilityName} onLogin={handleLogin} />
      ) : (
        <div className="flex h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-200 transition-colors duration-500 overflow-hidden font-sans selection:bg-blue-500/20">
          {isSidebarOpen && (
            <div className="fixed inset-0 bg-slate-950/40 glass-effect z-[45] lg:hidden" onClick={() => setIsSidebarOpen(false)} />
          )}

          <aside className={`fixed inset-y-0 left-0 transform transition-all duration-500 ease-out z-50 w-72 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 flex flex-col ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'} lg:relative`}>
            <div className="p-8 pb-4 shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-jamaicaBlue rounded-2xl flex items-center justify-center shadow-lg">
                  <ShieldCheck className="text-white" size={24} />
                </div>
                <div className="flex flex-col">
                  <h1 className="text-xs font-bold uppercase text-slate-900 dark:text-white leading-none">{PROGRAM_NAME}</h1>
                  <p className="text-[9px] font-semibold uppercase text-slate-400 tracking-widest mt-1">SECURE PHI NODE</p>
                </div>
              </div>
            </div>
            
            <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto custom-scrollbar">
              {navItems.map(item => (
                <button 
                  key={item.id} 
                  onClick={() => { setView(item.id as any); if (window.innerWidth < 1024) setIsSidebarOpen(false); }} 
                  className={`w-full flex items-center justify-between px-4 py-3.5 rounded-2xl text-[13px] font-semibold transition-all duration-200 group ${view === item.id ? 'bg-slate-100 dark:bg-slate-800 text-jamaicaBlue dark:text-blue-400 shadow-sm' : 'text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800/50 hover:text-slate-900 dark:hover:text-white'}`}
                >
                  <div className="flex items-center gap-3.5">
                    <item.icon size={20} className={view === item.id ? 'text-jamaicaBlue dark:text-blue-400' : 'text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-300'} />
                    <span>{item.label}</span>
                  </div>
                  {item.sensitive && !isAdminUnlocked && <Lock size={12} className="text-slate-300 dark:text-slate-600" />}
                </button>
              ))}
            </nav>

            <div className="p-6 space-y-2 shrink-0 border-t border-slate-100 dark:border-slate-800/50">
              <div className="px-4 py-2 mb-2 bg-slate-50 dark:bg-slate-800/50 rounded-xl flex items-center justify-between">
                 <span className="text-[9px] font-bold text-slate-400 uppercase">Status</span>
                 <div className="flex items-center gap-1.5">
                    <div className={`w-1.5 h-1.5 rounded-full ${isAdminUnlocked ? 'bg-emerald-500' : 'bg-slate-400'}`}></div>
                    <span className={`text-[9px] font-black uppercase ${isAdminUnlocked ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-500'}`}>
                      {isAdminUnlocked ? 'Admin Unlocked' : 'Operational'}
                    </span>
                 </div>
              </div>
              <button onClick={() => setIsDarkMode(!isDarkMode)} className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-400 font-bold text-xs uppercase tracking-widest hover:brightness-95 transition-all">
                {isDarkMode ? <Sun size={14} /> : <Moon size={14} />} {isDarkMode ? 'Light' : 'Dark'} Mode
              </button>
              <button onClick={handleLogout} className="w-full flex items-center justify-center gap-2 py-3 rounded-xl text-rose-500 font-bold text-xs uppercase tracking-widest hover:bg-rose-50 dark:hover:bg-rose-950/20 transition-all">
                <LogOut size={14} /> Sign Out
              </button>
            </div>
          </aside>

          <main className="flex-1 flex flex-col h-full overflow-hidden min-w-0">
            <header className="h-20 bg-white/70 dark:bg-slate-900/70 glass-effect border-b border-slate-200/50 dark:border-slate-800 flex items-center justify-between px-8 shrink-0 z-40">
              <div className="flex items-center gap-4">
                <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="p-2.5 bg-slate-100 dark:bg-slate-800 rounded-xl hover:bg-slate-200 dark:hover:bg-slate-700 lg:hidden">
                  <Menu size={20} className="text-slate-600 dark:text-slate-300" />
                </button>
                <div className="flex flex-col">
                  <span className="text-xs font-bold uppercase text-slate-400 tracking-[0.2em] leading-none mb-1">Clinical Terminal</span>
                  <h2 className="text-lg font-bold uppercase text-slate-900 dark:text-white leading-none tracking-tight">{settings.facilityName}</h2>
                </div>
              </div>
              
              <div className="flex items-center gap-4">
                 {isAdminUnlocked ? (
                   <div className="flex items-center gap-2 px-3 py-1.5 bg-blue-500/10 rounded-full border border-blue-500/20 text-blue-500">
                      <Shield size={14} />
                      <span className="text-[9px] font-black uppercase tracking-widest">Admin Config Enabled</span>
                   </div>
                 ) : (
                    <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-100 dark:bg-slate-800 rounded-full border border-slate-200 dark:border-slate-700 text-slate-500">
                      <Unlock size={14} />
                      <span className="text-[9px] font-black uppercase tracking-widest">Clinical Mode</span>
                   </div>
                 )}
                 <button onClick={() => setShowProfileModal(true)} className="flex items-center gap-3 pl-4 border-l border-slate-200 dark:border-slate-800 group">
                   <div className="text-right hidden sm:block">
                     <p className="text-[12px] font-bold text-slate-900 dark:text-white leading-none mb-1">{currentUser.firstName} {currentUser.lastName}</p>
                     <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest leading-none">{currentUser.role}</p>
                   </div>
                   <div className="w-10 h-10 rounded-2xl bg-jamaicaBlue dark:bg-blue-600 text-white flex items-center justify-center font-bold shadow-lg text-sm transition-transform group-hover:scale-105">
                    {currentUser.firstName[0]}
                   </div>
                 </button>
              </div>
            </header>

            <div className="flex-1 overflow-y-auto p-8 custom-scrollbar bg-slate-50 dark:bg-slate-950">
              {isSensitiveArea && !isAdminUnlocked ? (
                 <AdminCodeGate correctCode={settings.adminAccessCode} onSuccess={handleAdminUnlock} onCancel={() => setView('dashboard')} />
              ) : (
                <React.Suspense fallback={<div className="flex items-center justify-center h-full"><RefreshCw className="animate-spin text-blue-600" /></div>}>
                  {view === 'dashboard' && <Dashboard logs={logs} onNewEntry={() => setShowLogForm(true)} searchTerm={''} setSearchTerm={() => {}} facilityName={settings.facilityName} isOnline={isOnline} onSync={handleSync} isSyncing={isSyncing} canLog={true} />}
                  
                  {view === 'history' && (
                    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4">
                      <div className="flex justify-between items-end">
                        <div>
                          <h1 className="text-4xl font-bold tracking-tight uppercase text-slate-900 dark:text-white">Visitation Record</h1>
                          <p className="text-slate-500 font-medium mt-1">Real-time session management and monitoring.</p>
                        </div>
                        <button onClick={() => setShowLogForm(true)} className="bg-jamaicaBlue text-white px-8 py-4 rounded-3xl font-bold uppercase text-[11px] flex items-center gap-3 hover:brightness-110 shadow-xl transition-all active:scale-95">
                          <Plus size={18} /> Authorize New Visit
                        </button>
                      </div>
                      <LogList logs={logs} currentUser={currentUser} onClockOut={(id) => {
                        const log = logs.find(l => l.id === id);
                        if (log) {
                          saveLog({ ...log, timeOut: new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }), isSynced: false });
                          handleSync();
                        }
                      }} onEdit={(log) => { setEditingLog(log); setShowLogForm(true); }} onDelete={(id) => {
                        if (confirm("Delete this record permanently?")) {
                          const newLogs = logs.filter(l => l.id !== id);
                          setLogs(newLogs);
                          storageService.saveLogs(newLogs, masterKey || settings.adminAccessCode);
                          handleSync();
                        }
                      }} canManageLogs={true} />
                    </div>
                  )}

                  {view === 'patients' && (
                    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4">
                      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
                        <div>
                          <h1 className="text-4xl font-bold tracking-tight uppercase text-slate-900 dark:text-white">Ward Registry</h1>
                          <p className="text-slate-500 font-medium mt-1">Authorized patient profiles and caregiver whitelist.</p>
                        </div>
                        <div className="flex gap-2 w-full sm:w-auto">
                          <select className="px-4 py-3.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl text-[11px] font-bold uppercase tracking-widest outline-none shadow-sm cursor-pointer" value={stickyWard} onChange={e => handleWardChange(e.target.value)}>
                            <option value="">All Wards</option>
                            {uniqueWards.map(w => <option key={w} value={w}>{w}</option>)}
                          </select>
                          <button onClick={() => { setEditingPatient(undefined); setShowPatientForm(true); }} className="flex-1 bg-slate-900 dark:bg-blue-600 text-white px-8 py-4 rounded-3xl font-bold uppercase text-[11px] flex items-center justify-center gap-2 hover:brightness-110 shadow-2xl transition-all active:scale-95">
                            <Plus size={18} /> Enroll Patient
                          </button>
                        </div>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                        {filteredRegistryPatients.map(p => (
                          <div key={p.id} className="p-8 bg-white dark:bg-slate-900 rounded-5xl border border-slate-200/50 dark:border-slate-800 shadow-sm flex flex-col items-center text-center group hover:border-blue-400 dark:hover:border-blue-500 transition-all duration-300">
                            <div className="w-24 h-24 rounded-4xl bg-slate-50 dark:bg-slate-800 flex items-center justify-center text-slate-300 dark:text-slate-600 mb-6 group-hover:scale-105 transition-transform"><User size={48} /></div>
                            <h3 className="font-bold text-2xl text-slate-900 dark:text-white leading-tight">{p.firstName} {p.lastName}</h3>
                            <p className="text-[10px] font-bold text-jamaicaBlue dark:text-blue-400 uppercase tracking-widest mt-2">{p.ward}</p>
                            <button onClick={() => handleViewPatient(p)} className="mt-8 w-full py-4 rounded-2xl bg-slate-50 dark:bg-slate-800 text-slate-500 dark:text-slate-400 hover:bg-slate-900 dark:hover:bg-blue-600 hover:text-white text-[11px] font-bold uppercase tracking-widest transition-all">Manage Profile</button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {view === 'reports' && <Reports logs={logs} patients={patients} canExport={true} facilityName={settings.facilityName} />}

                  {view === 'security' && <SecurityCenter events={systemEvents} logs={logs} patients={patients} masterKey={masterKey} />}

                  {view === 'staff' && (
                    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4">
                      <div className="flex justify-between items-end">
                        <div>
                          <h1 className="text-4xl font-bold tracking-tight uppercase text-slate-900 dark:text-white">Operator Pool</h1>
                          <p className="text-slate-500 font-medium mt-1">Manage clinical staff access and privileges.</p>
                        </div>
                        <button onClick={() => { setEditingStaff(undefined); setShowStaffForm(true); }} className="bg-jamaicaBlue text-white px-8 py-4 rounded-3xl font-bold uppercase text-[11px] flex items-center gap-3 hover:brightness-110 shadow-xl transition-all active:scale-95">
                          <Plus size={18} /> Provision New Staff
                        </button>
                      </div>
                      <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
                        <table className="w-full text-left">
                          <thead>
                            <tr className="bg-slate-50 dark:bg-slate-800/50 text-[10px] font-bold uppercase text-slate-400 tracking-widest">
                              <th className="px-8 py-6">Staff Member</th>
                              <th className="px-8 py-6">Username</th>
                              <th className="px-8 py-6">Access Role</th>
                              <th className="px-8 py-6 text-right">Actions</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                            {staffList.map(s => (
                              <tr key={s.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors group">
                                <td className="px-8 py-6">
                                  <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center font-bold text-slate-400">{s.firstName[0]}</div>
                                    <span className="font-bold text-slate-900 dark:text-white">{s.firstName} {s.lastName}</span>
                                  </div>
                                </td>
                                <td className="px-8 py-6 text-sm text-slate-500">{s.username}</td>
                                <td className="px-8 py-6">
                                  <span className={`px-3 py-1 rounded-lg text-[10px] font-bold uppercase ${s.role === 'Admin' ? 'bg-rose-100 text-rose-700' : 'bg-blue-100 text-blue-700'}`}>{s.role}</span>
                                </td>
                                <td className="px-8 py-6 text-right">
                                  <button onClick={() => { setEditingStaff(s); setShowStaffForm(true); }} className="p-2 text-slate-400 hover:text-blue-600 transition-colors"><Edit2 size={18} /></button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  {view === 'audit' && (
                    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4">
                      <div>
                        <h1 className="text-4xl font-bold tracking-tight uppercase text-slate-900 dark:text-white">System Ledger</h1>
                        <p className="text-slate-500 font-medium mt-1">Immutable record of all clinical and security events.</p>
                      </div>
                      <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
                        <table className="w-full text-left">
                          <thead>
                            <tr className="bg-slate-50 dark:bg-slate-800/50 text-[10px] font-bold uppercase text-slate-400 tracking-widest">
                              <th className="px-8 py-6">Timestamp</th>
                              <th className="px-8 py-6">Category</th>
                              <th className="px-8 py-6">Operator</th>
                              <th className="px-8 py-6">Incident Description</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                            {systemEvents.map(e => (
                              <tr key={e.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors">
                                <td className="px-8 py-6 text-xs text-slate-400 font-mono">
                                  {new Date(e.timestamp).toLocaleString('en-GB', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}
                                </td>
                                <td className="px-8 py-6">
                                  <span className={`px-2 py-0.5 rounded-md text-[9px] font-bold uppercase ${e.category === 'SECURITY' ? 'bg-rose-100 text-rose-700' : 'bg-slate-100 text-slate-600'}`}>{e.category}</span>
                                </td>
                                <td className="px-8 py-6 text-sm font-bold text-slate-700 dark:text-slate-300">{e.userName}</td>
                                <td className="px-8 py-6 text-sm text-slate-500">{e.description}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  {view === 'settings' && (
                    <div className="max-w-6xl mx-auto space-y-12 animate-in fade-in slide-in-from-bottom-4">
                      <div>
                        <h1 className="text-4xl font-black tracking-tighter uppercase text-slate-900 dark:text-white leading-none">System Config</h1>
                        <p className="text-slate-500 font-medium mt-1">Global administrative parameters and intranet security overrides.</p>
                      </div>
                      
                      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        {/* Facility Profile Card */}
                        <div className="space-y-8 bg-white dark:bg-slate-900 p-10 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-xl flex flex-col">
                          <h3 className="text-lg font-black uppercase tracking-tight text-slate-900 dark:text-white flex items-center gap-3">
                            <Building2 size={20} className="text-blue-500" /> Facility Profile
                          </h3>
                          <div className="space-y-6 flex-1">
                            <div className="space-y-2">
                              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Facility Name</label>
                              <input className="w-full px-6 py-4 bg-slate-50 dark:bg-slate-800 border-2 border-slate-100 dark:border-slate-700 rounded-2xl font-bold outline-none focus:border-blue-500 transition-all shadow-sm" value={settings.facilityName} onChange={e => {
                                const newSettings = {...settings, facilityName: e.target.value};
                                setSettings(newSettings);
                                storageService.saveSettings(newSettings);
                              }} />
                            </div>
                            <div className="space-y-2">
                              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Cloud Sync Endpoint</label>
                              <input className="w-full px-6 py-4 bg-slate-50 dark:bg-slate-800 border-2 border-slate-100 dark:border-slate-700 rounded-2xl font-bold outline-none focus:border-blue-500 transition-all shadow-sm text-xs" value={settings.syncUrl} placeholder="https://..." onChange={e => {
                                const newSettings = {...settings, syncUrl: e.target.value};
                                setSettings(newSettings);
                                storageService.saveSettings(newSettings);
                              }} />
                            </div>
                            <div className="space-y-2">
                              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Sync API Security Key</label>
                              <input type="password" className="w-full px-6 py-4 bg-slate-50 dark:bg-slate-800 border-2 border-slate-100 dark:border-slate-700 rounded-2xl font-bold outline-none focus:border-blue-500 transition-all shadow-sm text-xs" value={settings.syncApiKey} placeholder="WOS-SYNC-***" onChange={e => {
                                const newSettings = {...settings, syncApiKey: e.target.value};
                                setSettings(newSettings);
                                storageService.saveSettings(newSettings);
                              }} />
                            </div>
                          </div>
                        </div>

                        {/* Clinical Resources Card */}
                        <div className="space-y-8 bg-white dark:bg-slate-900 p-10 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-xl flex flex-col">
                          <h3 className="text-lg font-black uppercase tracking-tight text-slate-900 dark:text-white flex items-center gap-3">
                            <ClipboardList size={20} className="text-emerald-500" /> Clinical Resources
                          </h3>
                          <div className="space-y-6 flex-1">
                            <div className="space-y-2">
                              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2">
                                <Youtube size={12} className="text-rose-500" /> Orientation Video URL
                              </label>
                              <input className="w-full px-6 py-4 bg-slate-50 dark:bg-slate-800 border-2 border-slate-100 dark:border-slate-700 rounded-2xl font-bold outline-none focus:border-blue-500 transition-all shadow-sm text-xs" value={settings.orientationVideoUrl} placeholder="https://youtube.com/..." onChange={e => {
                                const newSettings = {...settings, orientationVideoUrl: e.target.value};
                                setSettings(newSettings);
                                storageService.saveSettings(newSettings);
                              }} />
                            </div>
                            <div className="space-y-2">
                              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2">
                                <FileText size={12} className="text-blue-500" /> Agreement Doc URL
                              </label>
                              <input className="w-full px-6 py-4 bg-slate-50 dark:bg-slate-800 border-2 border-slate-100 dark:border-slate-700 rounded-2xl font-bold outline-none focus:border-blue-500 transition-all shadow-sm text-xs" value={settings.agreementUrl} placeholder="https://docs.google.com/..." onChange={e => {
                                const newSettings = {...settings, agreementUrl: e.target.value};
                                setSettings(newSettings);
                                storageService.saveSettings(newSettings);
                              }} />
                            </div>
                            <div className="space-y-2">
                              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2">
                                <ExternalLink size={12} className="text-indigo-500" /> Info Document URL
                              </label>
                              <input className="w-full px-6 py-4 bg-slate-50 dark:bg-slate-800 border-2 border-slate-100 dark:border-slate-700 rounded-2xl font-bold outline-none focus:border-blue-500 transition-all shadow-sm text-xs" value={settings.infoDocUrl} placeholder="https://..." onChange={e => {
                                const newSettings = {...settings, infoDocUrl: e.target.value};
                                setSettings(newSettings);
                                storageService.saveSettings(newSettings);
                              }} />
                            </div>
                          </div>
                        </div>

                        {/* Security Safeguards Card */}
                        <div className="space-y-8 bg-white dark:bg-slate-900 p-10 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-xl flex flex-col">
                          <h3 className="text-lg font-black uppercase tracking-tight text-slate-900 dark:text-white flex items-center gap-3">
                            <Shield size={20} className="text-rose-500" /> Security Safeguards
                          </h3>
                          <div className="space-y-6 flex-1">
                            <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-700">
                              <div className="flex items-center gap-4">
                                <div className={`p-2 rounded-lg ${settings.restrictToIntranet ? 'bg-rose-100 text-rose-600' : 'bg-slate-100 text-slate-400'}`}>
                                  {settings.restrictToIntranet ? <WifiOff size={18} /> : <Wifi size={18} />}
                                </div>
                                <div>
                                  <p className="text-[11px] font-black uppercase tracking-tight text-slate-900 dark:text-white leading-none">Intranet Lock</p>
                                  <p className="text-[9px] font-bold text-slate-400 uppercase mt-1">Restrict public access</p>
                                </div>
                              </div>
                              <label className="relative inline-flex items-center cursor-pointer">
                                <input type="checkbox" className="sr-only peer" checked={settings.restrictToIntranet} onChange={e => {
                                  const newSettings = {...settings, restrictToIntranet: e.target.checked};
                                  setSettings(newSettings);
                                  storageService.saveSettings(newSettings);
                                }} />
                                <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-rose-500"></div>
                              </label>
                            </div>

                            <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-700">
                              <div className="flex items-center gap-4">
                                <div className={`p-2 rounded-lg ${settings.autoLogoffEnabled ? 'bg-blue-100 text-blue-600' : 'bg-slate-100 text-slate-400'}`}>
                                  <Clock size={18} />
                                </div>
                                <div>
                                  <p className="text-[11px] font-black uppercase tracking-tight text-slate-900 dark:text-white leading-none">Idle Auto-Logoff</p>
                                  <p className="text-[9px] font-bold text-slate-400 uppercase mt-1">120s HIPAA Timer</p>
                                </div>
                              </div>
                              <label className="relative inline-flex items-center cursor-pointer">
                                <input type="checkbox" className="sr-only peer" checked={settings.autoLogoffEnabled} onChange={e => {
                                  const newSettings = {...settings, autoLogoffEnabled: e.target.checked};
                                  setSettings(newSettings);
                                  storageService.saveSettings(newSettings);
                                }} />
                                <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-blue-600"></div>
                              </label>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </React.Suspense>
              )}
            </div>
          </main>

          {showLogForm && currentUser && <LogForm currentUser={currentUser} patients={patients} activeLogs={logs.filter(l => !l.timeOut)} allLogs={logs} onSave={(log) => { saveLog(log); setShowLogForm(false); handleSync(); }} onClose={() => setShowLogForm(false)} initialLog={editingLog} />}
          {showPatientForm && currentUser && <PatientForm currentUser={currentUser} onSave={(p) => { savePatient(p); setShowPatientForm(false); handleSync(); }} onClose={() => setShowPatientForm(false)} onRegisterCaregiver={() => setShowCaregiverForm(true)} onEditCaregiver={(cg) => { setEditingCaregiver(cg); setShowCaregiverForm(true); }} allLogs={logs} initialPatient={editingPatient} currentUserRole={currentUser.role} pendingCaregivers={pendingCaregivers} />}
          {showCaregiverForm && <CaregiverForm onSave={(cg) => { setPendingCaregivers([cg]); setShowCaregiverForm(false); }} onClose={() => setShowCaregiverForm(false)} initialCaregiver={editingCaregiver} settings={settings} />}
          {showStaffForm && currentUser && <StaffForm onSave={(s) => { const updated = staffList.some(item => item.id === s.id) ? staffList.map(item => item.id === s.id ? s : item) : [...staffList, s]; setStaffList(updated); storageService.saveStaff(updated); setShowStaffForm(false); }} onClose={() => setShowStaffForm(false)} initialStaff={editingStaff} currentUserRole={currentUser.role} />}
          {showProfileModal && currentUser && <ProfileModal user={currentUser} onSave={(u) => { const updated = staffList.map(s => s.id === u.id ? u : s); setStaffList(updated); storageService.saveStaff(updated); setCurrentUser(u); handleLogout(); }} onClose={() => setShowProfileModal(false)} onLogout={handleLogout} />}
        </div>
      )}
    </IntranetSecurityGate>
  );
};

export default App;
