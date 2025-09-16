import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import dbConnect from '@/lib/mongodb';
import User from '@/models/User';
import Appointment from '@/models/Appointment';
import { GoogleCalendarService } from '@/lib/google-calendar';

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    const { sellerId, startTime, endTime, title, description } = await request.json();
    
    await dbConnect();
    
    const buyer = await User.findOne({ email: session.user.email });
    const seller = await User.findById(sellerId).select('+refreshToken +accessToken');
    
    if (!buyer || buyer.role !== 'buyer') {
      return NextResponse.json({ error: 'Buyer not found' }, { status: 404 });
    }
    
    if (!seller || seller.role !== 'seller') {
      return NextResponse.json({ error: 'Seller not found' }, { status: 404 });
    }
    
    // Create appointment
    const appointment = new Appointment({
      buyer: buyer._id,
      seller: seller._id,
      startTime: new Date(startTime),
      endTime: new Date(endTime),
      title: title || `Meeting with ${buyer.name}`,
      description,
    });
    
    // Create calendar events
    if (seller.refreshToken) {
      try {
        const calendarService = new GoogleCalendarService();
        calendarService.setCredentials({
          refresh_token: seller.refreshToken,
          access_token: seller.accessToken,
        });
        
        const event = {
          summary: appointment.title,
          description: appointment.description,
          start: {
            dateTime: new Date(startTime).toISOString(),
            timeZone: 'UTC',
          },
          end: {
            dateTime: new Date(endTime).toISOString(),
            timeZone: 'UTC',
          },
          attendees: [
            { email: buyer.email, displayName: buyer.name },
            { email: seller.email, displayName: seller.name },
          ],
          conferenceData: {
            createRequest: {
              requestId: `meet-${appointment._id}`,
              conferenceSolutionKey: {
                type: 'hangoutsMeet',
              },
            },
          },
        };
        
        const createdEvent = await calendarService.createEvent('primary', event);
        
        appointment.googleEventId = createdEvent.id;
        appointment.meetingLink = createdEvent.hangoutLink || createdEvent.htmlLink;
      } catch (error) {
        console.error('Calendar creation error:', error);
        // Continue without calendar integration
      }
    }
    
    await appointment.save();
    
    // Populate the appointment for response
    await appointment.populate(['buyer', 'seller']);
    
    return NextResponse.json({ 
      appointment: {
        ...appointment.toObject(),
        buyer: {
          id: appointment.buyer._id,
          name: appointment.buyer.name,
          email: appointment.buyer.email,
        },
        seller: {
          id: appointment.seller._id,
          name: appointment.seller.name,
          email: appointment.seller.email,
        }
      }
    });
    
  } catch (error) {
    console.error('Create appointment error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }

    await dbConnect();
    
    const user = await User.findOne({ email: session.user.email });
    
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }
    
    const query = user.role === 'buyer' ? { buyer: user._id } : { seller: user._id };
    
    const appointments = await Appointment.find(query)
      .populate('buyer', 'name email image')
      .populate('seller', 'name email image')
      .sort({ startTime: -1 })
      .limit(100);
    
    return NextResponse.json({ appointments });
    
  } catch (error) {
    console.error('Get appointments error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}