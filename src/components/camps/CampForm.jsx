
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const eventTypes = [
  { value: 'summer_camp', label: 'Summer Camp' },
  { value: 'winter_camp', label: 'Winter Camp' },
  { value: 'mission_trip', label: 'Mission Trip' },
  { value: 'youth_retreat', label: 'Youth Retreat' },
  { value: 'other', label: 'Other' },
];

export default function CampForm({ camp, onSubmit, onCancel }) {
  const [formData, setFormData] = useState({
    name: camp?.name || '',
    type: camp?.type || 'summer_camp',
    description: camp?.description || '',
    location: camp?.location || '',
    start_date: camp?.start_date ? new Date(camp.start_date).toISOString().slice(0, 16) : '',
    end_date: camp?.end_date ? new Date(camp.end_date).toISOString().slice(0, 16) : '',
    registration_deadline: camp?.registration_deadline ? new Date(camp.registration_deadline).toISOString().slice(0, 16) : '',
    cost: camp?.cost || 0,
    target_audience: camp?.target_audience || '',
    max_participants: camp?.max_participants || '',
  });

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (typeof onSubmit !== 'function') {
      console.error("CampForm requires a valid onSubmit function prop.");
      return;
    }
    onSubmit({
      ...formData,
      cost: parseFloat(formData.cost) || 0,
      max_participants: formData.max_participants ? parseInt(formData.max_participants) : null,
      start_date: new Date(formData.start_date).toISOString(),
      end_date: new Date(formData.end_date).toISOString(),
      registration_deadline: formData.registration_deadline ? new Date(formData.registration_deadline).toISOString() : null,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="name">Event Name</Label>
        <Input id="name" value={formData.name} onChange={(e) => handleChange('name', e.target.value)} required />
      </div>

      <div className="space-y-2">
        <Label htmlFor="type">Event Type</Label>
        <Select value={formData.type} onValueChange={(value) => handleChange('type', value)}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            {eventTypes.map(type => (
              <SelectItem key={type.value} value={type.value}>{type.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <Textarea id="description" value={formData.description} onChange={(e) => handleChange('description', e.target.value)} />
      </div>
      
      <div className="grid md:grid-cols-2 gap-4">
        <div className="space-y-2">
            <Label htmlFor="location">Location</Label>
            <Input id="location" value={formData.location} onChange={(e) => handleChange('location', e.target.value)} required />
        </div>
        <div className="space-y-2">
            <Label htmlFor="target_audience">Target Audience</Label>
            <Input id="target_audience" value={formData.target_audience} onChange={(e) => handleChange('target_audience', e.target.value)} placeholder="e.g., High School Students" />
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="start_date">Start Date & Time</Label>
          <Input id="start_date" type="datetime-local" value={formData.start_date} onChange={(e) => handleChange('start_date', e.target.value)} required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="end_date">End Date & Time</Label>
          <Input id="end_date" type="datetime-local" value={formData.end_date} onChange={(e) => handleChange('end_date', e.target.value)} required />
        </div>
      </div>
      
       <div className="grid md:grid-cols-3 gap-4">
        <div className="space-y-2">
            <Label htmlFor="cost">Cost ($)</Label>
            <Input id="cost" type="number" value={formData.cost} onChange={(e) => handleChange('cost', e.target.value)} required />
        </div>
        <div className="space-y-2">
            <Label htmlFor="max_participants">Max Participants (optional)</Label>
            <Input id="max_participants" type="number" value={formData.max_participants} onChange={(e) => handleChange('max_participants', e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="registration_deadline">Registration Deadline</Label>
          <Input id="registration_deadline" type="datetime-local" value={formData.registration_deadline} onChange={(e) => handleChange('registration_deadline', e.target.value)} />
        </div>
      </div>

      <div className="flex justify-end gap-3 pt-4">
        <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
        <Button type="submit">{camp ? 'Update Event' : 'Create Event'}</Button>
      </div>
    </form>
  );
}
