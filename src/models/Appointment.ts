import mongoose, { Schema, Document, Model } from 'mongoose';
import { AppointmentStatus } from '@/types';

export interface IAppointment extends Document {
  businessId: mongoose.Types.ObjectId;
  serviceId: mongoose.Types.ObjectId;
  clientName: string;
  clientEmail: string;
  clientPhone: string;
  date: Date;
  timeSlot: string;
  status: AppointmentStatus;
  notes?: string;
  referenceNumber: string;
  rescheduleHistory?: Array<{
    previousDate: Date;
    previousTimeSlot: string;
    newDate: Date;
    newTimeSlot: string;
    reason: string;
    rescheduledAt: Date;
  }>;
  createdAt: Date;
  updatedAt: Date;
}

const AppointmentSchema = new Schema<IAppointment>({
  businessId: { type: Schema.Types.ObjectId, ref: 'Business', required: true, index: true },
  serviceId: { type: Schema.Types.ObjectId, ref: 'Service', required: true },
  clientName: { type: String, required: true },
  clientEmail: { type: String, required: true },
  clientPhone: { type: String, required: true },
  date: { type: Date, required: true, index: true },
  timeSlot: { type: String, required: true },
  status: {
    type: String,
    enum: Object.values(AppointmentStatus),
    default: AppointmentStatus.PENDING
  },
  notes: { type: String },
  referenceNumber: { type: String, required: true, unique: true, index: true },
  rescheduleHistory: [{
    previousDate: { type: Date, required: true },
    previousTimeSlot: { type: String, required: true },
    newDate: { type: Date, required: true },
    newTimeSlot: { type: String, required: true },
    reason: { type: String },
    rescheduledAt: { type: Date, default: Date.now }
  }],
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

AppointmentSchema.pre('save', function(next) {
  this.updatedAt = new Date();
  next();
});

const Appointment: Model<IAppointment> = mongoose.models.Appointment || mongoose.model<IAppointment>('Appointment', AppointmentSchema);

export default Appointment;
