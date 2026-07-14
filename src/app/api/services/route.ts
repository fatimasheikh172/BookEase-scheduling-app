import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Service from '@/models/Service';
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

    const services = await Service.find({
      businessId: new mongoose.Types.ObjectId(businessId),
      isActive: true,
    }).lean();

    return NextResponse.json({
      services: services.map(s => ({
        ...s,
        _id: s._id.toString(),
        businessId: s.businessId.toString(),
      })),
    });
  } catch (error) {
    console.error('Error fetching services:', error);
    return NextResponse.json(
      { error: 'Failed to fetch services' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    await connectDB();

    const body = await request.json();
    const { businessId, name, description, duration, price, category } = body;

    if (!businessId || !name || !duration || !price || !category) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    const service = await Service.create({
      businessId: new mongoose.Types.ObjectId(businessId),
      name,
      description: description || '',
      duration,
      price,
      category,
      isActive: true,
    });

    return NextResponse.json({
      service: {
        ...service.toObject(),
        _id: service._id.toString(),
        businessId: service.businessId.toString(),
      },
    }, { status: 201 });
  } catch (error) {
    console.error('Error creating service:', error);
    return NextResponse.json(
      { error: 'Failed to create service' },
      { status: 500 }
    );
  }
}
