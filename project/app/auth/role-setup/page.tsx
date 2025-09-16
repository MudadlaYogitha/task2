'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { UserCheck, ShoppingCart, Calendar, DollarSign, Users, Clock } from 'lucide-react';

export default function RoleSetup() {
  const [selectedRole, setSelectedRole] = useState<'buyer' | 'seller' | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const { data: session } = useSession();

  const handleRoleSelection = async () => {
    if (!selectedRole || !session) return;

    setIsLoading(true);
    try {
      const response = await fetch('/api/auth/setup-role', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ role: selectedRole }),
      });

      if (response.ok) {
        router.push('/dashboard');
      } else {
        const error = await response.json();
        console.error('Setup error:', error);
        // Handle error
      }
    } catch (error) {
      console.error('Setup error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 flex items-center justify-center p-4">
      <div className="max-w-4xl w-full space-y-6">
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold text-gray-900">Choose Your Role</h1>
          <p className="text-lg text-gray-600">
            Select how you'd like to use the platform
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Buyer Card */}
          <Card 
            className={`cursor-pointer transition-all duration-200 hover:shadow-lg ${
              selectedRole === 'buyer' 
                ? 'ring-2 ring-blue-500 shadow-lg' 
                : 'hover:ring-1 hover:ring-gray-200'
            }`}
            onClick={() => setSelectedRole('buyer')}
          >
            <CardHeader className="text-center">
              <div className="mx-auto p-3 bg-blue-100 rounded-full w-16 h-16 flex items-center justify-center">
                <ShoppingCart className="h-8 w-8 text-blue-600" />
              </div>
              <CardTitle className="text-xl">I'm a Buyer</CardTitle>
              <CardDescription>
                Book appointments with service providers
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <div className="flex items-center space-x-3">
                  <Users className="h-4 w-4 text-blue-600" />
                  <span className="text-sm">Browse available sellers</span>
                </div>
                <div className="flex items-center space-x-3">
                  <Calendar className="h-4 w-4 text-blue-600" />
                  <span className="text-sm">View real-time availability</span>
                </div>
                <div className="flex items-center space-x-3">
                  <Clock className="h-4 w-4 text-blue-600" />
                  <span className="text-sm">Book instant appointments</span>
                </div>
              </div>

              <Badge variant="secondary" className="w-full justify-center">
                Free to use
              </Badge>
            </CardContent>
          </Card>

          {/* Seller Card */}
          <Card 
            className={`cursor-pointer transition-all duration-200 hover:shadow-lg ${
              selectedRole === 'seller' 
                ? 'ring-2 ring-green-500 shadow-lg' 
                : 'hover:ring-1 hover:ring-gray-200'
            }`}
            onClick={() => setSelectedRole('seller')}
          >
            <CardHeader className="text-center">
              <div className="mx-auto p-3 bg-green-100 rounded-full w-16 h-16 flex items-center justify-center">
                <UserCheck className="h-8 w-8 text-green-600" />
              </div>
              <CardTitle className="text-xl">I'm a Seller</CardTitle>
              <CardDescription>
                Offer your services and manage appointments
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <div className="flex items-center space-x-3">
                  <Calendar className="h-4 w-4 text-green-600" />
                  <span className="text-sm">Sync with Google Calendar</span>
                </div>
                <div className="flex items-center space-x-3">
                  <Clock className="h-4 w-4 text-green-600" />
                  <span className="text-sm">Set your availability</span>
                </div>
                <div className="flex items-center space-x-3">
                  <DollarSign className="h-4 w-4 text-green-600" />
                  <span className="text-sm">Set your rates</span>
                </div>
              </div>

              <Badge variant="outline" className="w-full justify-center border-green-500 text-green-700">
                Earn money
              </Badge>
            </CardContent>
          </Card>
        </div>

        {selectedRole && (
          <div className="text-center">
            <Button
              onClick={handleRoleSelection}
              disabled={isLoading}
              size="lg"
              className={`w-full max-w-md h-12 ${
                selectedRole === 'buyer' 
                  ? 'bg-blue-600 hover:bg-blue-700' 
                  : 'bg-green-600 hover:bg-green-700'
              }`}
            >
              {isLoading ? (
                <div className="flex items-center space-x-2">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Setting up...</span>
                </div>
              ) : (
                `Continue as ${selectedRole === 'buyer' ? 'Buyer' : 'Seller'}`
              )}
            </Button>
          </div>
        )}

        <div className="text-center text-sm text-gray-500">
          You can change your role later in your profile settings
        </div>
      </div>
    </div>
  );
}