
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Upload, X, ChevronsUpDown, Check } from 'lucide-react';
import { UploadFile } from '@/api/integrations';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { cn } from "@/lib/utils";

const SPECIALTY_OPTIONS = [
  'Baptism Prep',
  'Marriage Counseling',
  'Youth Ministry',
  'Senior Ministry',
  'Grief Counseling',
  'Spiritual Direction',
  'Prayer Ministry',
  'Membership',
  'Discipleship',
  'Mission Work'
];

const DAYS_OF_WEEK = [
  { key: 'monday', label: 'Monday' },
  { key: 'tuesday', label: 'Tuesday' },
  { key: 'wednesday', label: 'Wednesday' },
  { key: 'thursday', label: 'Thursday' },
  { key: 'friday', label: 'Friday' },
  { key: 'saturday', label: 'Saturday' },
  { key: 'sunday', label: 'Sunday' }
];

const COMMON_POSITIONS = [
    { value: 'Senior Pastor', label: 'Senior Pastor' },
    { value: 'Associate Pastor', label: 'Associate Pastor' },
    { value: 'Youth Pastor', label: 'Youth Pastor' },
    { value: 'Worship Pastor', label: 'Worship Pastor' },
    { value: 'Executive Pastor', label: 'Executive Pastor' },
    { value: 'Campus Pastor', label: 'Campus Pastor' },
    { value: 'Elder', label: 'Elder' },
    { value: 'Deacon', label: 'Deacon' },
    { value: 'Minister', label: 'Minister' },
    { value: 'Reverend', label: 'Reverend' },
    { value: 'Ministry Director', label: 'Ministry Director' },
];

