
export type UserRole = 'Staff' | 'Professional' | 'Admin' | 'CCR';

export interface StaffMember {
  id: string;
  firstName: string;
  lastName: string;
  username: string;
  password: string;
  pin: string;
  role: UserRole;
  salt?: string;
}

export type IdentificationType = 'Passport' | 'Drivers License' | 'Voters Identification' | 'Notorised Photograph';

export interface Caregiver {
  id: string;
  firstName: string;
  lastName: string;
  idType: IdentificationType;
  hash: string; // 64-digit security hash
  photo?: string; 
  isSuspended?: boolean;
}

export interface Patient {
  id: string;
  firstName: string;
  lastName: string;
  ward: string;
  caregivers: Caregiver[]; 
  isDischarged: boolean;
}

export interface VisitationLog {
  id: string;
  patientId: string;
  patientName: string;
  caregiverName: string;
  caregiverHash?: string; 
  date: string;
  timeIn: string;
  timeOut: string | null;
  recordedBy: string;
  remarks: string;
  securityBreach: boolean;
  securityBreachComment?: string;
  ipcBreach: boolean;
  ipcBreachComment?: string;
  behavioralBreach: boolean;
  behavioralBreachComment?: string;
  isSynced: boolean;
  lastEditedBy?: string;
}

export interface SystemEvent {
  id: string;
  timestamp: string;
  userId: string;
  userName: string;
  userRole: UserRole;
  category: 'AUTH' | 'DATA' | 'REGISTRY' | 'SECURITY' | 'CONFIG';
  description: string;
}

export interface AppSettings {
  facilityName: string;
  requirePhotoOnEntry: boolean;
  autoLogoffEnabled: boolean;
  restrictToIntranet: boolean;
  syncUrl: string;
  syncApiKey: string; // Authentication key for the Node.js or Apps Script backend
  adminAccessCode: string;
  orientationVideoUrl: string;
  agreementUrl: string;
  infoDocUrl: string;
  caregiverSummaryInfo: string;
}

export interface AppState {
  currentUser: StaffMember | null;
  logs: VisitationLog[];
  patients: Patient[];
  staffList: StaffMember[];
  settings: AppSettings;
  systemEvents: SystemEvent[];
}
