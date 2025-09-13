import React, { useState, useEffect } from 'react';
import { User } from '@/api/entities';
import { Card, CardContent } from '@/components/ui/card';
import { Lock } from 'lucide-react';

export default function PermissionGate({ 
  permission, 
  children, 
  fallback = null,
  showMessage = true 
}) {
  const [currentUser, setCurrentUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const user = await User.me();
      setCurrentUser(user);
    } catch (error) {
      console.error('Failed to load user:', error);
      setCurrentUser(null);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return <div className="animate-pulse bg-slate-200 rounded h-8 w-full"></div>;
  }

  if (!currentUser) {
    return fallback || (showMessage ? (
      <Card className="border-yellow-200 bg-yellow-50">
        <CardContent className="p-4 text-center">
          <Lock className="w-8 h-8 mx-auto text-yellow-600 mb-2" />
          <p className="text-yellow-800">Please log in to access this feature.</p>
        </CardContent>
      </Card>
    ) : null);
  }

  // Church admins have access to everything
  if (currentUser.church_role === 'church_admin') {
    return children;
  }

  // Check specific permission
  const hasPermission = currentUser.permissions?.includes(permission);
  
  if (!hasPermission) {
    return fallback || (showMessage ? (
      <Card className="border-red-200 bg-red-50">
        <CardContent className="p-4 text-center">
          <Lock className="w-8 h-8 mx-auto text-red-600 mb-2" />
          <p className="text-red-800">You don't have permission to access this feature.</p>
          <p className="text-red-600 text-sm mt-1">Contact your church administrator for access.</p>
        </CardContent>
      </Card>
    ) : null);
  }

  return children;
}