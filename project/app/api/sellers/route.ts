import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import User from '@/models/User';

export async function GET(request: NextRequest) {
  try {
    await dbConnect();
    
    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search') || '';
    
    const query: any = { role: 'seller' };
    
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { bio: { $regex: search, $options: 'i' } },
        { services: { $in: [new RegExp(search, 'i')] } },
      ];
    }
    
    const sellers = await User.find(query)
      .select('name email image bio hourlyRate services availability')
      .limit(50);
    
    return NextResponse.json({ sellers });
    
  } catch (error) {
    console.error('Get sellers error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}