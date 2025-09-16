'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { User, Settings, Calendar, DollarSign, Plus, X } from 'lucide-react';

interface UserProfile {
  _id: string;
  name: string;
  email: string;
  role: 'buyer' | 'seller';
  bio?: string;
  hourlyRate?: number;
  services?: string[];
  availability?: {
    [key: string]: {
      start: string;
      end: string;
      available: boolean;
    };
  };
}

const DAYS_OF_WEEK = [
  'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'
];

const DAY_LABELS = {
  monday: 'Monday',
  tuesday: 'Tuesday',
  wednesday: 'Wednesday',
  thursday: 'Thursday',
  friday: 'Friday',
  saturday: 'Saturday',
  sunday: 'Sunday',
};

export default function Profile() {
  const { data: session } = useSession();
  const router = useRouter();
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [newService, setNewService] = useState('');

  // Form state
  const [bio, setBio] = useState('');
  const [hourlyRate, setHourlyRate] = useState<number>(0);
  const [services, setServices] = useState<string[]>([]);
  const [availability, setAvailability] = useState<UserProfile['availability']>({});

  useEffect(() => {
    if (!session) {
      router.push('/auth/signin');
      return;
    }
    fetchUserProfile();
  }, [session, router]);

  const fetchUserProfile = async () => {
    try {
      const response = await fetch('/api/user/profile');
      if (response.status === 404) {
        router.push('/auth/role-setup');
        return;
      }
      const data = await response.json();
      setUser(data.user);
      
      // Initialize form state
      setBio(data.user.bio || '');
      setHourlyRate(data.user.hourlyRate || 0);
      setServices(data.user.services || []);
      setAvailability(data.user.availability || {});
    } catch (error) {
      console.error('Failed to fetch user profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveProfile = async () => {
    setSaving(true);
    try {
      const updates = {
        bio,
        ...(user?.role === 'seller' && {
          hourlyRate,
          services,
          availability,
        }),
      };

      const response = await fetch('/api/user/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updates),
      });

      if (response.ok) {
        const data = await response.json();
        setUser(data.user);
        alert('Profile updated successfully!');
      } else {
        throw new Error('Failed to update profile');
      }
    } catch (error) {
      console.error('Save error:', error);
      alert('Failed to save profile. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const addService = () => {
    if (newService.trim() && !services.includes(newService.trim())) {
      setServices([...services, newService.trim()]);
      setNewService('');
    }
  };

  const removeService = (service: string) => {
    setServices(services.filter(s => s !== service));
  };

  const updateAvailability = (day: string, field: 'start' | 'end' | 'available', value: string | boolean) => {
    setAvailability(prev => ({
      ...prev,
      [day]: {
        ...prev?.[day],
        [field]: value,
      },
    }));
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="flex items-center space-x-2">
          <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
          <span>Loading profile...</span>
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Profile Settings</h1>
              <p className="text-gray-600">Manage your account information and preferences</p>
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

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Profile Card */}
          <div className="lg:col-span-1">
            <Card>
              <CardHeader className="text-center">
                <div className="mx-auto w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center">
                  <User className="h-8 w-8 text-blue-600" />
                </div>
                <CardTitle>{user.name}</CardTitle>
                <CardDescription>{user.email}</CardDescription>
                <Badge variant={user.role === 'seller' ? 'default' : 'secondary'}>
                  {user.role === 'seller' ? 'Seller' : 'Buyer'}
                </Badge>
              </CardHeader>
            </Card>
          </div>

          {/* Settings Tabs */}
          <div className="lg:col-span-3">
            <Tabs defaultValue="general" className="space-y-6">
              <TabsList className="grid w-full grid-cols-2 lg:grid-cols-3">
                <TabsTrigger value="general" className="flex items-center space-x-2">
                  <User className="h-4 w-4" />
                  <span>General</span>
                </TabsTrigger>
                {user.role === 'seller' && (
                  <>
                    <TabsTrigger value="services" className="flex items-center space-x-2">
                      <Settings className="h-4 w-4" />
                      <span>Services</span>
                    </TabsTrigger>
                    <TabsTrigger value="availability" className="flex items-center space-x-2">
                      <Calendar className="h-4 w-4" />
                      <span>Availability</span>
                    </TabsTrigger>
                  </>
                )}
              </TabsList>

              <TabsContent value="general" className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>General Information</CardTitle>
                    <CardDescription>
                      Update your basic profile information
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <Label htmlFor="name">Name</Label>
                      <Input
                        id="name"
                        value={user.name}
                        disabled
                        className="bg-gray-50"
                      />
                      <p className="text-xs text-gray-500 mt-1">
                        Name is synced from your Google account
                      </p>
                    </div>
                    <div>
                      <Label htmlFor="email">Email</Label>
                      <Input
                        id="email"
                        value={user.email}
                        disabled
                        className="bg-gray-50"
                      />
                    </div>
                    <div>
                      <Label htmlFor="bio">Bio</Label>
                      <Textarea
                        id="bio"
                        value={bio}
                        onChange={(e) => setBio(e.target.value)}
                        placeholder="Tell others about yourself..."
                        rows={4}
                      />
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              {user.role === 'seller' && (
                <>
                  <TabsContent value="services" className="space-y-6">
                    <Card>
                      <CardHeader>
                        <CardTitle>Services & Pricing</CardTitle>
                        <CardDescription>
                          Manage your services and hourly rates
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-6">
                        <div>
                          <Label htmlFor="hourlyRate">Hourly Rate ($)</Label>
                          <Input
                            id="hourlyRate"
                            type="number"
                            value={hourlyRate}
                            onChange={(e) => setHourlyRate(Number(e.target.value))}
                            placeholder="0"
                            min="0"
                          />
                        </div>

                        <div>
                          <Label>Services</Label>
                          <div className="flex space-x-2 mt-2">
                            <Input
                              value={newService}
                              onChange={(e) => setNewService(e.target.value)}
                              placeholder="Add a service..."
                              onKeyPress={(e) => e.key === 'Enter' && addService()}
                            />
                            <Button type="button" onClick={addService}>
                              <Plus className="h-4 w-4" />
                            </Button>
                          </div>
                          {services.length > 0 && (
                            <div className="flex flex-wrap gap-2 mt-3">
                              {services.map((service, index) => (
                                <Badge key={index} variant="secondary" className="flex items-center space-x-1">
                                  <span>{service}</span>
                                  <X
                                    className="h-3 w-3 cursor-pointer hover:text-red-500"
                                    onClick={() => removeService(service)}
                                  />
                                </Badge>
                              ))}
                            </div>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  </TabsContent>

                  <TabsContent value="availability" className="space-y-6">
                    <Card>
                      <CardHeader>
                        <CardTitle>Weekly Availability</CardTitle>
                        <CardDescription>
                          Set your working hours for each day of the week
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4">
                          {DAYS_OF_WEEK.map((day) => (
                            <div key={day} className="flex items-center space-x-4 p-4 border rounded-lg">
                              <div className="w-20">
                                <Label className="font-medium">
                                  {DAY_LABELS[day as keyof typeof DAY_LABELS]}
                                </Label>
                              </div>
                              <Switch
                                checked={availability?.[day]?.available !== false}
                                onCheckedChange={(checked) => 
                                  updateAvailability(day, 'available', checked)
                                }
                              />
                              {availability?.[day]?.available !== false && (
                                <div className="flex items-center space-x-2">
                                  <Input
                                    type="time"
                                    value={availability?.[day]?.start || '09:00'}
                                    onChange={(e) => 
                                      updateAvailability(day, 'start', e.target.value)
                                    }
                                    className="w-32"
                                  />
                                  <span className="text-gray-500">to</span>
                                  <Input
                                    type="time"
                                    value={availability?.[day]?.end || '17:00'}
                                    onChange={(e) => 
                                      updateAvailability(day, 'end', e.target.value)
                                    }
                                    className="w-32"
                                  />
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  </TabsContent>
                </>
              )}

              <div className="flex justify-end">
                <Button
                  onClick={handleSaveProfile}
                  disabled={saving}
                  className="w-full sm:w-auto"
                >
                  {saving ? (
                    <div className="flex items-center space-x-2">
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>Saving...</span>
                    </div>
                  ) : (
                    'Save Changes'
                  )}
                </Button>
              </div>
            </Tabs>
          </div>
        </div>
      </div>
    </div>
  );
}