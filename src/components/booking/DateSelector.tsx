'use client';

import React from 'react';
import Calendar from '@/components/ui/Calendar';
import { startOfDay, addDays } from 'date-fns';

interface DateSelectorProps {
  selectedDate: Date | null;
  onSelect: (date: Date) => void;
  blockedDates?: Date[];
}

export default function DateSelector({ selectedDate, onSelect, blockedDates = [] }: DateSelectorProps) {
  const today = startOfDay(new Date());

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Select a Date</h2>
        <p className="text-gray-600">Choose your preferred appointment date</p>
      </div>

      <div className="max-w-md mx-auto">
        <Calendar
          selected={selectedDate || undefined}
          onSelect={onSelect}
          disabledDates={blockedDates}
          minDate={today}
        />
      </div>

      <div className="flex items-start gap-3 p-4 bg-blue-50 border border-blue-200 rounded-lg max-w-md mx-auto">
        <svg className="w-5 h-5 text-blue-500 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <div className="text-sm text-blue-800">
          <p className="font-medium">Booking Tips</p>
          <ul className="mt-1 space-y-1 list-disc list-inside">
            <li>Grayed out dates are not available</li>
            <li>We recommend booking at least 24 hours in advance</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
