'use client';

import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import { Service } from '@/types';
import { format } from 'date-fns';
import { formatCurrency, formatDuration } from '@/lib/utils';

const clientSchema = z.object({
  clientName: z.string().min(2, 'Name must be at least 2 characters'),
  clientEmail: z.string().email('Invalid email address'),
  clientPhone: z.string().min(10, 'Phone number must be at least 10 digits'),
  notes: z.string().optional(),
});

type ClientFormData = z.infer<typeof clientSchema>;

interface ClientDetailsFormProps {
  service: Service;
  date: Date;
  timeSlot: string;
  onSubmit: (data: ClientFormData) => void;
  isLoading: boolean;
}

export default function ClientDetailsForm({ service, date, timeSlot, onSubmit, isLoading }: ClientDetailsFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ClientFormData>({
    resolver: zodResolver(clientSchema),
  });

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Your Details</h2>
        <p className="text-gray-600">Enter your information to complete the booking</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <Input
              label="Full Name"
              placeholder="John Doe"
              {...register('clientName')}
              error={errors.clientName?.message}
            />

            <Input
              label="Email Address"
              type="email"
              placeholder="john@example.com"
              {...register('clientEmail')}
              error={errors.clientEmail?.message}
            />

            <Input
              label="Phone Number"
              type="tel"
              placeholder="(555) 123-4567"
              {...register('clientPhone')}
              error={errors.clientPhone?.message}
            />

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Notes (Optional)
              </label>
              <textarea
                {...register('notes')}
                placeholder="Any special requests or information..."
                rows={4}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent resize-none"
              />
            </div>

            <Button
              type="submit"
              className="w-full"
              size="lg"
              isLoading={isLoading}
              disabled={isLoading}
            >
              Confirm Booking
            </Button>
          </form>
        </div>

        <div className="lg:col-span-1">
          <div className="bg-gray-50 border border-gray-200 rounded-xl p-6 sticky top-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Booking Summary</h3>

            <div className="space-y-4">
              <div>
                <p className="text-sm text-gray-600 mb-1">Service</p>
                <p className="font-medium text-gray-900">{service.name}</p>
              </div>

              <div>
                <p className="text-sm text-gray-600 mb-1">Date</p>
                <p className="font-medium text-gray-900">{format(date, 'EEEE, MMMM d, yyyy')}</p>
              </div>

              <div>
                <p className="text-sm text-gray-600 mb-1">Time</p>
                <p className="font-medium text-gray-900">{timeSlot}</p>
              </div>

              <div>
                <p className="text-sm text-gray-600 mb-1">Duration</p>
                <p className="font-medium text-gray-900">{formatDuration(service.duration)}</p>
              </div>

              <div className="pt-4 border-t border-gray-300">
                <div className="flex items-center justify-between">
                  <p className="text-sm text-gray-600">Total</p>
                  <p className="text-2xl font-bold text-primary-500">{formatCurrency(service.price)}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
