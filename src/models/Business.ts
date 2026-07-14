import mongoose, { Schema, Document, Model } from 'mongoose';
import { DayOfWeek, WorkingHours, BreakTime } from '@/types';

export interface IBusiness extends Document {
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

const WorkingHoursSchema = new Schema<WorkingHours>({
  isOpen: { type: Boolean, required: true },
  startTime: { type: String, required: true },
  endTime: { type: String, required: true },
}, { _id: false });

const BreakTimeSchema = new Schema<BreakTime>({
  startTime: { type: String, required: true },
  endTime: { type: String, required: true },
}, { _id: false });

const BusinessSchema = new Schema<IBusiness>({
  name: { type: String, required: true },
  slug: { type: String, required: true, unique: true, index: true },
  description: { type: String, required: true },
  email: { type: String, required: true },
  phone: { type: String, required: true },
  address: { type: String, required: true },
  logoUrl: { type: String },
  workingHours: {
    monday: { type: WorkingHoursSchema, required: true },
    tuesday: { type: WorkingHoursSchema, required: true },
    wednesday: { type: WorkingHoursSchema, required: true },
    thursday: { type: WorkingHoursSchema, required: true },
    friday: { type: WorkingHoursSchema, required: true },
    saturday: { type: WorkingHoursSchema, required: true },
    sunday: { type: WorkingHoursSchema, required: true },
  },
  breaks: [BreakTimeSchema],
  bufferTime: { type: Number, default: 15 },
  blockedDates: [{ type: Date }],
  createdAt: { type: Date, default: Date.now },
});

const Business: Model<IBusiness> = mongoose.models.Business || mongoose.model<IBusiness>('Business', BusinessSchema);

export default Business;
