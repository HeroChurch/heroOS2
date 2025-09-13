import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Search,
  Filter,
  Eye,
  MoreVertical,
  CheckCircle,
  XCircle,
  Clock,
  Shield,
  UserPlus,
  Mail,
  Phone
} from 'lucide-react';
import { format } from 'date-fns';
import { VolunteerInterest, ServiceTeamMember } from '@/api/entities';

const statusColors = {
  submitted: 'bg-blue-100 text-blue-800',
  under_review: 'bg-yellow-100 text-yellow-800', 
  background_pending: 'bg-orange-100 text-orange-800',
  training_pending: 'bg-purple-100 text-purple-800',
  approved: 'bg-green-100 text-green-800',
  declined: 'bg-red-100 text-red-800',
  inactive: 'bg-gray-100 text-gray-800'
};

export default function VolunteerInterestList({ interests, opportunities, onUpdate }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedInterest, setSelectedInterest] = useState(null);
  const [showDetails, setShowDetails] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  const filteredInterests = interests.filter(interest => {
    const matchesSearch = interest.personal_info?.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         interest.personal_info?.email?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || interest.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleStatusChange = async (interestId, newStatus) => {
    setIsProcessing(true);
    try {
      await VolunteerInterest.update(interestId, { status: newStatus });
      onUpdate();
    } catch (error) {
      console.error('Failed to update status:', error);
      alert('Failed to update status');
    }
    setIsProcessing(false);
  };

  const handleApproveAndAddToTeam = async (interest) => {
    setIsProcessing(true);
    try {
      const opportunity = opportunities.find(o => o.id === interest.volunteer_opportunity_id);
      
      // Create ServiceTeamMember record
      const teamMemberData = {
        client_id: interest.client_id,
        name: interest.personal_info.full_name,
        email: interest.personal_info.email,
        phone: interest.personal_info.phone,
        roles: [], // This would need to be mapped from volunteer opportunity
        skills: interest.experience?.relevant_skills ? [interest.experience.relevant_skills] : [],
        is_active: true,
        notes: `Added from volunteer interest application on ${format(new Date(), 'MMM d, yyyy')}`
      };

      const teamMember = await ServiceTeamMember.create(teamMemberData);

      // Update volunteer interest
      await VolunteerInterest.update(interest.id, {
        status: 'approved',
        approved_by: 'current_user', // This should be the actual user ID
        approved_date: new Date().toISOString(),
        added_to_team: true,
        service_team_member_id: teamMember.id
      });

      onUpdate();
      alert('Volunteer approved and added to team successfully!');
    } catch (error) {
      console.error('Failed to approve and add to team:', error);
      alert('Failed to approve volunteer');
    }
    setIsProcessing(false);
  };

  const getOpportunityTitle = (opportunityId) => {
    const opp = opportunities.find(o => o.id === opportunityId);
    return opp?.title || 'Unknown Opportunity';
  };

  return (
    <div className="space-y-6">
      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2">
              <Search className="w-4 h-4 text-slate-500" />
              <Input
                placeholder="Search applications..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-64"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="submitted">Submitted</SelectItem>
                <SelectItem value="under_review">Under Review</SelectItem>
                <SelectItem value="background_pending">Background Pending</SelectItem>
                <SelectItem value="training_pending">Training Pending</SelectItem>
                <SelectItem value="approved">Approved</SelectItem>
                <SelectItem value="declined">Declined</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Applications List */}
      <div className="space-y-4">
        {filteredInterests.map(interest => (
          <Card key={interest.id} className="border-0 shadow-sm hover:shadow-lg transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="font-semibold text-lg text-slate-900">
                      {interest.personal_info?.full_name || 'Unknown'}
                    </h3>
                    <Badge className={statusColors[interest.status]}>
                      {interest.status.replace('_', ' ')}
                    </Badge>
                    {interest.background_check?.required && (
                      <Badge variant="outline" className="text-amber-700 border-amber-300">
                        <Shield className="w-3 h-3 mr-1" />
                        Background Check
                      </Badge>
                    )}
                  </div>
                  
                  <p className="text-slate-600 mb-2">{getOpportunityTitle(interest.volunteer_opportunity_id)}</p>
                  
                  <div className="grid md:grid-cols-3 gap-4 text-sm text-slate-500">
                    <div className="flex items-center gap-2">
                      <Mail className="w-4 h-4" />
                      <span>{interest.personal_info?.email}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Phone className="w-4 h-4" />
                      <span>{interest.personal_info?.phone}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4" />
                      <span>{format(new Date(interest.created_date), 'MMM d, yyyy')}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Dialog open={showDetails && selectedInterest?.id === interest.id} 
                          onOpenChange={(open) => {
                            setShowDetails(open);
                            if (!open) setSelectedInterest(null);
                          }}>
                    <DialogTrigger asChild>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setSelectedInterest(interest)}
                        className="gap-2"
                      >
                        <Eye className="w-4 h-4" />
                        View Details
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
                      <DialogHeader>
                        <DialogTitle>Volunteer Application Details</DialogTitle>
                      </DialogHeader>
                      {selectedInterest && <VolunteerApplicationDetails interest={selectedInterest} />}
                    </DialogContent>
                  </Dialog>

                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="sm">
                        <MoreVertical className="w-4 h-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuLabel>Actions</DropdownMenuLabel>
                      <DropdownMenuSeparator />
                      
                      {interest.status === 'submitted' && (
                        <DropdownMenuItem onClick={() => handleStatusChange(interest.id, 'under_review')}>
                          <Clock className="w-4 h-4 mr-2" />
                          Mark Under Review
                        </DropdownMenuItem>
                      )}
                      
                      {interest.status === 'under_review' && (
                        <>
                          <DropdownMenuItem onClick={() => handleApproveAndAddToTeam(interest)} disabled={isProcessing}>
                            <UserPlus className="w-4 h-4 mr-2" />
                            Approve & Add to Team
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleStatusChange(interest.id, 'declined')}>
                            <XCircle className="w-4 h-4 mr-2" />
                            Decline Application
                          </DropdownMenuItem>
                        </>
                      )}
                      
                      <DropdownMenuItem onClick={() => window.open(`mailto:${interest.personal_info?.email}`)}>
                        <Mail className="w-4 h-4 mr-2" />
                        Send Email
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredInterests.length === 0 && (
        <Card>
          <CardContent className="p-12 text-center">
            <Search className="w-12 h-12 text-slate-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-slate-900 mb-2">No Applications Found</h3>
            <p className="text-slate-500">
              {searchTerm || statusFilter !== 'all' 
                ? 'No applications match your current filters.'
                : 'No volunteer applications have been submitted yet.'
              }
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

// Detailed view component
function VolunteerApplicationDetails({ interest }) {
  return (
    <div className="space-y-6 p-4">
      {/* Personal Information */}
      <div>
        <h3 className="font-semibold text-lg mb-3">Personal Information</h3>
        <div className="grid md:grid-cols-2 gap-4 text-sm">
          <div><strong>Name:</strong> {interest.personal_info?.full_name}</div>
          <div><strong>Email:</strong> {interest.personal_info?.email}</div>
          <div><strong>Phone:</strong> {interest.personal_info?.phone}</div>
          <div><strong>Date of Birth:</strong> {interest.personal_info?.date_of_birth}</div>
          <div><strong>Address:</strong> {interest.personal_info?.address}</div>
          <div><strong>Emergency Contact:</strong> {interest.personal_info?.emergency_contact_name} ({interest.personal_info?.emergency_contact_relationship})</div>
        </div>
      </div>

      {/* Experience */}
      {interest.experience && (
        <div>
          <h3 className="font-semibold text-lg mb-3">Experience & Skills</h3>
          <div className="space-y-3">
            <div>
              <strong>Previous Volunteer Experience:</strong>
              <p className="text-slate-600 mt-1">{interest.experience.previous_volunteer_experience}</p>
            </div>
            <div>
              <strong>Relevant Skills:</strong>
              <p className="text-slate-600 mt-1">{interest.experience.relevant_skills}</p>
            </div>
            <div>
              <strong>Spiritual Gifts:</strong>
              <div className="flex flex-wrap gap-2 mt-1">
                {interest.experience.spiritual_gifts?.map(gift => (
                  <Badge key={gift} variant="secondary">{gift}</Badge>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Availability */}
      {interest.availability && (
        <div>
          <h3 className="font-semibold text-lg mb-3">Availability</h3>
          <div className="grid md:grid-cols-2 gap-4 text-sm">
            <div><strong>Preferred Schedule:</strong> {interest.availability.preferred_schedule?.join(', ')}</div>
            <div><strong>Frequency:</strong> {interest.availability.frequency}</div>
            <div><strong>Start Date:</strong> {interest.availability.start_date}</div>
          </div>
        </div>
      )}

      {/* Background Check Status */}
      {interest.background_check?.required && (
        <div>
          <h3 className="font-semibold text-lg mb-3">Background Check</h3>
          <div className="flex items-center gap-2">
            <Badge className={
              interest.background_check.status === 'cleared' ? 'bg-green-100 text-green-800' :
              interest.background_check.status === 'failed' ? 'bg-red-100 text-red-800' :
              'bg-yellow-100 text-yellow-800'
            }>
              {interest.background_check.status.replace('_', ' ')}
            </Badge>
          </div>
        </div>
      )}
    </div>
  );
}