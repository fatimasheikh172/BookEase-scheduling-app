import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Business from '@/models/Business';
import Service from '@/models/Service';
import Appointment from '@/models/Appointment';
import { generateTimeSlots } from '@/lib/time-slots';
import mongoose from 'mongoose';
import { startOfDay, endOfDay } from 'date-fns';
import {
  getTimeSlotsQuerySchema,
  validateRequest,
  formatValidationErrors
} from '@/lib/validations';
import rateLimiter, { RATE_LIMITS, getClientIdentifier } from '@/lib/rate-limit';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    // Apply rate limiting
    const identifier = getClientIdentifier(request);
    const rateLimit = rateLimiter.check(
      `time-slots:${identifier}`,
      RATE_LIMITS.TIME_SLOTS.limit,
      RATE_LIMITS.TIME_SLOTS.windowMs
    );

    // Add rate limit headers
    const headers = {
      'X-RateLimit-Limit': rateLimit.limit.toString(),
      'X-RateLimit-Remaining': rateLimit.remaining.toString(),
      'X-RateLimit-Reset': new Date(rateLimit.reset).toISOString(),
    };

    if (!rateLimit.success) {
      return NextResponse.json(
        {
          error: 'Too many requests',
          message: 'You have exceeded the rate limit for time slot lookups.',
          retryAfter: Math.ceil((rateLimit.reset - Date.now()) / 1000),
        },
        {
          status: 429,
          headers: {
            ...headers,
            'Retry-After': Math.ceil((rateLimit.reset - Date.now()) / 1000).toString(),
          },
        }
      );
    }

    await connectDB();

    const { searchParams } = new URL(request.url);
    const queryParams = {
      businessId: searchParams.get('businessId'),
      serviceId: searchParams.get('serviceId'),
      date: searchParams.get('date'),
    };

    // Validate query parameters
    const validation = validateRequest(getTimeSlotsQuerySchema, queryParams);
    if (!validation.success) {
      return NextResponse.json(
        {
          error: 'Invalid query parameters',
          details: formatValidationErrors(validation.errors)
        },
        { status: 400 }
      );
    }

    const { businessId, serviceId, date } = validation.data;

    const business = await Business.findById(businessId).lean();
    if (!business) {
      return NextResponse.json(
        { error: 'Business not found' },
        { status: 404 }
      );
    }

    const service = await Service.findById(serviceId).lean();
    if (!service) {
      return NextResponse.json(
        { error: 'Service not found' },
        { status: 404 }
      );
    }

    const selectedDate = new Date(date);

    const existingAppointments = await Appointment.find({
      businessId: new mongoose.Types.ObjectId(businessId),
      date: {
        $gte: startOfDay(selectedDate),
        $lte: endOfDay(selectedDate),
      },
      status: { $in: ['pending', 'confirmed'] },
    })
      .populate('serviceId')
      .lean();

    const businessData = {
      ...business,
      _id: business._id.toString(),
    };

    const serviceData = {
      ...service,
      _id: service._id.toString(),
      businessId: service.businessId.toString(),
    };

    const appointmentsData = existingAppointments.map(a => {
      let serviceId = null;
      if (a.serviceId) {
        if (typeof a.serviceId === 'object' && a.serviceId !== null) {
          serviceId = {
            ...(a.serviceId as any),
            _id: (a.serviceId as any)._id.toString(),
            duration: (a.serviceId as any).duration,
          };
        } else {
          serviceId = (a.serviceId as any).toString();
        }
      }

      return {
        ...a,
        _id: a._id.toString(),
        businessId: a.businessId.toString(),
        serviceId,
      };
    });

    const slots = await generateTimeSlots(
      businessData as any,
      serviceData as any,
      selectedDate,
      appointmentsData as any
    );

    return NextResponse.json({ slots }, { headers });
  } catch (error) {
    console.error('Error generating time slots:', error);
    return NextResponse.json(
      { error: 'Failed to generate time slots' },
      { status: 500 }
    );
  }
}
