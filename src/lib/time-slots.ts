import { format, parse, addMinutes as addMins, isSameDay } from 'date-fns';
import { Business, Service, Appointment } from '@/types';
import { DayOfWeek } from '@/types';

export function parseTime(timeString: string): number {
  const [hours, minutes] = timeString.split(':').map(Number);
  return hours * 60 + minutes;
}

export function formatTime(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return `${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}`;
}

export function addMinutes(timeString: string, minutesToAdd: number): string {
  const totalMinutes = parseTime(timeString) + minutesToAdd;
  return formatTime(totalMinutes);
}

function getDayOfWeek(date: Date): DayOfWeek {
  const days = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
  return days[date.getDay()] as DayOfWeek;
}

function isDateBlocked(date: Date, blockedDates: Date[]): boolean {
  return blockedDates.some(blocked => isSameDay(new Date(blocked), date));
}

function isSlotInBreak(slot: string, breaks: { startTime: string; endTime: string }[]): boolean {
  const slotTime = parseTime(slot);
  return breaks.some(breakTime => {
    const breakStart = parseTime(breakTime.startTime);
    const breakEnd = parseTime(breakTime.endTime);
    return slotTime >= breakStart && slotTime < breakEnd;
  });
}

function isSlotAvailable(
  slot: string,
  serviceDuration: number,
  existingAppointments: Appointment[],
  bufferTime: number
): boolean {
  const slotStart = parseTime(slot);
  const slotEnd = slotStart + serviceDuration;

  for (const appointment of existingAppointments) {
    const appointmentStart = parseTime(appointment.timeSlot);
    const appointmentEnd = appointmentStart + serviceDuration + bufferTime;

    if (
      (slotStart >= appointmentStart && slotStart < appointmentEnd) ||
      (slotEnd > appointmentStart && slotEnd <= appointmentEnd) ||
      (slotStart <= appointmentStart && slotEnd >= appointmentEnd)
    ) {
      return false;
    }
  }

  return true;
}

export async function generateTimeSlots(
  business: Business,
  service: Service,
  date: Date,
  existingAppointments: Appointment[]
): Promise<string[]> {
  if (isDateBlocked(date, business.blockedDates)) {
    return [];
  }

  const dayOfWeek = getDayOfWeek(date);
  const workingHours = business.workingHours[dayOfWeek];

  if (!workingHours.isOpen) {
    return [];
  }

  const startTime = parseTime(workingHours.startTime);
  const endTime = parseTime(workingHours.endTime);
  const serviceDuration = service.duration;
  const bufferTime = business.bufferTime;
  const breaks = business.breaks || [];

  const slots: string[] = [];
  const increment = 15;

  for (let currentTime = startTime; currentTime < endTime; currentTime += increment) {
    const slotString = formatTime(currentTime);

    if (currentTime + serviceDuration > endTime) {
      break;
    }

    if (isSlotInBreak(slotString, breaks)) {
      continue;
    }

    if (isSlotAvailable(slotString, serviceDuration, existingAppointments, bufferTime)) {
      slots.push(slotString);
    }
  }

  return slots;
}

export function groupSlotsByPeriod(slots: string[]): { morning: string[]; afternoon: string[]; evening: string[] } {
  const morning: string[] = [];
  const afternoon: string[] = [];
  const evening: string[] = [];

  slots.forEach(slot => {
    const time = parseTime(slot);
    if (time < 720) {
      morning.push(slot);
    } else if (time < 1020) {
      afternoon.push(slot);
    } else {
      evening.push(slot);
    }
  });

  return { morning, afternoon, evening };
}
