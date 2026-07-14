import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Appointment from '@/models/Appointment';
import Service from '@/models/Service';
import mongoose from 'mongoose';
import { generateReferenceNumber } from '@/lib/utils';
import { startOfDay, endOfDay } from 'date-fns';

export async function GET(request: NextRequest) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const businessId = searchParams.get('businessId');
    const status = searchParams.get('status');
    const dateFrom = searchParams.get('dateFrom');
    const dateTo = searchParams.get('dateTo');

    if (!businessId) {
      return NextResponse.json(
        { error: 'Business ID is required' },
        { status: 400 }
      );
    }

    const query: any = {};

    // Handle wildcard businessId or validate ObjectId
    if (businessId !== '*') {
      if (!mongoose.Types.ObjectId.isValid(businessId)) {
        return NextResponse.json(
          { error: 'Invalid Business ID format' },
          { status: 400 }
        );
      }
      query.businessId = new mongoose.Types.ObjectId(businessId);
    }

    if (status && status !== 'all') {
      query.status = status;
    }

    if (dateFrom && dateTo) {
      query.date = {
        $gte: startOfDay(new Date(dateFrom)),
        $lte: endOfDay(new Date(dateTo)),
      };
    }

    const appointments = await Appointment.find(query)
      .populate('serviceId')
      .sort({ date: 1, timeSlot: 1 })
      .lean();

    return NextResponse.json({
      appointments: appointments.map(a => {
        let serviceId = null;
        if (a.serviceId) {
          if (typeof a.serviceId === 'object' && a.serviceId !== null) {
            serviceId = {
              ...(a.serviceId as any),
              _id: (a.serviceId as any)._id?.toString(),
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
      }),
    });
  } catch (error) {
    console.error('Error fetching appointments:', error);
    return NextResponse.json(
      { error: 'Failed to fetch appointments' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    await connectDB();

    const body = await request.json();
    const {
      businessId,
      serviceId,
      clientName,
      clientEmail,
      clientPhone,
      date,
      timeSlot,
      notes,
    } = body;

    if (!businessId || !serviceId || !clientName || !clientEmail || !clientPhone || !date || !timeSlot) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    const existingAppointment = await Appointment.findOne({
      businessId: new mongoose.Types.ObjectId(businessId),
      date: new Date(date),
      timeSlot,
      status: { $in: ['pending', 'confirmed'] },
    });

    if (existingAppointment) {
      return NextResponse.json(
        { error: 'This time slot is already booked' },
        { status: 409 }
      );
    }

    const referenceNumber = generateReferenceNumber();

    const appointment = await Appointment.create({
      businessId: new mongoose.Types.ObjectId(businessId),
      serviceId: new mongoose.Types.ObjectId(serviceId),
      clientName,
      clientEmail,
      clientPhone,
      date: new Date(date),
      timeSlot,
      notes: notes || '',
      referenceNumber,
      status: 'pending',
    });

    const populatedAppointment = await Appointment.findById(appointment._id)
      .populate('serviceId')
      .lean();

    return NextResponse.json({
      appointment: {
        ...populatedAppointment,
        _id: populatedAppointment!._id.toString(),
        businessId: populatedAppointment!.businessId.toString(),
        serviceId: {
          ...(populatedAppointment!.serviceId as any),
          _id: (populatedAppointment!.serviceId as any)._id.toString(),
        },
      },
    }, { status: 201 });
  } catch (error) {
    console.error('Error creating appointment:', error);
    return NextResponse.json(
      { error: 'Failed to create appointment' },
      { status: 500 }
    );
  }
}
