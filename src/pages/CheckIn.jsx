
import React, { useState, useEffect } from 'react';
import { Visit } from '@/api/entities';
import { Client } from '@/api/entities';
import { User } from '@/api/entities';
import { QrCode, UserPlus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import CameraScanner from '../components/visits/CameraScanner';
import VisitForm from '../components/visits/VisitForm';
import CheckInCard from '../components/checkin/CheckInCard';
import { format, parseISO } from 'date-fns';
import { createPageUrl } from '@/utils';
import { Link } from 'react-router-dom';

export default function CheckInPage() {
  const [visits, setVisits] = useState([]);
  const [client, setClient] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [isLoading, setIsLoading] = useState(true);
  const [canAccess, setCanAccess] = useState(false);

  const [isScanQrDialogOpen, setIsScanQrDialogOpen] = useState(false);
  const [isManualCheckInDialogOpen, setIsManualCheckInDialogOpen] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const currentUser = await User.me();

      // Role-based access control check
      const hasPermission = currentUser.church_role === 'church_admin' || (currentUser.permissions || []).includes('manage_checkins');
      setCanAccess(hasPermission);

      if (!hasPermission) {
        setIsLoading(false);
        return;
      }

      if (!currentUser.client_id) {
        setIsLoading(false);
        return;
      }

      const currentClient = await Client.get(currentUser.client_id);
      setClient(currentClient);

      const today = format(new Date(), 'yyyy-MM-dd');
      const visitData = await Visit.filter({ visit_date: today }, '-created_date');
      setVisits(visitData);

    } catch (error) {
      console.error("Failed to load check-in data:", error);
      // Even if error, if the user can't access, maintain that state
      setCanAccess(false);
    }
    setIsLoading(false);
  };

  const handleStatusChange = async () => {
    // Reload data when a visit's status is changed from the card
    loadData();
  }

  const filteredVisits = visits.filter(visit => {
    const matchesSearch = searchTerm === '' ||
      visit.visitor_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      visit.visitor_email.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = statusFilter === 'all' || visit.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const checkInUrl = client ? `${window.location.origin}${createPageUrl(`PublicCheckIn?client_id=${client.id}`)}` : '';
  const kioskUrl = client ? createPageUrl(`KioskDisplay?client_id=${client.id}`) : '';

  const qrCodeUrl = checkInUrl
    ? `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(checkInUrl)}&ecc=H`
    : '';

  const newVisitorUrl = client ? `${window.location.origin}${createPageUrl(`PublicConnectionCard?client_id=${client.id}&source=check_in_kiosk`)}` : '';
  const newVisitorQrCodeUrl = newVisitorUrl
    ? `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(newVisitorUrl)}&ecc=H`
    : '';

  // Conditional rendering for access control
  if (!canAccess && !isLoading) {
    return (
      <div className="p-6 space-y-6 max-w-4xl mx-auto">
        <Card className="border-red-200 bg-red-50">
          <CardContent className="p-8 text-center">
            {/* AlertCircle icon removed as per outline */}
            <h2 className="text-xl font-bold text-red-800 mb-2">Access Restricted</h2>
            <p className="text-red-700">You do not have permission to access the Check-in Station.</p>
            <p className="text-red-600 text-sm mt-1">Please contact your church administrator for access.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  // If loading or has access, render the main content
  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Check-in Station</h1>
        <p className="text-slate-600 mt-1">
          Monitor today's visitor check-ins and manage your self-service kiosk.
        </p>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2">
          {/* Quick Actions for Check-in */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
            <Dialog open={isScanQrDialogOpen} onOpenChange={setIsScanQrDialogOpen}>
              <DialogTrigger asChild>
                <Button className="w-full gap-2">
                  <QrCode className="w-4 h-4" />
                  Scan QR Code
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                  <DialogTitle>Scan QR Code for Check-in</DialogTitle>
                </DialogHeader>
                <CameraScanner client={client} onScan={(data) => {
                  console.log("QR Scanned:", data);
                  // Implement logic to handle scanned QR data (e.g., auto-check-in, pre-fill form)
                  // For now, close dialog and reload data
                  setIsScanQrDialogOpen(false);
                  loadData(); 
                }} />
              </DialogContent>
            </Dialog>

            <Dialog open={isManualCheckInDialogOpen} onOpenChange={setIsManualCheckInDialogOpen}>
              <DialogTrigger asChild>
                <Button variant="secondary" className="w-full gap-2">
                  <UserPlus className="w-4 h-4" />
                  Manual Check-in
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[600px]">
                <DialogHeader>
                  <DialogTitle>Manual Visitor Check-in</DialogTitle>
                </DialogHeader>
                <VisitForm
                  client={client}
                  onSuccess={() => {
                    loadData(); // Reload data after successful submission
                    setIsManualCheckInDialogOpen(false); // Close dialog
                  }}
                />
              </DialogContent>
            </Dialog>
          </div>

          <Card className="border-0 shadow-sm bg-white/80 backdrop-blur-sm">
            <CardContent className="p-6">
              <div className="flex flex-wrap items-center gap-4">
                <div className="flex items-center gap-2 flex-1">
                  {/* Search icon removed as per outline */}
                  <Input
                    placeholder="Search visitors for today..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full"
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* QR Code & Kiosk */}
        <Card className="border-0 shadow-sm bg-white/80 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <QrCode className="w-5 h-5" />
              Self-Service Kiosk
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-1 gap-4 text-center">
                  <div>
                      <h4 className="font-semibold text-slate-700">Pre-Registered</h4>
                      {qrCodeUrl ? (
                          <img src={qrCodeUrl} alt="Pre-registered Visitor QR Code" className="mx-auto rounded-lg shadow-sm mt-2" />
                      ) : <div className="h-[150px] bg-slate-200 animate-pulse rounded-lg mt-2"/>}
                      <p className="text-xs text-slate-500 mt-2">Scan to check-in an existing reservation.</p>
                  </div>
                   <div>
                      <h4 className="font-semibold text-slate-700">New Visitor</h4>
                      {newVisitorQrCodeUrl ? (
                          <img src={newVisitorQrCodeUrl} alt="New Visitor QR Code" className="mx-auto rounded-lg shadow-sm mt-2" />
                      ) : <div className="h-[150px] bg-slate-200 animate-pulse rounded-lg mt-2"/>}
                      <p className="text-xs text-slate-500 mt-2">Scan to fill out a connection card.</p>
                  </div>
              </div>
              <Link to={kioskUrl} target="_blank">
                <Button variant="secondary" className="w-full gap-2 mt-4" disabled={!kioskUrl}>
                  {/* MonitorPlay icon removed as per outline */}
                  Open Full Kiosk Display
                </Button>
              </Link>
          </CardContent>
        </Card>
      </div>

      {/* Check-ins List */}
      <div className="space-y-4">
        <h2 className="text-xl font-semibold text-slate-900">
          Today's Visitors ({filteredVisits.length})
        </h2>
        {filteredVisits.length === 0 ? (
          <Card className="border-0 shadow-sm bg-white/80 backdrop-blur-sm">
            <CardContent className="p-12 text-center">
              <UserPlus className="w-16 h-16 mx-auto text-slate-300 mb-4" /> {/* Replaced Users icon */}
              <h3 className="text-xl font-semibold text-slate-600 mb-2">No Scheduled Visits Today</h3>
              <p className="text-slate-500">
                Visitors scheduled for today will appear here.
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid md:grid-cols-2 gap-4">
            {filteredVisits.map((visit) => (
              <CheckInCard /* Replaced VisitCard with CheckInCard */
                key={visit.id}
                visit={visit}
                client={client}
                onStatusChange={handleStatusChange}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
