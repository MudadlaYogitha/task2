'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Calendar } from '@/components/ui/calendar';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Search, Clock, DollarSign, User, CalendarDays } from 'lucide-react';
import { format } from 'date-fns';

interface Seller {
  _id: string;
  name: string;
  email: string;
  image?: string;
  bio?: string;
  hourlyRate?: number;
  services?: string[];
  availability?: any;
}

interface TimeSlot {
  start: string;
  end: string;
  available: boolean;
}

export default function BookAppointment() {
  const { data: session } = useSession();
  const router = useRouter();
  const [sellers, setSellers] = useState<Seller[]>([]);
  const [filteredSellers, setFilteredSellers] = useState<Seller[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSeller, setSelectedSeller] = useState<Seller | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
  const [availableSlots, setAvailableSlots] = useState<TimeSlot[]>([]);
  const [selectedSlot, setSelectedSlot] = useState<TimeSlot | null>(null);
  const [bookingTitle, setBookingTitle] = useState('');
  const [bookingDescription, setBookingDescription] = useState('');
  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  useEffect(() => {
    if (!session) {
      router.push('/auth/signin');
      return;
    }
    fetchSellers();
  }, [session, router]);

  useEffect(() => {
    const filtered = sellers.filter(seller =>
      seller.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      seller.bio?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      seller.services?.some(service => 
        service.toLowerCase().includes(searchTerm.toLowerCase())
      )
    );
    setFilteredSellers(filtered);
  }, [sellers, searchTerm]);

  useEffect(() => {
    if (selectedSeller && selectedDate) {
      fetchAvailability();
    }
  }, [selectedSeller, selectedDate]);

  const fetchSellers = async () => {
    try {
      const response = await fetch('/api/sellers');
      const data = await response.json();
      setSellers(data.sellers || []);
      setFilteredSellers(data.sellers || []);
    } catch (error) {
      console.error('Failed to fetch sellers:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchAvailability = async () => {
    if (!selectedSeller || !selectedDate) return;

    try {
      const dateStr = selectedDate.toISOString().split('T')[0];
      const response = await fetch(`/api/sellers/${selectedSeller._id}/availability?date=${dateStr}`);
      const data = await response.json();
      setAvailableSlots(data.slots || []);
    } catch (error) {
      console.error('Failed to fetch availability:', error);
      setAvailableSlots([]);
    }
  };

  const handleBookAppointment = async () => {
    if (!selectedSeller || !selectedSlot || !bookingTitle) return;

    setBooking(true);
    try {
      const response = await fetch('/api/appointments', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          sellerId: selectedSeller._id,
          startTime: selectedSlot.start,
          endTime: selectedSlot.end,
          title: bookingTitle,
          description: bookingDescription,
        }),
      });

      if (response.ok) {
        setIsDialogOpen(false);
        router.push('/appointments');
      } else {
        const error = await response.json();
        console.error('Booking failed:', error);
        alert('Failed to book appointment. Please try again.');
      }
    } catch (error) {
      console.error('Booking error:', error);
      alert('Failed to book appointment. Please try again.');
    } finally {
      setBooking(false);
    }
  };

  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="flex items-center space-x-2">
          <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
          <span>Loading sellers...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Book an Appointment</h1>
              <p className="text-gray-600">Find and book appointments with service providers</p>
            </div>
            <Button
              variant="outline"
              onClick={() => router.push('/dashboard')}
            >
              Back to Dashboard
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {!selectedSeller ? (
          <div className="space-y-6">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input
                placeholder="Search sellers by name, bio, or services..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>

            {/* Sellers Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredSellers.map((seller) => (
                <Card key={seller._id} className="hover:shadow-lg transition-shadow cursor-pointer">
                  <CardHeader>
                    <div className="flex items-center space-x-4">
                      <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                        <User className="h-6 w-6 text-blue-600" />
                      </div>
                      <div>
                        <CardTitle className="text-lg">{seller.name}</CardTitle>
                        <CardDescription>{seller.email}</CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {seller.bio && (
                      <p className="text-sm text-gray-600">{seller.bio}</p>
                    )}

                    {seller.hourlyRate && (
                      <div className="flex items-center space-x-2">
                        <DollarSign className="h-4 w-4 text-green-600" />
                        <span className="font-medium">${seller.hourlyRate}/hour</span>
                      </div>
                    )}

                    {seller.services && seller.services.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {seller.services.map((service, index) => (
                          <Badge key={index} variant="secondary" className="text-xs">
                            {service}
                          </Badge>
                        ))}
                      </div>
                    )}

                    <Button
                      onClick={() => setSelectedSeller(seller)}
                      className="w-full"
                    >
                      <CalendarDays className="h-4 w-4 mr-2" />
                      View Availability
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>

            {filteredSellers.length === 0 && (
              <div className="text-center py-12">
                <User className="mx-auto h-12 w-12 text-gray-300 mb-4" />
                <p className="text-gray-500">No sellers found matching your search</p>
              </div>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Left Side - Seller Info & Calendar */}
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                        <User className="h-6 w-6 text-blue-600" />
                      </div>
                      <div>
                        <CardTitle>{selectedSeller.name}</CardTitle>
                        <CardDescription>{selectedSeller.email}</CardDescription>
                      </div>
                    </div>
                    <Button
                      variant="outline"
                      onClick={() => {
                        setSelectedSeller(null);
                        setSelectedDate(new Date());
                        setAvailableSlots([]);
                        setSelectedSlot(null);
                      }}
                    >
                      Back
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  {selectedSeller.bio && <p className="text-gray-600 mb-4">{selectedSeller.bio}</p>}
                  {selectedSeller.hourlyRate && (
                    <div className="flex items-center space-x-2 mb-2">
                      <DollarSign className="h-4 w-4 text-green-600" />
                      <span className="font-medium">${selectedSeller.hourlyRate}/hour</span>
                    </div>
                  )}
                  {selectedSeller.services && selectedSeller.services.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {selectedSeller.services.map((service, index) => (
                        <Badge key={index} variant="secondary">
                          {service}
                        </Badge>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Select a Date</CardTitle>
                  <CardDescription>Choose a date to view available time slots</CardDescription>
                </CardHeader>
                <CardContent>
                  <Calendar
                    mode="single"
                    selected={selectedDate}
                    onSelect={setSelectedDate}
                    disabled={(date) => date < new Date()}
                    className="rounded-md border"
                  />
                </CardContent>
              </Card>
            </div>

            {/* Right Side - Available Slots */}
            <div>
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Clock className="h-5 w-5" />
                    <span>Available Times</span>
                  </CardTitle>
                  <CardDescription>
                    {selectedDate ? format(selectedDate, 'MMMM d, yyyy') : 'Select a date'}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {availableSlots.length === 0 ? (
                    <div className="text-center py-8 text-gray-500">
                      <Clock className="mx-auto h-12 w-12 text-gray-300 mb-4" />
                      <p>No available slots for this date</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 gap-3">
                      {availableSlots.map((slot, index) => (
                        <Button
                          key={index}
                          variant={selectedSlot === slot ? "default" : "outline"}
                          className="h-auto p-4"
                          onClick={() => setSelectedSlot(slot)}
                        >
                          <div className="text-center">
                            <div className="font-medium">
                              {formatTime(slot.start)}
                            </div>
                            <div className="text-xs text-muted-foreground">
                              {formatTime(slot.end)}
                            </div>
                          </div>
                        </Button>
                      ))}
                    </div>
                  )}

                  {selectedSlot && (
                    <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                      <DialogTrigger asChild>
                        <Button className="w-full mt-6">
                          Book This Slot
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>Book Appointment</DialogTitle>
                          <DialogDescription>
                            Booking with {selectedSeller.name} on{' '}
                            {selectedDate && format(selectedDate, 'MMMM d, yyyy')} at{' '}
                            {formatTime(selectedSlot.start)}
                          </DialogDescription>
                        </DialogHeader>
                        <div className="space-y-4">
                          <div>
                            <Label htmlFor="title">Meeting Title *</Label>
                            <Input
                              id="title"
                              value={bookingTitle}
                              onChange={(e) => setBookingTitle(e.target.value)}
                              placeholder="e.g., Consultation Meeting"
                            />
                          </div>
                          <div>
                            <Label htmlFor="description">Description (Optional)</Label>
                            <Textarea
                              id="description"
                              value={bookingDescription}
                              onChange={(e) => setBookingDescription(e.target.value)}
                              placeholder="Add any additional details or agenda items..."
                              rows={3}
                            />
                          </div>
                          <Button
                            onClick={handleBookAppointment}
                            disabled={booking || !bookingTitle}
                            className="w-full"
                          >
                            {booking ? (
                              <div className="flex items-center space-x-2">
                                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                <span>Booking...</span>
                              </div>
                            ) : (
                              'Confirm Booking'
                            )}
                          </Button>
                        </div>
                      </DialogContent>
                    </Dialog>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}