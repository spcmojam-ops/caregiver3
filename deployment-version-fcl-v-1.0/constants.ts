
export const AUTO_LOGOFF_SECONDS = 120;
export const DEFAULT_PIN_LENGTH = 4;
export const ADMIN_CODE_LENGTH = 8;
export const PROGRAM_NAME = "Family Caregiver's Log";

export const INITIAL_STAFF: any[] = [
  { id: '1', firstName: 'System', lastName: 'Admin', username: 'sadmin', password: 'password123', pin: '1234', role: 'Admin' },
  { id: '2', firstName: 'Sarah', lastName: 'Professional', username: 'sprofessional', password: 'password123', pin: '1111', role: 'Professional' },
  { id: '3', firstName: 'John', lastName: 'Staff', username: 'jstaff', password: 'password123', pin: '0000', role: 'Staff' },
  { id: '4', firstName: 'Care', lastName: 'Rep', username: 'crep', password: 'password123', pin: '2222', role: 'CCR' }
];

export const INITIAL_SETTINGS = {
  facilityName: "City General Hospital",
  requirePhotoOnEntry: true,
  autoLogoffEnabled: true,
  restrictToIntranet: false,
  syncUrl: "",
  syncApiKey: "",
  adminAccessCode: "12345678",
  orientationVideoUrl: "https://youtu.be/9gYBU_4w9Y4",
  agreementUrl: "#",
  infoDocUrl: "#",
  caregiverSummaryInfo: ""
};

export const BREACH_TYPES = [
  { id: 'securityBreach', label: 'Security Breach', color: 'bg-red-100 text-red-700 border-red-200' },
  { id: 'ipcBreach', label: 'IPC Breach', color: 'bg-orange-100 text-orange-700 border-orange-200' },
  { id: 'behavioralBreach', label: 'Behavioral Breach', color: 'bg-purple-100 text-purple-700 border-purple-200' }
];

export const IDENTIFICATION_TYPES = [
  'Passport',
  'Drivers License',
  'Voters Identification',
  'Notorised Photograph'
] as const;
