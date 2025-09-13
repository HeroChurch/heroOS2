
import React, { useState, useEffect } from 'react';
import { CampRegistration, Camp, Client, User } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Search,
  Download,
  FileText,
  Users,
  Calendar,
  Filter,
  Eye,
  CheckCircle,
  XCircle,
  Clock,
  AlertTriangle,
  Mail,
  Share2,
  QrCode,
  Plus
} from 'lucide-react';
import { format } from 'date-fns';
import { exportCampRegistrations } from '@/api/functions';
import CampShareDialog from '../components/camps/CampShareDialog';

const statusColors = {
  pending_approval: 'bg-yellow-100 text-yellow-800',
  approved: 'bg-green-100 text-green-800',
  waitlisted: 'bg-blue-100 text-blue-800',
  cancelled: 'bg-red-100 text-red-800',
  checked_in: 'bg-purple-100 text-purple-800'
};

const statusIcons = {
  pending_approval: <Clock className="w-3 h-3" />,
  approved: <CheckCircle className="w-3 h-3" />,
  waitlisted: <AlertTriangle className="w-3 h-3" />,
  cancelled: <XCircle className="w-3 h-3" />,
  checked_in: <Users className="w-3 h-3" />
};

const paymentColors = {
  pending: 'bg-gray-100 text-gray-800',
  paid_deposit: 'bg-blue-100 text-blue-800',
  paid_full: 'bg-green-100 text-green-800',
  refunded: 'bg-red-100 text-red-800'
};

