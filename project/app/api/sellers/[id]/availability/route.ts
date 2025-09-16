import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import dbConnect from '@/lib/mongodb';
import User from '@/models/User';
import { GoogleCalendarService } from '@/lib/google-calendar';
import { addDays, startOfDay, endOfDay, format } from 'date-fns';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { searchParams } = new URL(request.url);
    const date = searchParams.get('date') || new Date().toISOString().split('T')[0];
    
    await dbConnect();
    
    const seller = await User.findById(params.id).select('+refreshToken +accessToken');
    
    if (!seller || seller.role !== 'seller') {
      return NextResponse.json({ error: 'Seller not found' }, { status: 404 });
    }
    
    // Get seller's availability rules
    const dayOfWeek = new Date(date).toLocaleDateString('en-US', { weekday: 'lowercase' });
    const dayAvailability = seller.availability?.[dayOfWeek as keyof typeof seller.availability];
    
    if (!dayAvailability?.available) {
      return NextResponse.json({ slots: [] });
    }
    
    // Get busy times from Google Calendar
    let busyTimes: any[] = [];
    
    if (seller.refreshToken) {
      try {
        const calendarService = new GoogleCalendarService();
        calendarService.setCredentials({
          refresh_token: seller.refreshToken,
          access_token: seller.accessToken,
        });
        
        const startTime = startOfDay(new Date(date));
        const endTime = endOfDay(new Date(date));
        
        busyTimes = await calendarService.getFreeBusyInfo(
          'primary',
          startTime.toISOString(),
          endTime.toISOString()
        );
      } catch (error) {
        console.error('Calendar API error:', error);
        // Continue without calendar data
      }
    }
    
    // Generate available slots
    const slots = generateTimeSlots(
      date,
      dayAvailability.start,
      dayAvailability.end,
      busyTimes
    );
    
    return NextResponse.json({ slots });
    
  } catch (error) {
    console.error('Get availability error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

function generateTimeSlots(date: string, startTime: string, endTime: string, busyTimes: any[]) {
  const slots = [];
  const slotDuration = 60; // 1 hour slots
  
  const [startHour, startMinute] = startTime.split(':').map(Number);
  const [endHour, endMinute] = endTime.split(':').map(Number);
  
  const startDateTime = new Date(`${date}T${startTime}:00`);
  const endDateTime = new Date(`${date}T${endTime}:00`);
  
  let currentTime = new Date(startDateTime);
  
  while (currentTime < endDateTime) {
    const slotEnd = new Date(currentTime.getTime() + slotDuration * 60000);
    
    // Check if slot conflicts with busy times
    const isAvailable = !busyTimes.some(busy => {
      const busyStart = new Date(busy.start);
      const busyEnd = new Date(busy.end);
      return currentTime < busyEnd && slotEnd > busyStart;
    });
    
    if (isAvailable) {
      slots.push({
        start: currentTime.toISOString(),
        end: slotEnd.toISOString(),
        available: true,
      });
    }
    
    currentTime = new Date(slotEnd);
  }
  
  return slots;
}