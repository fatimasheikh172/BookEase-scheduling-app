import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Business from '@/models/Business';
import mongoose from 'mongoose';

export async function GET(request: NextRequest) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const businessId = searchParams.get('businessId');

    if (!businessId) {
      return NextResponse.json(
        { error: 'Business ID is required' },
        { status: 400 }
      );
    }

    const business = await Business.findById(businessId).lean();

    if (!business) {
      return NextResponse.json(
        { error: 'Business not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      workingHours: business.workingHours,
      breaks: business.breaks,
      bufferTime: business.bufferTime,
      blockedDates: business.blockedDates,
    });
  } catch (error) {
    console.error('Error fetching availability:', error);
    return NextResponse.json(
      { error: 'Failed to fetch availability' },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    await connectDB();

    const body = await request.json();
    const { businessId, workingHours, breaks, bufferTime, blockedDates } = body;

    if (!businessId) {
      return NextResponse.json(
        { error: 'Business ID is required' },
        { status: 400 }
      );
    }

    const updateData: any = {};
    if (workingHours) updateData.workingHours = workingHours;
    if (breaks !== undefined) updateData.breaks = breaks;
    if (bufferTime !== undefined) updateData.bufferTime = bufferTime;
    if (blockedDates !== undefined) updateData.blockedDates = blockedDates;

    const business = await Business.findByIdAndUpdate(
      businessId,
      updateData,
      { new: true }
    );

    if (!business) {
      return NextResponse.json(
        { error: 'Business not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      workingHours: business.workingHours,
      breaks: business.breaks,
      bufferTime: business.bufferTime,
      blockedDates: business.blockedDates,
    });
  } catch (error) {
    console.error('Error updating availability:', error);
    return NextResponse.json(
      { error: 'Failed to update availability' },
      { status: 500 }
    );
  }
}