export default function CampRegistrationsPage() {
  const [registrations, setRegistrations] = useState([]);
  const [camps, setCamps] = useState([]);
  const [client, setClient] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCamp, setSelectedCamp] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [paymentFilter, setPaymentFilter] = useState('all');
  const [registrationTypeFilter, setRegistrationTypeFilter] = useState('all');
  const [selectedRegistrations, setSelectedRegistrations] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isExporting, setIsExporting] = useState(false);
  const [selectedRegistration, setSelectedRegistration] = useState(null);
  const [showDetails, setShowDetails] = useState(false);
  const [selectedCampForShare, setSelectedCampForShare] = useState(null);
  const [isShareOpen, setIsShareOpen] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const currentUser = await User.me();
      if (!currentUser.client_id) {
        setIsLoading(false);
        return;
      }

      const [clientData, campData, registrationData] = await Promise.all([
        Client.get(currentUser.client_id),
        Camp.list('-created_date'),
        CampRegistration.list('-created_date')
      ]);

      setClient(clientData);
      setCamps(campData);
      setRegistrations(registrationData);
    } catch (error) {
      console.error('Failed to load registration data:', error);
    }
    setIsLoading(false);
  };

  const handleExportSelected = async (format = 'combined') => {
    if (selectedRegistrations.length === 0) {
      alert('Please select registrations to export');
      return;
    }

    setIsExporting(true);
    try {
      const response = await exportCampRegistrations({
        registrationIds: selectedRegistrations,
        format: format,
        campId: selectedCamp !== 'all' ? selectedCamp : null
      });

      // Create download link
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = format === 'combined' 
        ? `camp-registrations-${new Date().toISOString().split('T')[0]}.pdf`
        : `individual-registrations-${new Date().toISOString().split('T')[0]}.zip`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      a.remove();

    } catch (error) {
      console.error('Export failed:', error);
      alert('Failed to export registrations. Please try again.');
    }
    setIsExporting(false);
  };

  const handleExportSingle = async (registrationId) => {
    setIsExporting(true);
    try {
      const response = await exportCampRegistrations({
        registrationIds: [registrationId],
        format: 'individual'
      });

      const registration = registrations.find(r => r.id === registrationId);
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${registration?.participant_first_name}-${registration?.participant_last_name}-registration.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      a.remove();

    } catch (error) {
      console.error('Export failed:', error);
      alert('Failed to export registration. Please try again.');
    }
    setIsExporting(false);
  };

  const handleSelectAll = () => {
    const filteredIds = filteredRegistrations.map(r => r.id);
    if (selectedRegistrations.length === filteredIds.length) {
      setSelectedRegistrations([]);
    } else {
      setSelectedRegistrations(filteredIds);
    }
  };

  const handleSelectRegistration = (registrationId) => {
    setSelectedRegistrations(prev => 
      prev.includes(registrationId)
        ? prev.filter(id => id !== registrationId)
        : [...prev, registrationId]
    );
  };

  const handleViewDetails = (registration) => {
    setSelectedRegistration(registration);
    setShowDetails(true);
  };

  const filteredRegistrations = registrations.filter(registration => {
    const camp = camps.find(c => c.id === registration.camp_id);
    const fullName = `${registration.participant_first_name} ${registration.participant_last_name}`.toLowerCase();
    const parentName = registration.parent_guardian_name?.toLowerCase() || '';
    
    const matchesSearch = searchTerm === '' || 
      fullName.includes(searchTerm.toLowerCase()) ||
      parentName.includes(searchTerm.toLowerCase()) ||
      registration.participant_email?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesCamp = selectedCamp === 'all' || registration.camp_id === selectedCamp;
    const matchesStatus = statusFilter === 'all' || registration.status === statusFilter;
    const matchesPayment = paymentFilter === 'all' || registration.payment_status === paymentFilter;
    const matchesType = registrationTypeFilter === 'all' || registration.registration_type === registrationTypeFilter;

    return matchesSearch && matchesCamp && matchesStatus && matchesPayment && matchesType;
  });

  const stats = {
    total: registrations.length,
    pending: registrations.filter(r => r.status === 'pending_approval').length,
    approved: registrations.filter(r => r.status === 'approved').length,
    students: registrations.filter(r => r.registration_type === 'student').length,
    chaperones: registrations.filter(r => r.registration_type === 'chaperone').length
  };

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Camp & Mission Registrations</h1>
          <p className="text-muted-foreground mt-1">
            View and manage all participant registrations for your camps and mission trips.
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            onClick={() => {
              // In a full implementation, this would open a camp creation dialog
              alert('Camp creation functionality would open here');
            }}
            className="gap-2"
          >
            <Plus className="w-4 h-4" />
            Create Camp
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <Card className="border-0 shadow-sm">
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-slate-900">{stats.total}</div>
            <p className="text-sm text-slate-600">Total Registrations</p>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-sm">
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-yellow-600">{stats.pending}</div>
            <p className="text-sm text-slate-600">Pending Approval</p>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-sm">
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-green-600">{stats.approved}</div>
            <p className="text-sm text-slate-600">Approved</p>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-sm">
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-blue-600">{stats.students}</div>
            <p className="text-sm text-slate-600">Students</p>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-sm">
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-purple-600">{stats.chaperones}</div>
            <p className="text-sm text-slate-600">Chaperones</p>
          </CardContent>
        </Card>
      </div>

      {/* Filters and Bulk Actions */}
      <Card className="border-0 shadow-sm">
        <CardContent className="p-6 space-y-4">
          {/* Search and Filters */}
          <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
            <div className="md:col-span-2 relative">
              <Search className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
              <Input
                placeholder="Search by participant or parent name..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={selectedCamp} onValueChange={setSelectedCamp}>
              <SelectTrigger>
                <SelectValue placeholder="All Events" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Events</SelectItem>
                {camps.map(camp => (
                  <SelectItem key={camp.id} value={camp.id}>{camp.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger>
                <SelectValue placeholder="All Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="pending_approval">Pending</SelectItem>
                <SelectItem value="approved">Approved</SelectItem>
                <SelectItem value="waitlisted">Waitlisted</SelectItem>
                <SelectItem value="cancelled">Cancelled</SelectItem>
              </SelectContent>
            </Select>
            <Select value={paymentFilter} onValueChange={setPaymentFilter}>
              <SelectTrigger>
                <SelectValue placeholder="All Payments" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Payments</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="paid_deposit">Paid Deposit</SelectItem>
                <SelectItem value="paid_full">Paid Full</SelectItem>
                <SelectItem value="refunded">Refunded</SelectItem>
              </SelectContent>
            </Select>
            <Select value={registrationTypeFilter} onValueChange={setRegistrationTypeFilter}>
              <SelectTrigger>
                <SelectValue placeholder="All Types" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="student">Students</SelectItem>
                <SelectItem value="chaperone">Chaperones</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Bulk Actions */}
          {selectedRegistrations.length > 0 && (
            <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg border border-blue-200">
              <div className="flex items-center gap-2">
                <Checkbox
                  checked={selectedRegistrations.length === filteredRegistrations.length}
                  onCheckedChange={handleSelectAll}
                />
                <span className="font-medium text-blue-900">
                  {selectedRegistrations.length} registration{selectedRegistrations.length !== 1 ? 's' : ''} selected
                </span>
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  onClick={() => handleExportSelected('combined')}
                  disabled={isExporting}
                  className="gap-2"
                >
                  <Download className="w-4 h-4" />
                  Export Combined PDF
                </Button>
                <Button
                  variant="outline"
                  onClick={() => handleExportSelected('individual')}
                  disabled={isExporting}
                  className="gap-2"
                >
                  <FileText className="w-4 h-4" />
                  Export Individual PDFs
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Registrations Table */}
      <Card className="border-0 shadow-sm">
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-8 text-center text-slate-500">Loading registrations...</div>
          ) : filteredRegistrations.length === 0 ? (
            <div className="p-8 text-center">
              <Users className="w-12 h-12 text-slate-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-slate-900 mb-2">No Registrations Found</h3>
              <p className="text-slate-500">
                {searchTerm || selectedCamp !== 'all' || statusFilter !== 'all'
                  ? "No registrations match your current filters."
                  : "No registrations have been submitted yet."
                }
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-50 border-b">
                  <tr>
                    <th className="p-4 text-left">
                      <Checkbox
                        checked={selectedRegistrations.length === filteredRegistrations.length && filteredRegistrations.length > 0}
                        onCheckedChange={handleSelectAll}
                      />
                    </th>
                    <th className="p-4 text-left font-medium text-slate-700">Participant</th>
                    <th className="p-4 text-left font-medium text-slate-700">Event</th>
                    <th className="p-4 text-left font-medium text-slate-700">Type</th>
                    <th className="p-4 text-left font-medium text-slate-700">Status</th>
                    <th className="p-4 text-left font-medium text-slate-700">Payment</th>
                    <th className="p-4 text-left font-medium text-slate-700">Submitted</th>
                    <th className="p-4 text-left font-medium text-slate-700">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredRegistrations.map((registration) => {
                    const camp = camps.find(c => c.id === registration.camp_id);
                    return (
                      <tr key={registration.id} className="border-b hover:bg-slate-50">
                        <td className="p-4">
                          <Checkbox
                            checked={selectedRegistrations.includes(registration.id)}
                            onCheckedChange={() => handleSelectRegistration(registration.id)}
                          />
                        </td>
                        <td className="p-4">
                          <div>
                            <div className="font-medium text-slate-900">
                              {registration.participant_first_name} {registration.participant_last_name}
                            </div>
                            <div className="text-sm text-slate-500">
                              {registration.parent_guardian_name && `Parent: ${registration.parent_guardian_name}`}
                            </div>
                          </div>
                        </td>
                        <td className="p-4">
                          <div className="font-medium text-slate-700">{camp?.name}</div>
                          <div className="text-sm text-slate-500">
                            {camp && format(new Date(camp.start_date), 'MMM d, yyyy')}
                          </div>
                        </td>
                        <td className="p-4">
                          <Badge variant="outline" className="capitalize">
                            {registration.registration_type}
                          </Badge>
                        </td>
                        <td className="p-4">
                          <Badge className={statusColors[registration.status]}>
                            <span className="flex items-center gap-1">
                              {statusIcons[registration.status]}
                              {registration.status.replace('_', ' ')}
                            </span>
                          </Badge>
                        </td>
                        <td className="p-4">
                          <Badge className={paymentColors[registration.payment_status]}>
                            {registration.payment_status.replace('_', ' ')}
                          </Badge>
                        </td>
                        <td className="p-4 text-sm text-slate-500">
                          {format(new Date(registration.created_date), 'MMM d, yyyy')}
                        </td>
                        <td className="p-4">
                          <div className="flex gap-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleViewDetails(registration)}
                              className="gap-1"
                            >
                              <Eye className="w-4 h-4" />
                              View
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleExportSingle(registration.id)}
                              disabled={isExporting}
                              className="gap-1"
                            >
                              <Download className="w-4 h-4" />
                              PDF
                            </Button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Camp Sharing Section */}
      {camps.length > 0 && (
        <Card className="border-0 shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Share2 className="w-5 h-5" />
              Share Camp Registration Forms
            </CardTitle>
            <p className="text-sm text-muted-foreground">
              Generate QR codes and embed codes for each camp registration form
            </p>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {camps.map(camp => (
                <Card key={camp.id} className="border border-slate-200">
                  <CardContent className="p-4">
                    <div className="space-y-3">
                      <div>
                        <h4 className="font-medium text-slate-900">{camp.name}</h4>
                        <p className="text-sm text-slate-500">{camp.location}</p>
                        <p className="text-sm text-slate-500">
                          {camp.start_date && format(new Date(camp.start_date), 'MMM d, yyyy')}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setSelectedCampForShare(camp);
                            setIsShareOpen(true);
                          }}
                          className="flex-1 gap-1"
                        >
                          <QrCode className="w-4 h-4" />
                          Share
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Registration Details Dialog */}
      <Dialog open={showDetails} onOpenChange={setShowDetails}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              Registration Details - {selectedRegistration?.participant_first_name} {selectedRegistration?.participant_last_name}
            </DialogTitle>
          </DialogHeader>
          {selectedRegistration && (
            <RegistrationDetailsView registration={selectedRegistration} camp={camps.find(c => c.id === selectedRegistration.camp_id)} />
          )}
        </DialogContent>
      </Dialog>

      {/* Camp Share Dialog */}
      <Dialog open={isShareOpen} onOpenChange={setIsShareOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Share {selectedCampForShare?.name}</DialogTitle>
          </DialogHeader>
          {selectedCampForShare && (
            <CampShareDialog camp={selectedCampForShare} />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

// Registration Details Component
function RegistrationDetailsView({ registration, camp }) {
  return (
    <div className="space-y-6">
      {/* Basic Info */}
      <div className="grid md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Participant Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <div><strong>Name:</strong> {registration.participant_first_name} {registration.participant_last_name}</div>
            <div><strong>Date of Birth:</strong> {registration.participant_dob ? format(new Date(registration.participant_dob), 'MMMM d, yyyy') : 'Not provided'}</div>
            <div><strong>Gender:</strong> {registration.participant_gender || 'Not specified'}</div>
            <div><strong>T-Shirt Size:</strong> {registration.t_shirt_size || 'Not specified'}</div>
            <div><strong>Type:</strong> {registration.registration_type}</div>
            {registration.roommate_request && (
              <div><strong>Roommate Request:</strong> {registration.roommate_request}</div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Contact Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            {registration.parent_guardian_name && (
              <>
                <div><strong>Parent/Guardian:</strong> {registration.parent_guardian_name}</div>
                <div><strong>Parent Email:</strong> {registration.parent_guardian_email}</div>
                <div><strong>Parent Phone:</strong> {registration.parent_guardian_phone}</div>
              </>
            )}
            <div><strong>Emergency Contact:</strong> {registration.emergency_contact_name}</div>
            <div><strong>Emergency Phone:</strong> {registration.emergency_contact_phone}</div>
            <div><strong>Relationship:</strong> {registration.emergency_contact_relationship}</div>
          </CardContent>
        </Card>
      </div>

      {/* Medical Information */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Medical Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          <div><strong>Allergies:</strong> {registration.medical_info?.allergies || 'None reported'}</div>
          <div><strong>Medications:</strong> {registration.medical_info?.medications || 'None reported'}</div>
          <div><strong>Dietary Restrictions:</strong> {registration.medical_info?.dietary_restrictions || 'None reported'}</div>
          <div><strong>Physician:</strong> {registration.medical_info?.physician_name || 'Not provided'}</div>
          <div><strong>Physician Phone:</strong> {registration.medical_info?.physician_phone || 'Not provided'}</div>
        </CardContent>
      </Card>

      {/* Insurance Information */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Insurance Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          <div><strong>Provider:</strong> {registration.insurance_info?.provider || 'Not provided'}</div>
          <div><strong>Policy Number:</strong> {registration.insurance_info?.policy_number || 'Not provided'}</div>
          <div><strong>Group Number:</strong> {registration.insurance_info?.group_number || 'Not provided'}</div>
        </CardContent>
      </Card>

      {/* Permissions & Status */}
      <div className="grid md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Permissions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <div className="flex items-center gap-2">
              {registration.permissions?.photo_release_granted ? (
                <CheckCircle className="w-4 h-4 text-green-600" />
              ) : (
                <XCircle className="w-4 h-4 text-red-600" />
              )}
              <span>Photo/Video Release</span>
            </div>
            <div className="flex items-center gap-2">
              {registration.permissions?.medical_treatment_authorized ? (
                <CheckCircle className="w-4 h-4 text-green-600" />
              ) : (
                <XCircle className="w-4 h-4 text-red-600" />
              )}
              <span>Medical Treatment Authorization</span>
            </div>
            <div className="flex items-center gap-2">
              {registration.liability_waiver?.waiver_agreed ? (
                <CheckCircle className="w-4 h-4 text-green-600" />
              ) : (
                <XCircle className="w-4 h-4 text-red-600" />
              )}
              <span>Liability Waiver Signed</span>
            </div>
            {registration.liability_waiver?.signature_date && (
              <div className="text-xs text-slate-500 mt-1">
                Waiver signed: {format(new Date(registration.liability_waiver.signature_date), 'MMMM d, yyyy \'at\' h:mm a')}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Registration Status</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <div className="flex items-center gap-2">
              <Badge className={statusColors[registration.status]}>
                {statusIcons[registration.status]}
                <span className="ml-1">{registration.status.replace('_', ' ')}</span>
              </Badge>
            </div>
            <div className="flex items-center gap-2">
              <Badge className={paymentColors[registration.payment_status]}>
                {registration.payment_status.replace('_', ' ')}
              </Badge>
            </div>
            <div><strong>Total Paid:</strong> ${registration.total_paid || 0}</div>
            <div><strong>Submitted:</strong> {format(new Date(registration.created_date), 'MMMM d, yyyy \'at\' h:mm a')}</div>
          </CardContent>
        </Card>
      </div>

      {registration.notes && (
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Staff Notes</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm">{registration.notes}</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
