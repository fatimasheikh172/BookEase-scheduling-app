import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IService extends Document {
  businessId: mongoose.Types.ObjectId;
  name: string;
  description: string;
  duration: number;
  price: number;
  category: string;
  isActive: boolean;
  createdAt: Date;
}

const ServiceSchema = new Schema<IService>({
  businessId: { type: Schema.Types.ObjectId, ref: 'Business', required: true, index: true },
  name: { type: String, required: true },
  description: { type: String, required: true },
  duration: { type: Number, required: true },
  price: { type: Number, required: true },
  category: { type: String, required: true },
  isActive: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now },
});

const Service: Model<IService> = mongoose.models.Service || mongoose.model<IService>('Service', ServiceSchema);

export default Service;
