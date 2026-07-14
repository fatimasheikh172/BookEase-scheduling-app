'use client';

import React, { useEffect, useState } from 'react';
import Card, { CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import { DayOfWeek, WorkingHours } from '@/types';
import toast from 'react-hot-toast';

export default function AvailabilityPage() {
  const [businessId, setBusinessId] = useState<string>('');
  const [workingHours, setWorkingHours] = useState<Record<DayOfWeek, WorkingHours>>({
    [DayOfWeek.MONDAY]: { isOpen: true, startTime: '09:00', endTime: '18:00' },
    [DayOfWeek.TUESDAY]: { isOpen: true, startTime: '09:00', endTime: '18:00' },
    [DayOfWeek.WEDNESDAY]: { isOpen: true, startTime: '09:00', endTime: '18:00' },
    [DayOfWeek.THURSDAY]: { isOpen: true, startTime: '09:00', endTime: '18:00' },
    [DayOfWeek.FRIDAY]: { isOpen: true, startTime: '09:00', endTime: '18:00' },
    [DayOfWeek.SATURDAY]: { isOpen: true, startTime: '09:00', endTime: '18:00' },
    [DayOfWeek.SUNDAY]: { isOpen: false, startTime: '09:00', endTime: '18:00' },
  });
  const [bufferTime, setBufferTime] = useState<number>(15);
  const [breaks, setBreaks] = useState<{ startTime: string; endTime: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchAvailability();
  }, []);

  const fetchAvailability = async () => {
    try {
      const businessResponse = await fetch('/api/business/glamour-studio');
      if (!businessResponse.ok) throw new Error('Failed to fetch business');

      const businessData = await businessResponse.json();
      setBusinessId(businessData.business._id);

      const availabilityResponse = await fetch(
        `/api/availability?businessId=${businessData.business._id}`
      );
      if (!availabilityResponse.ok) throw new Error('Failed to fetch availability');

      const data = await availabilityResponse.json();
      setWorkingHours(data.workingHours);
      setBufferTime(data.bufferTime);
      setBreaks(data.breaks || []);
    } catch (error) {
      console.error('Error fetching availability:', error);
      toast.error('Failed to load availability settings');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);

    try {
      const response = await fetch('/api/availability', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          businessId,
          workingHours,
          bufferTime,
          breaks,
        }),
      });

      if (!response.ok) throw new Error('Failed to update availability');

      toast.success('Availability settings updated successfully');
    } catch (error) {
      console.error('Error updating availability:', error);
      toast.error('Failed to update availability settings');
    } finally {
      setSaving(false);
    }
  };

  const handleDayToggle = (day: DayOfWeek) => {
    setWorkingHours(prev => ({
      ...prev,
      [day]: { ...prev[day], isOpen: !prev[day].isOpen },
    }));
  };

  const handleTimeChange = (day: DayOfWeek, field: 'startTime' | 'endTime', value: string) => {
    setWorkingHours(prev => ({
      ...prev,
      [day]: { ...prev[day], [field]: value },
    }));
  };

  const addBreak = () => {
    setBreaks(prev => [...prev, { startTime: '13:00', endTime: '14:00' }]);
  };

  const removeBreak = (index: number) => {
    setBreaks(prev => prev.filter((_, i) => i !== index));
  };

  const updateBreak = (index: number, field: 'startTime' | 'endTime', value: string) => {
    setBreaks(prev =>
      prev.map((b, i) => (i === index ? { ...b, [field]: value } : b))
    );
  };

  const generateTimeOptions = () => {
    const times = [];
    for (let hour = 0; hour < 24; hour++) {
      for (let minute = 0; minute < 60; minute += 15) {
        const timeString = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
        times.push(timeString);
      }
    }
    return times;
  };

  const timeOptions = generateTimeOptions();

  const dayLabels: Record<DayOfWeek, string> = {
    [DayOfWeek.MONDAY]: 'Monday',
    [DayOfWeek.TUESDAY]: 'Tuesday',
    [DayOfWeek.WEDNESDAY]: 'Wednesday',
    [DayOfWeek.THURSDAY]: 'Thursday',
    [DayOfWeek.FRIDAY]: 'Friday',
    [DayOfWeek.SATURDAY]: 'Saturday',
    [DayOfWeek.SUNDAY]: 'Sunday',
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Availability Settings</h1>
          <p className="text-gray-600">Loading...</p>
        </div>
        <div className="h-96 bg-gray-200 rounded-xl animate-pulse" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Availability Settings</h1>
          <p className="text-gray-600">Configure your working hours and availability</p>
        </div>
        <Button onClick={handleSave} isLoading={saving}>
          Save Changes
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Working Hours</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {Object.entries(dayLabels).map(([day, label]) => {
              const hours = workingHours[day as DayOfWeek];
              return (
                <div key={day} className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-3 w-32">
                    <button
                      onClick={() => handleDayToggle(day as DayOfWeek)}
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                        hours.isOpen ? 'bg-primary-500' : 'bg-gray-300'
                      }`}
                    >
                      <span
                        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                          hours.isOpen ? 'translate-x-6' : 'translate-x-1'
                        }`}
                      />
                    </button>
                    <span className="font-medium text-gray-900">{label}</span>
                  </div>

                  {hours.isOpen ? (
                    <div className="flex items-center gap-4 flex-1">
                      <select
                        value={hours.startTime}
                        onChange={(e) => handleTimeChange(day as DayOfWeek, 'startTime', e.target.value)}
                        className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                      >
                        {timeOptions.map((time) => (
                          <option key={time} value={time}>{time}</option>
                        ))}
                      </select>
                      <span className="text-gray-500">to</span>
                      <select
                        value={hours.endTime}
                        onChange={(e) => handleTimeChange(day as DayOfWeek, 'endTime', e.target.value)}
                        className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                      >
                        {timeOptions.map((time) => (
                          <option key={time} value={time}>{time}</option>
                        ))}
                      </select>
                    </div>
                  ) : (
                    <span className="text-gray-500">Closed</span>
                  )}
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Break Times</CardTitle>
            <Button onClick={addBreak} size="sm" variant="secondary">
              Add Break
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {breaks.length === 0 ? (
            <p className="text-gray-500 text-center py-8">No breaks configured</p>
          ) : (
            <div className="space-y-3">
              {breaks.map((breakTime, index) => (
                <div key={index} className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg">
                  <span className="text-sm font-medium text-gray-700 w-20">Break {index + 1}</span>
                  <select
                    value={breakTime.startTime}
                    onChange={(e) => updateBreak(index, 'startTime', e.target.value)}
                    className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                  >
                    {timeOptions.map((time) => (
                      <option key={time} value={time}>{time}</option>
                    ))}
                  </select>
                  <span className="text-gray-500">to</span>
                  <select
                    value={breakTime.endTime}
                    onChange={(e) => updateBreak(index, 'endTime', e.target.value)}
                    className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                  >
                    {timeOptions.map((time) => (
                      <option key={time} value={time}>{time}</option>
                    ))}
                  </select>
                  <Button
                    onClick={() => removeBreak(index)}
                    size="sm"
                    variant="ghost"
                    className="text-red-600 hover:bg-red-50"
                  >
                    Remove
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Buffer Time</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-gray-600 mb-4">
            Time between appointments for cleanup and preparation
          </p>
          <select
            value={bufferTime}
            onChange={(e) => setBufferTime(parseInt(e.target.value))}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
          >
            <option value={0}>No buffer</option>
            <option value={15}>15 minutes</option>
            <option value={30}>30 minutes</option>
          </select>
        </CardContent>
      </Card>
    </div>
  );
}