export default function PastorForm({ pastor, onSubmit, onCancel, client }) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    position: '',
    bio: '',
    photo_url: '',
    is_active: true,
    can_baptize: true,
    specialties: [],
    meeting_settings: {
      meeting_duration: 30,
      available_days: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'],
      available_times: {
        monday: { start: '09:00', end: '17:00' },
        tuesday: { start: '09:00', end: '17:00' },
        wednesday: { start: '09:00', end: '17:00' },
        thursday: { start: '09:00', end: '17:00' },
        friday: { start: '09:00', end: '17:00' },
        saturday: { start: '10:00', end: '14:00' },
        sunday: { start: '13:00', end: '16:00' }
      },
      allow_in_person: true,
      allow_online: true,
      office_location: '',
      buffer_time: 15
    },
    ...pastor
  });
  const [isUploading, setIsUploading] = useState(false);
  const [newSpecialty, setNewSpecialty] = useState('');
  const [positionPopoverOpen, setPositionPopoverOpen] = useState(false);

  const handleChange = (field, value) => {
    if (field.includes('.')) {
      const [parent, child] = field.split('.');
      setFormData(prev => ({
        ...prev,
        [parent]: {
          ...prev[parent],
          [child]: value
        }
      }));
    } else {
      setFormData(prev => ({ ...prev, [field]: value }));
    }
  };

  const handleTimeChange = (day, timeType, value) => {
    setFormData(prev => ({
      ...prev,
      meeting_settings: {
        ...prev.meeting_settings,
        available_times: {
          ...prev.meeting_settings.available_times,
          [day]: {
            ...prev.meeting_settings.available_times[day],
            [timeType]: value
          }
        }
      }
    }));
  };

  const handleDayToggle = (day, checked) => {
    const updatedDays = checked
      ? [...formData.meeting_settings.available_days, day]
      : formData.meeting_settings.available_days.filter(d => d !== day);
    
    handleChange('meeting_settings.available_days', updatedDays);
  };

  const handlePhotoUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setIsUploading(true);
    try {
      const { file_url } = await UploadFile({ file });
      handleChange('photo_url', file_url);
    } catch (error) {
      console.error('Failed to upload photo:', error);
      alert('Failed to upload photo. Please try again.');
    } finally {
      setIsUploading(false);
    }
  };

  const addSpecialty = (specialty) => {
    if (specialty && !formData.specialties.includes(specialty)) {
      handleChange('specialties', [...formData.specialties, specialty]);
    }
    setNewSpecialty('');
  };

  const removeSpecialty = (specialty) => {
    handleChange('specialties', formData.specialties.filter(s => s !== specialty));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-h-[70vh] overflow-y-auto">
      {/* Basic Information */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-slate-900">Basic Information</h3>
        
        <div className="grid md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="name">Full Name *</Label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) => handleChange('name', e.target.value)}
              placeholder="Pastor John Smith"
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="position">Position/Title *</Label>
            <Popover open={positionPopoverOpen} onOpenChange={setPositionPopoverOpen}>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  role="combobox"
                  aria-expanded={positionPopoverOpen}
                  className="w-full justify-between font-normal"
                >
                  {formData.position
                    ? COMMON_POSITIONS.find((p) => p.value.toLowerCase() === formData.position.toLowerCase())?.label || formData.position
                    : "Select or type position..."}
                  <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-[--radix-popover-trigger-width] p-0">
                <Command>
                    <CommandInput 
                        placeholder="Search or type custom position..."
                        onValueChange={(value) => handleChange('position', value)}
                        value={formData.position}
                    />
                    <CommandList>
                        <CommandEmpty>No position found. Type to create a new one.</CommandEmpty>
                        <CommandGroup>
                            {COMMON_POSITIONS.map((p) => (
                            <CommandItem
                                key={p.value}
                                value={p.value}
                                onSelect={(currentValue) => {
                                    handleChange('position', currentValue === formData.position ? '' : currentValue)
                                    setPositionPopoverOpen(false)
                                }}
                            >
                                <Check
                                className={cn(
                                    "mr-2 h-4 w-4",
                                    formData.position && formData.position.toLowerCase() === p.value.toLowerCase() ? "opacity-100" : "opacity-0"
                                )}
                                />
                                {p.label}
                            </CommandItem>
                            ))}
                        </CommandGroup>
                    </CommandList>
                </Command>
              </PopoverContent>
            </Popover>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="email">Email Address *</Label>
            <Input
              id="email"
              type="email"
              value={formData.email}
              onChange={(e) => handleChange('email', e.target.value)}
              placeholder="pastor@church.com"
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="phone">Phone Number</Label>
            <Input
              id="phone"
              type="tel"
              value={formData.phone}
              onChange={(e) => handleChange('phone', e.target.value)}
              placeholder="(555) 123-4567"
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="bio">Biography</Label>
          <Textarea
            id="bio"
            value={formData.bio}
            onChange={(e) => handleChange('bio', e.target.value)}
            placeholder="Brief description of the pastor's background and ministry..."
            rows={3}
          />
        </div>

        <div className="space-y-2">
          <Label>Photo</Label>
          <div className="flex items-center gap-4">
            <input
              type="file"
              accept="image/*"
              onChange={handlePhotoUpload}
              className="hidden"
              id="photo-upload"
            />
            <Button
              type="button"
              variant="outline"
              onClick={() => document.getElementById('photo-upload').click()}
              disabled={isUploading}
              className="gap-2"
            >
              <Upload className="w-4 h-4" />
              {isUploading ? 'Uploading...' : 'Upload Photo'}
            </Button>
            {formData.photo_url && (
              <div className="flex items-center gap-2">
                <img src={formData.photo_url} alt="Preview" className="w-12 h-12 rounded-full object-cover" />
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => handleChange('photo_url', '')}
                  className="text-red-600"
                >
                  Remove
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Specialties */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-slate-900">Areas of Ministry</h3>
        
        <div className="space-y-3">
          <div className="flex gap-2 flex-wrap">
            {SPECIALTY_OPTIONS.map(specialty => (
              <Button
                key={specialty}
                type="button"
                variant="outline"
                size="sm"
                onClick={() => addSpecialty(specialty)}
                disabled={formData.specialties.includes(specialty)}
                className={formData.specialties.includes(specialty) ? 'opacity-50' : ''}
              >
                {specialty}
              </Button>
            ))}
          </div>
          
          <div className="flex gap-2">
            <Input
              placeholder="Add custom specialty..."
              value={newSpecialty}
              onChange={(e) => setNewSpecialty(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addSpecialty(newSpecialty))}
            />
            <Button
              type="button"
              onClick={() => addSpecialty(newSpecialty)}
              disabled={!newSpecialty.trim()}
            >
              Add
            </Button>
          </div>

          {formData.specialties.length > 0 && (
            <div className="flex gap-2 flex-wrap">
              {formData.specialties.map(specialty => (
                <Badge key={specialty} variant="secondary" className="flex items-center gap-1">
                  {specialty}
                  <button
                    type="button"
                    onClick={() => removeSpecialty(specialty)}
                    className="ml-1 hover:text-red-600"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </Badge>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Meeting Settings */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-slate-900">Meeting Settings</h3>
        
        <div className="grid md:grid-cols-3 gap-4">
          <div className="space-y-2">
            <Label htmlFor="meeting_duration">Default Meeting Duration (minutes)</Label>
            <Input
              id="meeting_duration"
              type="number"
              value={formData.meeting_settings.meeting_duration}
              onChange={(e) => handleChange('meeting_settings.meeting_duration', parseInt(e.target.value))}
              min="15"
              step="15"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="buffer_time">Buffer Time Between Meetings (minutes)</Label>
            <Input
              id="buffer_time"
              type="number"
              value={formData.meeting_settings.buffer_time}
              onChange={(e) => handleChange('meeting_settings.buffer_time', parseInt(e.target.value))}
              min="0"
              step="5"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="office_location">Office Location</Label>
            <Input
              id="office_location"
              value={formData.meeting_settings.office_location}
              onChange={(e) => handleChange('meeting_settings.office_location', e.target.value)}
              placeholder="Room 101, Main Building"
            />
          </div>
        </div>

        <div className="flex gap-6">
          <div className="flex items-center space-x-2">
            <Switch
              checked={formData.meeting_settings.allow_in_person}
              onCheckedChange={(checked) => handleChange('meeting_settings.allow_in_person', checked)}
            />
            <Label>Allow In-Person Meetings</Label>
          </div>
          <div className="flex items-center space-x-2">
            <Switch
              checked={formData.meeting_settings.allow_online}
              onCheckedChange={(checked) => handleChange('meeting_settings.allow_online', checked)}
            />
            <Label>Allow Online Meetings</Label>
          </div>
        </div>
      </div>

      {/* Weekly Availability */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-slate-900">Weekly Availability</h3>
        
        <div className="space-y-3">
          {DAYS_OF_WEEK.map(({ key, label }) => (
            <div key={key} className="flex items-center gap-4 p-3 border rounded-lg">
              <div className="flex items-center space-x-2">
                <Switch
                  checked={formData.meeting_settings.available_days.includes(key)}
                  onCheckedChange={(checked) => handleDayToggle(key, checked)}
                />
                <Label className="w-20">{label}</Label>
              </div>
              {formData.meeting_settings.available_days.includes(key) && (
                <div className="flex items-center gap-2">
                  <Input
                    type="time"
                    value={formData.meeting_settings.available_times[key]?.start || '09:00'}
                    onChange={(e) => handleTimeChange(key, 'start', e.target.value)}
                    className="w-32"
                  />
                  <span className="text-slate-500">to</span>
                  <Input
                    type="time"
                    value={formData.meeting_settings.available_times[key]?.end || '17:00'}
                    onChange={(e) => handleTimeChange(key, 'end', e.target.value)}
                    className="w-32"
                  />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Status Settings */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-slate-900">Status</h3>
        
        <div className="flex gap-6">
          <div className="flex items-center space-x-2">
            <Switch
              checked={formData.is_active}
              onCheckedChange={(checked) => handleChange('is_active', checked)}
            />
            <Label>Currently Active</Label>
          </div>
          <div className="flex items-center space-x-2">
            <Switch
              checked={formData.can_baptize}
              onCheckedChange={(checked) => handleChange('can_baptize', checked)}
            />
            <Label>Can Perform Baptisms</Label>
          </div>
        </div>
      </div>

      {/* Form Actions */}
      <div className="flex justify-end gap-3 pt-4 border-t">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" className="bg-blue-600 hover:bg-blue-700">
          {pastor ? 'Update Pastor' : 'Add Pastor'}
        </Button>
      </div>
    </form>
  );
}
