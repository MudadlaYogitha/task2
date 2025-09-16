'use client';

import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { CalendarDays, Users, Clock, DollarSign, Plus, Search } from 'lucide-react';

interface User {
  _id: string;
  name: string;
  email: string;
  role: 'buyer' | 'seller';
  bio?: string;
  hourlyRate?: number;
  services?: string[];
}

interface Appointment {
  _id: string;
  title: string;
  startTime: string;
  endTime: string;
  status: string;
  buyer: { name: string; email: string };
  seller: { name: string; email: string };
}

export default function Dashboard() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status === 'loading') return;
    
    if (!session) {
      router.push('/auth/signin');
      return;
    }

    fetchUserProfile();
    fetchAppointments();
  }, [session, status, router]);

  const fetchUserProfile = async () => {
    try {
      const response = await fetch('/api/user/profile');
      if (response.status === 404) {
        // User needs to set up role
        router.push('/auth/role-setup');
        return;
      }
      const data = await response.json();
      setUser(data.user);
    } catch (error) {
      console.error('Failed to fetch user profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchAppointments = async () => {
    try {
      const response = await fetch('/api/appointments');
      const data = await response.json();
      setAppointments(data.appointments || []);
    } catch (error) {
      console.error('Failed to fetch appointments:', error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="flex items-center space-x-2">
          <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
          <span>Loading dashboard...</span>
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  const upcomingAppointments = appointments
    .filter(apt => new Date(apt.startTime) > new Date())
    .slice(0, 3);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                {user.role === 'seller' ? 'Seller Dashboard' : 'Buyer Dashboard'}
              </h1>
              <p className="text-gray-600">Welcome back, {user.name}</p>
            </div>
            <div className="flex items-center space-x-4">
              <Badge 
                variant={user.role === 'seller' ? 'default' : 'secondary'}
                className="text-sm"
              >
                {user.role === 'seller' ? 'Seller' : 'Buyer'}
              </Badge>
              <Button
                onClick={() => router.push(user.role === 'seller' ? '/appointments' : '/book-appointment')}
                className="flex items-center space-x-2"
              >
                {user.role === 'seller' ? (
                  <>
                    <CalendarDays className="h-4 w-4" />
                    <span>Manage Calendar</span>
                  </>
                ) : (
                  <>
                    <Plus className="h-4 w-4" />
                    <span>Book Appointment</span>
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                {user.role === 'seller' ? 'Total Bookings' : 'Appointments Booked'}
              </CardTitle>
              <CalendarDays className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{appointments.length}</div>
              <p className="text-xs text-muted-foreground">
                All time total
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">This Week</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {appointments.filter(apt => {
                  const weekFromNow = new Date();
                  weekFromNow.setDate(weekFromNow.getDate() + 7);
                  const aptDate = new Date(apt.startTime);
                  return aptDate <= weekFromNow && aptDate >= new Date();
                }).length}
              </div>
              <p className="text-xs text-muted-foreground">
                Upcoming appointments
              </p>
            </CardContent>
          </Card>

          {user.role === 'seller' && (
            <>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Hourly Rate</CardTitle>
                  <DollarSign className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    ${user.hourlyRate || 0}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Per hour
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Services</CardTitle>
                  <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {user.services?.length || 0}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Available services
                  </p>
                </CardContent>
              </Card>
            </>
          )}

          {user.role === 'buyer' && (
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Quick Actions</CardTitle>
                <Search className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => router.push('/book-appointment')}
                  className="w-full"
                >
                  Find Sellers
                </Button>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Recent Appointments */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Upcoming Appointments</CardTitle>
                <CardDescription>
                  Your next {user.role === 'seller' ? 'client meetings' : 'scheduled appointments'}
                </CardDescription>
              </div>
              <Button
                variant="outline"
                onClick={() => router.push('/appointments')}
              >
                View All
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {upcomingAppointments.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <CalendarDays className="mx-auto h-12 w-12 text-gray-300 mb-4" />
                <p>No upcoming appointments</p>
                <Button
                  variant="outline"
                  className="mt-4"
                  onClick={() => router.push(user.role === 'seller' ? '/appointments' : '/book-appointment')}
                >
                  {user.role === 'seller' ? 'Manage Schedule' : 'Book Your First Appointment'}
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                {upcomingAppointments.map((appointment) => (
                  <div
                    key={appointment._id}
                    className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50"
                  >
                    <div>
                      <h4 className="font-medium">{appointment.title}</h4>
                      <div className="flex items-center space-x-4 text-sm text-gray-600 mt-1">
                        <span>
                          {new Date(appointment.startTime).toLocaleDateString()} at{' '}
                          {new Date(appointment.startTime).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                        <span>
                          {user.role === 'seller' 
                            ? `with ${appointment.buyer.name}`
                            : `with ${appointment.seller.name}`
                          }
                        </span>
                      </div>
                    </div>
                    <Badge
                      variant={appointment.status === 'confirmed' ? 'default' : 'secondary'}
                    >
                      {appointment.status}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}