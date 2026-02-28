export type UserRole = 'admin' | 'doctor' | 'receptionist' | 'patient';
export type SubscriptionPlan = 'free' | 'pro';
export type AppointmentStatus = 'pending' | 'confirmed' | 'in-progress' | 'completed' | 'cancelled';
export type AppointmentType = 'consultation' | 'follow-up' | 'emergency' | 'routine-checkup';
export type EventType = 'diagnosis' | 'surgery' | 'lab-result' | 'vaccination' | 'allergy' | 'prescription' | 'visit';

export interface Profile {
  id: string;
  email: string;
  full_name: string;
  role: UserRole;
  phone?: string;
  avatar_url?: string;
  specialization?: string;
  license_number?: string;
  subscription_plan: SubscriptionPlan;
  is_active: boolean;
  created_at: string;
}

export interface Patient {
  id: string;
  profile_id?: string;
  full_name: string;
  email?: string;
  phone?: string;
  date_of_birth?: string;
  gender?: string;
  blood_group?: string;
  address?: string;
  emergency_contact?: string;
  allergies?: string[];
  chronic_conditions?: string[];
  insurance_provider?: string;
  insurance_id?: string;
  notes?: string;
  created_at: string;
  updated_at: string;
}

export interface Doctor {
  id: string;
  profile_id?: string;
  full_name: string;
  email?: string;
  phone?: string;
  specialization: string;
  license_number?: string;
  experience_years: number;
  consultation_fee: number;
  available_days?: string[];
  available_from?: string;
  available_to?: string;
  bio?: string;
  is_active: boolean;
  created_at: string;
}

export interface Appointment {
  id: string;
  patient_id: string;
  doctor_id: string;
  appointment_date: string;
  appointment_time: string;
  duration_minutes: number;
  status: AppointmentStatus;
  type: AppointmentType;
  reason?: string;
  notes?: string;
  fee: number;
  is_paid: boolean;
  created_at: string;
  patient?: Patient;
  doctor?: Doctor;
}

export interface Prescription {
  id: string;
  appointment_id?: string;
  patient_id: string;
  doctor_id: string;
  diagnosis?: string;
  notes?: string;
  follow_up_date?: string;
  status: string;
  created_at: string;
  items?: PrescriptionItem[];
  patient?: Patient;
  doctor?: Doctor;
}

export interface PrescriptionItem {
  id: string;
  prescription_id: string;
  medicine_name: string;
  dosage: string;
  frequency: string;
  duration: string;
  instructions?: string;
}

export interface MedicalHistory {
  id: string;
  patient_id: string;
  event_type: EventType;
  title: string;
  description?: string;
  event_date: string;
  doctor_name?: string;
  attachments?: string[];
  metadata?: Record<string, unknown>;
  created_at: string;
}

export interface AISymptomResult {
  possibleConditions: { name: string; probability: string; description: string }[];
  recommendedTests: string[];
  urgencyLevel: string;
  recommendation: string;
  disclaimer: string;
}

export interface AIPrescriptionExplanation {
  summary: string;
  medications: {
    name: string;
    purpose: string;
    howToTake: string;
    sideEffects: string[];
    warnings: string[];
  }[];
  generalAdvice: string;
  whenToSeekHelp: string;
}

export interface AIRiskAssessment {
  riskLevel: string;
  flags: { risk: string; severity: string; description: string; recommendation: string }[];
  preventiveActions: string[];
  monitoringRecommendations: string[];
}

export type PageView =
  | 'dashboard'
  | 'patients'
  | 'appointments'
  | 'prescriptions'
  | 'ai-diagnosis'
  | 'analytics'
  | 'pricing'
  | 'settings'
  | 'doctors'
  | 'schedule';
