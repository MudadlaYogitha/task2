import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import dbConnect from '@/lib/mongodb';
import User from '@/models/User';

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    const { role } = await request.json();
    
    if (!role || !['buyer', 'seller'].includes(role)) {
      return NextResponse.json({ error: 'Invalid role' }, { status: 400 });
    }

    await dbConnect();
    
    const existingUser = await User.findOne({ email: session.user.email });
    
    if (existingUser) {
      return NextResponse.json({ error: 'User already exists' }, { status: 400 });
    }

    const newUser = new User({
      email: session.user.email,
      name: session.user.name,
      image: session.user.image,
      role,
    });

    await newUser.save();

    return NextResponse.json({ 
      message: 'User created successfully',
      user: {
        id: newUser._id,
        email: newUser.email,
        name: newUser.name,
        role: newUser.role,
      }
    });
    
  } catch (error) {
    console.error('Setup role error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}