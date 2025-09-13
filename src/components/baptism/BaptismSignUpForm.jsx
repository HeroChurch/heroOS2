
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { format } from 'date-fns';

export default function BaptismSignUpForm({ signUp, onSubmit, onCancel, client }) {
  const [formData, setFormData] = useState({
    candidate_name: '',
    candidate_email: '',
    candidate_phone: '',
    candidate_age: '',
    guardian_name: '',
    guardian_email: '',
    guardian_phone: '',
    campus: '',
    preferred_date: null,
    baptism_story: '',
    previous_baptism: false,
    previous_baptism_details: '',
    church_member: false,
    salvation_decision: 'recent',
    ...signUp
  });

  const handleChange = (field, value) => {
    if (field === 'preferred_date_campus') {
      if (!value) {
        setFormData(prev => ({ ...prev, preferred_date: null, campus: '' }));
        return;
      }
      const parsedValue = JSON.parse(value);
      setFormData(prev => ({ ...prev, preferred_date: parsedValue.date, campus: parsedValue.campus || '' }));
    } else {
      setFormData(prev => ({ ...prev, [field]: value }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  const campuses = client?.campuses?.map(c => typeof c === 'string' ? c : c.name).filter(Boolean) || [];
  const availableDates = client?.baptism_config?.available_baptism_dates || [];
  const isMinor = formData.candidate_age && parseInt(formData.candidate_age) < 18;
  
  // Create a value for the Select component based on current formData
  const selectedDateValue = formData.preferred_date
    ? JSON.stringify({ date: formData.preferred_date, campus: formData.campus })
    : "";

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Candidate Information */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-slate-900">Candidate Information</h3>
        
        <div className="grid md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="candidate_name">Full Name *</Label>
            <Input
              id="candidate_name"
              value={formData.candidate_name}
              onChange={(e) => handleChange('candidate_name', e.target.value)}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="candidate_age">Age *</Label>
            <Input
              id="candidate_age"
              type="number"
              value={formData.candidate_age}
              onChange={(e) => handleChange('candidate_age', e.target.value)}
              required
            />
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="candidate_email">Email *</Label>
            <Input
              id="candidate_email"
              type="email"
              value={formData.candidate_email}
              onChange={(e) => handleChange('candidate_email', e.target.value)}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="candidate_phone">Phone</Label>
            <Input
              id="candidate_phone"
              type="tel"
              value={formData.candidate_phone}
              onChange={(e) => handleChange('candidate_phone', e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* Guardian Information (if under 18) */}
      {isMinor && (
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-slate-900">Parent/Guardian Information</h3>
          
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="guardian_name">Guardian Name *</Label>
              <Input
                id="guardian_name"
                value={formData.guardian_name}
                onChange={(e) => handleChange('guardian_name', e.target.value)}
                required={isMinor}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="guardian_email">Guardian Email *</Label>
              <Input
                id="guardian_email"
                type="email"
                value={formData.guardian_email}
                onChange={(e) => handleChange('guardian_email', e.target.value)}
                required={isMinor}
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="guardian_phone">Guardian Phone</Label>
            <Input
              id="guardian_phone"
              type="tel"
              value={formData.guardian_phone}
              onChange={(e) => handleChange('guardian_phone', e.target.value)}
            />
          </div>
        </div>
      )}

      {/* Baptism Details */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-slate-900">Baptism Details</h3>
        
        <div className="grid md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="preferred_date_campus">Preferred Baptism Date</Label>
            <Select value={selectedDateValue} onValueChange={(value) => handleChange('preferred_date_campus', value)}>
              <SelectTrigger>
                <SelectValue placeholder="Select a date..." />
              </SelectTrigger>
              <SelectContent>
                {availableDates.length > 0 ? (
                  availableDates.map((item, index) => (
                    <SelectItem key={index} value={JSON.stringify(item)}>
                      {format(new Date(item.date), 'MMMM d, yyyy')} {item.campus && `- ${item.campus}`}
                    </SelectItem>
                  ))
                ) : (
                  <SelectItem value={null} disabled>No dates available</SelectItem>
                )}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
             <Label htmlFor="campus">Campus</Label>
            <Input id="campus" value={formData.campus} readOnly disabled placeholder="Selected from date" />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="salvation_decision">When did you make your decision to follow Christ?</Label>
          <Select value={formData.salvation_decision} onValueChange={(value) => handleChange('salvation_decision', value)}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="recent">Recently (within the last few months)</SelectItem>
              <SelectItem value="past_year">Within the past year</SelectItem>
              <SelectItem value="long_ago">More than a year ago</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="baptism_story">Your Baptism Story *</Label>
          <Textarea
            id="baptism_story"
            value={formData.baptism_story}
            onChange={(e) => handleChange('baptism_story', e.target.value)}
            placeholder="Please share your testimony or why you want to be baptized..."
            rows={4}
            required
          />
        </div>

        <div className="space-y-3">
          <div className="flex items-center space-x-2">
            <Checkbox
              id="previous_baptism"
              checked={formData.previous_baptism}
              onCheckedChange={(checked) => handleChange('previous_baptism', checked)}
            />
            <Label htmlFor="previous_baptism">I have been baptized before</Label>
          </div>

          {formData.previous_baptism && (
            <div className="space-y-2">
              <Label htmlFor="previous_baptism_details">Previous Baptism Details</Label>
              <Textarea
                id="previous_baptism_details"
                value={formData.previous_baptism_details}
                onChange={(e) => handleChange('previous_baptism_details', e.target.value)}
                placeholder="Please share details about your previous baptism..."
                rows={2}
              />
            </div>
          )}

          <div className="flex items-center space-x-2">
            <Checkbox
              id="church_member"
              checked={formData.church_member}
              onCheckedChange={(checked) => handleChange('church_member', checked)}
            />
            <Label htmlFor="church_member">I am a member of this church</Label>
          </div>
        </div>
      </div>

      {/* Form Actions */}
      <div className="flex justify-end gap-3 pt-4">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" className="bg-blue-600 hover:bg-blue-700">
          {signUp ? 'Update' : 'Submit'} Baptism Request
        </Button>
      </div>
    </form>
  );
}
