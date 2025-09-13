
import React, { useState, useEffect } from 'react';
import { User, Client } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Link2, Zap, CheckCircle } from 'lucide-react';

export default function LinkDemoData({ onLinked }) {
  const [isLoading, setIsLoading] = useState(false);
  const [isDone, setIsDone] = useState(false);
  const [demoClientId, setDemoClientId] = useState(null);

  useEffect(() => {
    // Find the Grace Community Church client
    const findDemoClient = async () => {
      try {
        const clients = await Client.list();
        console.log('Available clients:', clients);
        const graceClient = clients.find(c => c.name === 'Grace Community Church');
        if (graceClient) {
          setDemoClientId(graceClient.id);
        } else if (clients.length > 0) {
          // If no Grace Community Church found, use the first available client
          setDemoClientId(clients[0].id);
          console.log('Using first available client:', clients[0]);
        }
      } catch (error) {
        console.error('Failed to find demo client:', error);
      }
    };
    findDemoClient();
  }, []);

  const handleLinkAccount = async () => {
    if (!demoClientId) {
      alert('No demo client found. Please make sure demo data exists.');
      return;
    }

    setIsLoading(true);
    try {
      await User.updateMyUserData({ 
        client_id: demoClientId,
        church_role: 'church_admin',
        permissions: [
            "manage_visits", "manage_checkins", "manage_kids_checkin", 
            "manage_followup", "manage_communications", "manage_branding", 
            "manage_users", "view_analytics", "manage_templates", "manage_ministries"
        ]
      });
      setIsDone(true);
      alert("Success! Your account is now linked to the demo data. Please refresh the page to see all the features.");
      if (onLinked) onLinked();
    } catch (error) {
      console.error("Failed to link account:", error);
      alert("An error occurred. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  if (isDone) {
    return (
        <Card className="bg-green-50 border-green-200">
            <CardHeader>
                <CardTitle className="flex items-center gap-2 text-green-900">
                    <CheckCircle className="w-5 h-5" />
                    Account Linked!
                </CardTitle>
            </CardHeader>
            <CardContent>
                <p className="text-green-800 font-medium">
                    Your account now has full access to the demo data. 
                    Please **refresh your browser window** to see all the changes take effect.
                </p>
            </CardContent>
        </Card>
    );
  }

  return (
    <Card className="bg-blue-50 border-blue-200">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-blue-900">
          <Zap className="w-5 h-5" />
          Fix Account Access
        </CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-blue-800 mb-4">
          This user account has an invalid client reference or church data could not be loaded. Click below to link this account to the demo client and restore access.
        </p>
        <Button 
          onClick={handleLinkAccount} 
          disabled={isLoading || !demoClientId} 
          className="gap-2 bg-blue-600 hover:bg-blue-700"
        >
          <Link2 className="w-4 h-4" />
          {isLoading ? 'Linking...' : !demoClientId ? 'Finding Demo Data...' : 'Fix Account & Link to Demo Data'}
        </Button>
      </CardContent>
    </Card>
  );
}
