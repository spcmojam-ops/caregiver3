
import { VisitationLog, StaffMember, Patient, AppSettings, SystemEvent } from '../types';
import { INITIAL_STAFF, INITIAL_SETTINGS } from '../constants';
import { cryptoService } from './cryptoService';

const LOGS_KEY = 'fcl_phi_logs_enc';
const STAFF_KEY = 'fcl_staff_enc';
const PATIENTS_KEY = 'fcl_phi_patients_enc';
const SETTINGS_KEY = 'fcl_settings';
const SYSTEM_EVENTS_KEY = 'fcl_audit_enc';
const THEME_KEY = 'fcl_theme';
const SIDEBAR_KEY = 'fcl_sidebar';
const STICKY_WARD_KEY = 'fcl_sticky_ward';

// IndexedDB configuration for Large Binary Objects (Photos)
const DB_NAME = 'CareLogDB';
const STORE_NAME = 'Photos';
const DB_VERSION = 1;

const initDB = (): Promise<IDBDatabase> => {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      if (!request.result.objectStoreNames.contains(STORE_NAME)) {
        request.result.createObjectStore(STORE_NAME);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
};

/**
 * HIPAA COMPLIANCE LAYER:
 * All methods below now assume a 'masterKey' is provided for PHI encryption.
 */
export const storageService = {
  // --- SECURE (ENCRYPTED) METHODS ---

  getLogs: async (masterKey?: string): Promise<VisitationLog[]> => {
    const data = localStorage.getItem(LOGS_KEY);
    if (!data) return [];
    if (!masterKey) return []; // Cannot decrypt without key
    try {
      const decrypted = await cryptoService.decryptData(data, masterKey);
      return JSON.parse(decrypted);
    } catch (e) {
      console.error("Decryption failed for logs", e);
      return [];
    }
  },
  saveLogs: async (logs: VisitationLog[], masterKey: string) => {
    const encrypted = await cryptoService.encryptData(JSON.stringify(logs), masterKey);
    localStorage.setItem(LOGS_KEY, encrypted);
  },

  getPatients: async (masterKey?: string): Promise<Patient[]> => {
    const data = localStorage.getItem(PATIENTS_KEY);
    if (!data) return [];
    if (!masterKey) return [];
    try {
      const decrypted = await cryptoService.decryptData(data, masterKey);
      return JSON.parse(decrypted);
    } catch (e) {
      console.error("Decryption failed for patients", e);
      return [];
    }
  },
  savePatients: async (patients: Patient[], masterKey: string) => {
    const encrypted = await cryptoService.encryptData(JSON.stringify(patients), masterKey);
    localStorage.setItem(PATIENTS_KEY, encrypted);
  },

  getSystemEvents: async (masterKey?: string): Promise<SystemEvent[]> => {
    const data = localStorage.getItem(SYSTEM_EVENTS_KEY);
    if (!data) return [];
    if (!masterKey) return [];
    try {
      const decrypted = await cryptoService.decryptData(data, masterKey);
      return JSON.parse(decrypted);
    } catch (e) {
      return [];
    }
  },
  saveSystemEvents: async (events: SystemEvent[], masterKey: string) => {
    const encrypted = await cryptoService.encryptData(JSON.stringify(events), masterKey);
    localStorage.setItem(SYSTEM_EVENTS_KEY, encrypted);
  },

  // --- UNENCRYPTED SYSTEM CONFIG ---

  getStaff: (): StaffMember[] => {
    const data = localStorage.getItem(STAFF_KEY);
    return data ? JSON.parse(data) : INITIAL_STAFF;
  },
  saveStaff: (staff: StaffMember[]) => localStorage.setItem(STAFF_KEY, JSON.stringify(staff)),

  getSettings: (): AppSettings => {
    const data = localStorage.getItem(SETTINGS_KEY);
    return data ? JSON.parse(data) : INITIAL_SETTINGS;
  },
  saveSettings: (settings: AppSettings) => localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings)),

  getTheme: (): boolean => localStorage.getItem(THEME_KEY) === 'dark',
  saveTheme: (isDark: boolean) => localStorage.setItem(THEME_KEY, isDark ? 'dark' : 'light'),

  getSidebarState: (): boolean => localStorage.getItem(SIDEBAR_KEY) !== 'closed',
  saveSidebarState: (isOpen: boolean) => localStorage.setItem(SIDEBAR_KEY, isOpen ? 'open' : 'closed'),

  getStickyWard: (): string => localStorage.getItem(STICKY_WARD_KEY) || '',
  saveStickyWard: (ward: string) => localStorage.setItem(STICKY_WARD_KEY, ward),

  // --- PHOTO STORAGE (STILL PLAIN BUT SEPARATE DB) ---
  savePhoto: async (id: string, base64: string): Promise<void> => {
    const db = await initDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(STORE_NAME, 'readwrite');
      const store = transaction.objectStore(STORE_NAME);
      const request = base64 ? store.put(base64, id) : store.delete(id);
      request.onsuccess = () => resolve();
      transaction.onerror = () => reject(transaction.error);
    });
  },

  getPhoto: async (id: string): Promise<string> => {
    const db = await initDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(STORE_NAME, 'readonly');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.get(id);
      request.onsuccess = () => resolve(request.result || '');
      request.onerror = () => reject(request.error);
    });
  },

  getStorageUsage: () => {
    let total = 0;
    for (const x in localStorage) {
      if (localStorage.hasOwnProperty(x)) total += (localStorage[x].length + x.length) * 2;
    }
    return { used: total, limit: 5 * 1024 * 1024, percent: Math.min(100, Math.round((total / (5 * 1024 * 1024)) * 100)) };
  }
};
