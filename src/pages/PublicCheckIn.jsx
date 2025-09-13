import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Client, Visit } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, User, CheckCircle, XCircle } from 'lucide-react';
import { format, parseISO } from 'date-fns';

export default function PublicCheckIn() {
  const [searchParams] = useSearchParams();
  const clientId = searchParams.get('client_id');
  
  const [client, setClient] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSearching, setIsSearching] = useState(false);
  const [isCheckingIn, setIsCheckingIn] = useState(false);

  const [searchTerm, setSearchTerm] = useState('');
  const [foundVisit, setFoundVisit] = useState(null);
  const [step, setStep] = useState('form'); // form, confirm, success, error
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    if (clientId) {
      const loadClient = async () => {
        const clientData = await Client.get(clientId);
        setClient(clientData);
        setIsLoading(false);
      };
      loadClient();
    }
  }, [clientId]);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchTerm) return;
    setIsSearching(true);
    setErrorMessage('');
    setFoundVisit(null);

    // This is a simplified search. A real app might do this on the backend.
    const visits = await Visit.filter({ 
      client_id: clientId, 
      status: 'confirmed'
    });

    const lowerCaseSearch = searchTerm.toLowerCase();
    const matchedVisit = visits.find(v => 
      v.visitor_name.toLowerCase().includes(lowerCaseSearch) ||
      v.visitor_email.toLowerCase() === lowerCaseSearch
    );

    if (matchedVisit) {
      setFoundVisit(matchedVisit);
      setStep('confirm');
    } else {
      setErrorMessage("We couldn't find a planned visit with that name or email. Please see a volunteer at the welcome desk for assistance.");
      setStep('error');
    }
    setIsSearching(false);
  };

  const handleCheckIn = async () => {
    setIsCheckingIn(true);
    try {
      await Visit.update(foundVisit.id, { status: 'completed' });
      setStep('success');
    } catch (error) {
      setErrorMessage("Something went wrong during check-in. Please see a volunteer.");
      setStep('error');
    }
    setIsCheckingIn(false);
  };

  const resetFlow = () => {
    setSearchTerm('');
    setFoundVisit(null);
    setErrorMessage('');
    setStep('form');
  }

  if (isLoading) {
    return <div className="flex justify-center items-center h-screen"><Loader2 className="w-8 h-8 animate-spin" /></div>;
  }

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-md shadow-xl">
        <CardHeader className="text-center">
          {client?.branding?.logo_url && (
            <img src={client.branding.logo_url} alt={`${client.name} Logo`} className="max-h-16 mx-auto mb-4" />
          )}
          <CardTitle className="text-2xl font-bold">Visitor Check-in</CardTitle>
        </CardHeader>
        <CardContent>
          {step === 'form' && (
            <form onSubmit={handleSearch} className="space-y-4">
              <p className="text-slate-600 text-center">Enter the name or email you used to plan your visit.</p>
              <div className="space-y-1">
                <Input
                  id="search"
                  placeholder="Your Name or Email"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  required
                />
              </div>
              <Button type="submit" className="w-full" disabled={isSearching}>
                {isSearching ? <Loader2 className="w-4 h-4 animate-spin" /> : "Find My Visit"}
              </Button>
            </form>
          )}

          {step === 'confirm' && foundVisit && (
            <div className="text-center space-y-4">
              <User className="w-12 h-12 mx-auto text-blue-500" />
              <h3 className="text-xl font-semibold">Welcome, {foundVisit.visitor_name}!</h3>
              <p className="text-slate-600">
                You're scheduled for the {foundVisit.service_time} service at {foundVisit.campus}.
              </p>
              <p>Is this you?</p>
              <div className="flex gap-4">
                <Button variant="outline" onClick={resetFlow} className="w-full">No, that's not me</Button>
                <Button onClick={handleCheckIn} className="w-full" disabled={isCheckingIn}>
                  {isCheckingIn ? <Loader2 className="w-4 h-4 animate-spin" /> : "Yes, Check Me In"}
                </Button>
              </div>
            </div>
          )}

          {step === 'success' && (
            <div className="text-center space-y-4">
              <CheckCircle className="w-16 h-16 mx-auto text-green-500" />
              <h3 className="text-2xl font-bold">You're Checked In!</h3>
              <p className="text-slate-600">Welcome to {client.name}! We're so glad you're here.</p>
              <Button onClick={resetFlow} className="w-full">Done</Button>
            </div>
          )}
          
          {step === 'error' && (
            <div className="text-center space-y-4">
              <XCircle className="w-16 h-16 mx-auto text-red-500" />
              <h3 className="text-xl font-bold">Visit Not Found</h3>
              <p className="text-slate-600">{errorMessage}</p>
              <Button onClick={resetFlow} variant="outline" className="w-full">Try Again</Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}