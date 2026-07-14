export enum AppointmentStatus {
  PENDING = 'pending',
  CONFIRMED = 'confirmed',
  CANCELLED = 'cancelled',
  COMPLETED = 'completed',
}

export enum DayOfWeek {
  MONDAY = 'monday',
  TUESDAY = 'tuesday',
  WEDNESDAY = 'wednesday',
  THURSDAY = 'thursday',
  FRIDAY = 'friday',
  SATURDAY = 'saturday',
  SUNDAY = 'sunday',
}

export interface WorkingHours {
  isOpen: boolean;
  startTime: string;
  endTime: string;
}

export interface BreakTime {
  startTime: string;
  endTime: string;
}

export interface Business {
  _id: string;
  name: string;
  slug: string;
  description: string;
  email: string;
  phone: string;
  address: string;
  logoUrl?: string;
  workingHours: Record<DayOfWeek, WorkingHours>;
  breaks: BreakTime[];
  bufferTime: number;
  blockedDates: Date[];
  createdAt: Date;
}

export interface Service {
  _id: string;
  businessId: string;
  name: string;
  description: string;
  duration: number;
  price: number;
  category: string;
  isActive: boolean;
  createdAt: Date;
}

export interface Appointment {
  _id: string;
  businessId: string;
  serviceId: string;
  clientName: string;
  clientEmail: string;
  clientPhone: string;
  date: Date;
  timeSlot: string;
  status: AppointmentStatus;
  notes?: string;
  referenceNumber: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface AppointmentWithDetails extends Appointment {
  service?: Service;
  business?: Business;
}
