import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Loader2 } from 'lucide-react';
import { addMinutes, format } from 'date-fns';

export default function ManualMeetingForm({ pastors, onSubmit, onCancel }) {
  const [meeting, setMeeting] = useState({
    pastor_id: '',
    attendee_name: '',
    attendee_email: '',
    attendee_phone: '',
    meeting_type: 'general',
    meeting_date: '',
    meeting_time: '',
    duration: 30,
    format: 'in_person',
    location: '',
    online_meeting_link: '',
    notes: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedPastor, setSelectedPastor] = useState(null);

  useEffect(() => {
    if (meeting.pastor_id) {
      const pastor = pastors.find(p => p.id === meeting.pastor_id);
      setSelectedPastor(pastor);
      setMeeting(prev => ({
        ...prev,
        duration: pastor?.meeting_settings?.meeting_duration || 30,
        location: pastor?.meeting_settings?.office_location || ''
      }));
    } else {
      setSelectedPastor(null);
    }
  }, [meeting.pastor_id, pastors]);

  const handleChange = (field, value) => {
    setMeeting(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    await onSubmit(meeting);
    setIsSubmitting(false);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <Label htmlFor="pastor">Leader</Label>
          <Select onValueChange={(value) => handleChange('pastor_id', value)} value={meeting.pastor_id}>
            <SelectTrigger id="pastor">
              <SelectValue placeholder="Select a leader" />
            </SelectTrigger>
            <SelectContent>
              {pastors.filter(p => p.is_active).map(p => (
                <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label htmlFor="meeting_type">Meeting Type</Label>
          <Select onValueChange={(value) => handleChange('meeting_type', value)} value={meeting.meeting_type}>
            <SelectTrigger id="meeting_type">
              <SelectValue placeholder="Select type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="general">General</SelectItem>
              <SelectItem value="counseling">Counseling</SelectItem>
              <SelectItem value="baptism_prep">Baptism Prep</SelectItem>
              <SelectItem value="membership">Membership</SelectItem>
              <SelectItem value="prayer">Prayer</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="border-t pt-4">
        <h3 className="font-semibold mb-2">Attendee Information</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Label htmlFor="attendee_name">Full Name</Label>
            <Input id="attendee_name" value={meeting.attendee_name} onChange={(e) => handleChange('attendee_name', e.target.value)} required />
          </div>
          <div>
            <Label htmlFor="attendee_email">Email</Label>
            <Input id="attendee_email" type="email" value={meeting.attendee_email} onChange={(e) => handleChange('attendee_email', e.target.value)} required />
          </div>
          <div>
            <Label htmlFor="attendee_phone">Phone</Label>
            <Input id="attendee_phone" value={meeting.attendee_phone} onChange={(e) => handleChange('attendee_phone', e.target.value)} />
          </div>
        </div>
      </div>
      
      <div className="border-t pt-4">
        <h3 className="font-semibold mb-2">Scheduling</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
                <Label htmlFor="meeting_date">Date</Label>
                <Input id="meeting_date" type="date" value={meeting.meeting_date} onChange={(e) => handleChange('meeting_date', e.target.value)} required />
            </div>
            <div>
                <Label htmlFor="meeting_time">Time</Label>
                <Input id="meeting_time" type="time" value={meeting.meeting_time} onChange={(e) => handleChange('meeting_time', e.target.value)} required />
            </div>
             <div>
                <Label htmlFor="duration">Duration (minutes)</Label>
                <Input id="duration" type="number" value={meeting.duration} onChange={(e) => handleChange('duration', parseInt(e.target.value))} required />
            </div>
        </div>
      </div>

      <div className="border-t pt-4">
        <h3 className="font-semibold mb-2">Location</h3>
        <RadioGroup value={meeting.format} onValueChange={(value) => handleChange('format', value)} className="flex gap-4">
          {selectedPastor?.meeting_settings?.allow_in_person && (
            <Label className="flex items-center gap-2 cursor-pointer">
              <RadioGroupItem value="in_person" /> In Person
            </Label>
          )}
           {selectedPastor?.meeting_settings?.allow_online && (
            <Label className="flex items-center gap-2 cursor-pointer">
              <RadioGroupItem value="online" /> Online
            </Label>
          )}
        </RadioGroup>
        
        {meeting.format === 'in_person' ? (
          <div className="mt-2">
            <Label htmlFor="location">In-Person Location</Label>
            <Input id="location" value={meeting.location} onChange={(e) => handleChange('location', e.target.value)} placeholder="e.g., Church Office, Room 101" />
          </div>
        ) : (
          <div className="mt-2">
            <Label htmlFor="online_meeting_link">Online Meeting Link</Label>
            <Input id="online_meeting_link" value={meeting.online_meeting_link} onChange={(e) => handleChange('online_meeting_link', e.target.value)} placeholder="e.g., https://zoom.us/j/..." />
          </div>
        )}
      </div>

      <div className="border-t pt-4">
        <Label htmlFor="notes">Notes</Label>
        <Textarea id="notes" value={meeting.notes} onChange={(e) => handleChange('notes', e.target.value)} placeholder="Any additional details or topics for the meeting..." />
      </div>

      <div className="flex justify-end gap-2 pt-4">
        <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
          Book Meeting
        </Button>
      </div>
    </form>
  );
}