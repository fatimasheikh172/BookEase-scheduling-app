'use client';

import React, { useEffect, useState } from 'react';
import Button from '@/components/ui/Button';
import { groupSlotsByPeriod } from '@/lib/time-slots';
import { motion } from 'framer-motion';

interface TimeSlotSelectorProps {
  businessId: string;
  serviceId: string;
  date: Date;
  selectedSlot: string | null;
  onSelect: (slot: string) => void;
}

export default function TimeSlotSelector({ businessId, serviceId, date, selectedSlot, onSelect }: TimeSlotSelectorProps) {
  const [slots, setSlots] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchSlots();
  }, [businessId, serviceId, date]);

  const fetchSlots = async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(
        `/api/availability/slots?businessId=${businessId}&serviceId=${serviceId}&date=${date.toISOString()}`
      );

      if (!response.ok) {
        throw new Error('Failed to fetch available slots');
      }

      const data = await response.json();
      setSlots(data.slots);
    } catch (err) {
      setError('Unable to load available time slots. Please try again.');
      console.error('Error fetching slots:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Select a Time</h2>
          <p className="text-gray-600">Loading available time slots...</p>
        </div>
        <div className="grid grid-cols-3 md:grid-cols-4 gap-3">
          {[...Array(12)].map((_, i) => (
            <div key={i} className="h-12 bg-gray-200 rounded-lg animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Select a Time</h2>
          <p className="text-gray-600">Choose your preferred time slot</p>
        </div>
        <div className="p-6 bg-red-50 border border-red-200 rounded-lg text-center">
          <p className="text-red-800">{error}</p>
          <Button onClick={fetchSlots} className="mt-4">
            Try Again
          </Button>
        </div>
      </div>
    );
  }

  if (slots.length === 0) {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Select a Time</h2>
          <p className="text-gray-600">Choose your preferred time slot</p>
        </div>
        <div className="p-8 bg-gray-50 border border-gray-200 rounded-lg text-center">
          <svg className="w-16 h-16 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          <p className="text-lg font-medium text-gray-900 mb-2">No Available Slots</p>
          <p className="text-gray-600">All time slots are booked for this date. Please select a different date.</p>
        </div>
      </div>
    );
  }

  const { morning, afternoon, evening } = groupSlotsByPeriod(slots);

  const renderSlotGroup = (title: string, groupSlots: string[]) => {
    if (groupSlots.length === 0) return null;

    return (
      <div>
        <h3 className="text-sm font-semibold text-gray-700 mb-3">{title}</h3>
        <div className="grid grid-cols-3 md:grid-cols-4 gap-3">
          {groupSlots.map((slot, index) => (
            <motion.button
              key={slot}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.02 }}
              onClick={() => onSelect(slot)}
              className={`py-3 px-4 rounded-lg font-medium transition-all duration-200 ${
                selectedSlot === slot
                  ? 'bg-primary-500 text-white shadow-md scale-105'
                  : 'bg-white border border-gray-300 text-gray-700 hover:border-primary-500 hover:bg-primary-50'
              }`}
            >
              {slot}
            </motion.button>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Select a Time</h2>
        <p className="text-gray-600">Choose your preferred time slot</p>
      </div>

      <div className="space-y-6">
        {renderSlotGroup('Morning', morning)}
        {renderSlotGroup('Afternoon', afternoon)}
        {renderSlotGroup('Evening', evening)}
      </div>
    </div>
  );
}
