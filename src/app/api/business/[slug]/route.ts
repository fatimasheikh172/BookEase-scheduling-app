import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Business from '@/models/Business';
import Service from '@/models/Service';

export async function GET(
  request: NextRequest,
  { params }: { params: { slug: string } }
) {
  try {
    await connectDB();

    const business = await Business.findOne({ slug: params.slug }).lean();

    if (!business) {
      return NextResponse.json(
        { error: 'Business not found' },
        { status: 404 }
      );
    }

    const services = await Service.find({
      businessId: business._id,
      isActive: true,
    }).lean();

    return NextResponse.json({
      business: {
        ...business,
        _id: business._id.toString(),
      },
      services: services.map(s => ({
        ...s,
        _id: s._id.toString(),
        businessId: s.businessId.toString(),
      })),
    });
  } catch (error) {
    console.error('Error fetching business:', error);
    return NextResponse.json(
      { error: 'Failed to fetch business' },
      { status: 500 }
    );
  }
}
