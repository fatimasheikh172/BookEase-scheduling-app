import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Service from '@/models/Service';
import { getChatCompletion, buildSystemPrompt } from '@/lib/groq';
import mongoose from 'mongoose';

export async function POST(request: NextRequest) {
  try {
    await connectDB();

    const body = await request.json();
    const { message, businessId, businessName } = body;

    if (!message || !businessId) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    const services = await Service.find({
      businessId: new mongoose.Types.ObjectId(businessId),
      isActive: true,
    }).lean();

    const systemPrompt = buildSystemPrompt(
      businessName || 'our business',
      services
    );

    const aiResponse = await getChatCompletion([
      { role: 'system', content: systemPrompt },
      { role: 'user', content: message },
    ]);

    return NextResponse.json({ response: aiResponse });
  } catch (error) {
    console.error('Error getting AI response:', error);
    return NextResponse.json(
      { error: 'Failed to get AI response' },
      { status: 500 }
    );
  }
}
