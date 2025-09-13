
import React, { useState } from 'react';
import { Meeting } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  Calendar, 
  Clock, 
  User, 
  Mail, 
  Phone, 
  MapPin, 
  Video, 
  FileText,
  CheckCircle,
  XCircle,
  AlertCircle
} from 'lucide-react';
import { format, parse } from 'date-fns';

const STATUS_OPTIONS = [
  { value: 'scheduled', label: 'Scheduled', color: 'bg-blue-100 text-blue-800' },
  { value: 'confirmed', label: 'Confirmed', color: 'bg-green-100 text-green-800' },
  { value: 'completed', label: 'Completed', color: 'bg-slate-100 text-slate-800' },
  { value: 'cancelled', label: 'Cancelled', color: 'bg-red-100 text-red-800' },
  { value: 'no_show', label: 'No Show', color: 'bg-orange-100 text-orange-800' }
];

export default function MeetingDetails({ meeting, pastors, onUpdate, onClose }) {
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    status: meeting.status,
    notes: meeting.notes || '',
    location: meeting.location || '',
    online_meeting_link: meeting.online_meeting_link || ''
  });
  const [isSaving, setIsSaving] = useState(false);

  const pastor = pastors.find(p => p.id === meeting.pastor_id);
  const statusOption = STATUS_OPTIONS.find(s => s.value === meeting.status);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await Meeting.update(meeting.id, formData);
      onUpdate();
      onClose();
    } catch (error) {
      console.error('Failed to update meeting:', error);
      alert('Failed to update meeting. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleStatusChange = async (newStatus) => {
    try {
      await Meeting.update(meeting.id, { status: newStatus });
      onUpdate();
    } catch (error) {
      console.error('Failed to update status:', error);
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'confirmed': return <CheckCircle className="w-4 h-4 text-green-600" />;
      case 'cancelled': return <XCircle className="w-4 h-4 text-red-600" />;
      case 'completed': return <CheckCircle className="w-4 h-4 text-slate-600" />;
      case 'no_show': return <AlertCircle className="w-4 h-4 text-orange-600" />;
      default: return <Clock className="w-4 h-4 text-blue-600" />;
    }
  };

  const formatTime = (time24) => {
    if (!time24) return '';
    try {
      const date = parse(time24, 'HH:mm', new Date());
      return format(date, 'h:mm a');
    } catch (e) {
      return time24; // fallback
    }
  };

  return (
    <div className="space-y-6">
      {/* Meeting Overview */}
      <Card>
        <CardHeader>
          <div className="flex justify-between items-start">
            <div>
              <CardTitle className="flex items-center gap-2">
                <User className="w-5 h-5" />
                {meeting.attendee_name}
              </CardTitle>
              <p className="text-slate-600 text-sm mt-1">
                Meeting with {pastor?.name || 'Unknown Pastor'}
              </p>
            </div>
            <div className="flex items-center gap-2">
              {getStatusIcon(meeting.status)}
              <Badge className={statusOption?.color}>
                {statusOption?.label}
              </Badge>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-sm">
                <Calendar className="w-4 h-4 text-muted-foreground" />
                <span>{format(new Date(meeting.meeting_date), 'EEEE, MMMM d, yyyy')}</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Clock className="w-4 h-4 text-muted-foreground" />
                <span>{formatTime(meeting.meeting_time)} ({meeting.duration || 30} minutes)</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Mail className="w-4 h-4 text-muted-foreground" />
                <span>{meeting.attendee_email}</span>
              </div>
              {meeting.attendee_phone && (
                <div className="flex items-center gap-2 text-sm">
                  <Phone className="w-4 h-4 text-muted-foreground" />
                  <span>{meeting.attendee_phone}</span>
                </div>
              )}
            </div>
            
            <div className="space-y-3">
              <div className="flex items-start gap-2 text-sm">
                {meeting.format === 'online' ? (
                  <Video className="w-4 h-4 text-slate-500 mt-0.5" />
                ) : (
                  <MapPin className="w-4 h-4 text-slate-500 mt-0.5" />
                )}
                <div>
                  <div className="font-medium capitalize">{meeting.format} Meeting</div>
                  {meeting.format === 'online' ? (
                    meeting.online_meeting_link ? (
                      <a 
                        href={meeting.online_meeting_link} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-blue-600 hover:underline text-xs"
                      >
                        Join Meeting
                      </a>
                    ) : (
                      <span className="text-slate-500 text-xs">No meeting link set</span>
                    )
                  ) : (
                    <span className="text-slate-600 text-xs">
                      {meeting.location || pastor?.meeting_settings?.office_location || 'Location TBD'}
                    </span>
                  )}
                </div>
              </div>
              
              {meeting.meeting_type && (
                <div className="text-sm">
                  <span className="font-medium">Type: </span>
                  <span className="capitalize">{meeting.meeting_type.replace('_', ' ')}</span>
                </div>
              )}
            </div>
          </div>
          {meeting.fee > 0 && (
            <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                <h4 className="font-semibold text-blue-800">Payment Information</h4>
                <div className="text-sm text-blue-700 mt-1">
                    <p><strong>Service Fee:</strong> ${meeting.fee.toFixed(2)}</p>
                    {meeting.payment_link && (
                        <p>
                            <strong>Payment Link:</strong>{' '}
                            <a href={meeting.payment_link} target="_blank" rel="noopener noreferrer" className="underline hover:text-blue-900">
                                {meeting.payment_link}
                            </a>
                        </p>
                    )}
                </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <div className="flex gap-2">
        <Button 
          variant="outline" 
          size="sm"
          onClick={() => handleStatusChange('confirmed')}
          disabled={meeting.status === 'confirmed'}
        >
          <CheckCircle className="w-4 h-4 mr-1" />
          Confirm
        </Button>
        <Button 
          variant="outline" 
          size="sm"
          onClick={() => handleStatusChange('completed')}
          disabled={meeting.status === 'completed'}
        >
          <CheckCircle className="w-4 h-4 mr-1" />
          Mark Complete
        </Button>
        <Button 
          variant="outline" 
          size="sm"
          onClick={() => handleStatusChange('cancelled')}
          disabled={meeting.status === 'cancelled'}
        >
          <XCircle className="w-4 h-4 mr-1" />
          Cancel
        </Button>
      </div>

      {/* Edit Details */}
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle className="flex items-center gap-2">
              <FileText className="w-5 h-5" />
              Meeting Details
            </CardTitle>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsEditing(!isEditing)}
            >
              {isEditing ? 'Cancel' : 'Edit'}
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {isEditing ? (
            <>
              <div>
                <Label>Status</Label>
                <Select 
                  value={formData.status} 
                  onValueChange={(value) => setFormData(prev => ({ ...prev, status: value }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {STATUS_OPTIONS.map(option => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {meeting.format === 'in_person' ? (
                <div>
                  <Label>Location</Label>
                  <Input
                    value={formData.location}
                    onChange={(e) => setFormData(prev => ({ ...prev, location: e.target.value }))}
                    placeholder="Meeting location"
                  />
                </div>
              ) : (
                <div>
                  <Label>Online Meeting Link</Label>
                  <Input
                    type="url"
                    value={formData.online_meeting_link}
                    onChange={(e) => setFormData(prev => ({ ...prev, online_meeting_link: e.target.value }))}
                    placeholder="Zoom, Google Meet, etc."
                  />
                </div>
              )}

              <div>
                <Label>Notes</Label>
                <Textarea
                  value={formData.notes}
                  onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
                  placeholder="Meeting notes, agenda, follow-up items..."
                  rows={4}
                />
              </div>

              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setIsEditing(false)}>
                  Cancel
                </Button>
                <Button onClick={handleSave} disabled={isSaving}>
                  {isSaving ? 'Saving...' : 'Save Changes'}
                </Button>
              </div>
            </>
          ) : (
            <div className="space-y-3">
              {meeting.notes ? (
                <div>
                  <Label>Notes</Label>
                  <p className="text-sm text-slate-700 mt-1 whitespace-pre-wrap">
                    {meeting.notes}
                  </p>
                </div>
              ) : (
                <p className="text-slate-500 text-sm italic">No notes added yet</p>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
