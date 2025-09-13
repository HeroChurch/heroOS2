
import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { UploadFile } from '@/api/integrations';
import { Upload, X } from 'lucide-react';

const DAYS_OF_WEEK = [
  'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'
];

const CATEGORIES = [
  'Bible Study', 'Life Stage', 'Support', 'Hobby', 'Service', 'Recovery', 'Prayer'
];

const LOCATION_TYPES = [
  { value: 'in_person', label: 'In Person' },
  { value: 'online', label: 'Online' },
  { value: 'hybrid', label: 'Hybrid' }
];

export default function SmallGroupForm({ group, onSubmit, onCancel, client, isSaving = false }) {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    leader_name: '',
    leader_email: '',
    leader_phone: '',
    meeting_day: 'sunday',
    meeting_time: '',
    meeting_frequency: 'weekly',
    location_type: 'in_person',
    address: '',
    online_link: '',
    campus: '',
    category: '',
    target_audience: '',
    age_range: '',
    max_members: '',
    is_open: true,
    is_childcare_provided: false,
    food_option: 'byo', // New field
    start_date: '',
    end_date: '',
    image_url: '',
    tags: []
  });
  const [isUploading, setIsUploading] = useState(false);

  useEffect(() => {
    if (group) {
      setFormData({
        ...group,
        tags: group.tags || [],
        // Ensure campus is explicitly null or empty string if it was 'null' string from backend
        campus: group.campus === 'null' ? '' : group.campus || '',
        // Apply new field defaults/transformations
        max_members: group.max_members ?? '', // Use ?? to handle null/undefined from group, default to empty string for input
        is_open: group.is_open ?? true,
        is_childcare_provided: group.is_childcare_provided ?? false,
        food_option: group.food_option || 'byo',
        start_date: group.start_date ? group.start_date.split('T')[0] : '',
        end_date: group.end_date ? group.end_date.split('T')[0] : '',
      });
    }
  }, [group]);

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleImageUpload = async (event) => {
    const file = event.target.files[0];
    if (file) {
      setIsUploading(true);
      try {
        const { file_url } = await UploadFile({ file });
        handleChange('image_url', file_url);
      } catch (error) {
        console.error('Upload failed:', error);
      } finally {
        setIsUploading(false);
      }
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const submitData = {
      ...formData,
      max_members: formData.max_members ? parseInt(formData.max_members) : null
    };
    onSubmit(submitData);
  };

  const campuses = client?.campuses?.map(c => typeof c === 'string' ? c : c.name).filter(Boolean) || [];

  return (
    <form onSubmit={handleSubmit} className="max-h-[75vh] overflow-y-auto pr-6 space-y-6 pt-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <Label htmlFor="name">Group Name *</Label>
          <Input
            id="name"
            value={formData.name}
            onChange={(e) => handleChange('name', e.target.value)}
            placeholder="e.g., Young Adults Bible Study"
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="category">Category</Label>
          <Select value={formData.category} onValueChange={(value) => handleChange('category', value)}>
            <SelectTrigger>
              <SelectValue placeholder="Select category..." />
            </SelectTrigger>
            <SelectContent>
              {CATEGORIES.map(cat => (
                <SelectItem key={cat} value={cat}>{cat}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          value={formData.description}
          onChange={(e) => handleChange('description', e.target.value)}
          placeholder="What is this group about? What will people experience?"
          rows={3}
        />
      </div>

      {/* Leader Information */}
      <div className="border-t pt-4">
        <h3 className="font-semibold text-slate-900 mb-4">Leader Information</h3>
        <div className="grid md:grid-cols-3 gap-4">
          <div className="space-y-2">
            <Label htmlFor="leader_name">Leader Name *</Label>
            <Input
              id="leader_name"
              value={formData.leader_name}
              onChange={(e) => handleChange('leader_name', e.target.value)}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="leader_email">Leader Email *</Label>
            <Input
              id="leader_email"
              type="email"
              value={formData.leader_email}
              onChange={(e) => handleChange('leader_email', e.target.value)}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="leader_phone">Leader Phone</Label>
            <Input
              id="leader_phone"
              type="tel"
              value={formData.leader_phone}
              onChange={(e) => handleChange('leader_phone', e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* Meeting Details */}
      <div className="border-t pt-4">
        <h3 className="font-semibold text-slate-900 mb-4">Meeting Details</h3>
        <div className="grid md:grid-cols-3 gap-4">
          <div className="space-y-2">
            <Label htmlFor="meeting_day">Meeting Day *</Label>
            <Select value={formData.meeting_day} onValueChange={(value) => handleChange('meeting_day', value)}>
              <SelectTrigger id="meeting_day">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {DAYS_OF_WEEK.map(day => (
                  <SelectItem key={day} value={day}>
                    {day.charAt(0).toUpperCase() + day.slice(1)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="meeting_time">Meeting Time *</Label>
            <Input
              id="meeting_time"
              type="time" // Changed to type="time"
              value={formData.meeting_time}
              onChange={(e) => handleChange('meeting_time', e.target.value)} // Ensure consistency
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="meeting_frequency">Frequency</Label>
            <Select value={formData.meeting_frequency} onValueChange={(value) => handleChange('meeting_frequency', value)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="weekly">Weekly</SelectItem>
                <SelectItem value="biweekly">Biweekly</SelectItem>
                <SelectItem value="monthly">Monthly</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      {/* Food Situation (New) */}
      <div className="space-y-2">
        <Label htmlFor="food_option">Food Situation</Label>
        <Select value={formData.food_option} onValueChange={(value) => handleChange('food_option', value)}>
          <SelectTrigger id="food_option">
            <SelectValue placeholder="Select food option" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="byo">Bring Your Own</SelectItem>
            <SelectItem value="potluck">Potluck</SelectItem>
            <SelectItem value="provided">Provided</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Childcare Provided (Repositioned) */}
      <div className="flex items-center space-x-2 pt-6">
        <Switch
          id="is_childcare_provided"
          checked={formData.is_childcare_provided}
          onCheckedChange={(checked) => handleChange('is_childcare_provided', checked)}
        />
        <Label htmlFor="is_childcare_provided">Is childcare provided?</Label>
      </div>

      {/* Location */}
      <div className="border-t pt-4">
        <h3 className="font-semibold text-slate-900 mb-4">Location</h3>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="location_type">Location Type</Label>
            <Select value={formData.location_type} onValueChange={(value) => handleChange('location_type', value)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {LOCATION_TYPES.map(type => (
                  <SelectItem key={type.value} value={type.value}>{type.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {(formData.location_type === 'in_person' || formData.location_type === 'hybrid') && (
            <div className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="campus">Campus (Optional)</Label>
                  <Select value={formData.campus} onValueChange={(value) => handleChange('campus', value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select campus or leave blank for home..." />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value={null}>None (Home/Other Location)</SelectItem>
                      {campuses.map(campus => (
                        <SelectItem key={campus} value={campus}>{campus}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="address">
                  {formData.campus ? 'Room/Building' : 'Full Address *'}
                </Label>
                <Textarea
                  id="address"
                  value={formData.address}
                  onChange={(e) => handleChange('address', e.target.value)}
                  placeholder={formData.campus 
                    ? "Room 201, Main Building" 
                    : "123 Main Street, City, State 12345\n(This address will only be shared with approved members)"
                  }
                  rows={formData.campus ? 1 : 2}
                  required={formData.location_type === 'in_person' && !formData.campus}
                />
                {!formData.campus && (
                  <p className="text-xs text-slate-500">
                    💡 Home addresses are only shared with people after they're approved to join the group
                  </p>
                )}
              </div>
            </div>
          )}

          {(formData.location_type === 'online' || formData.location_type === 'hybrid') && (
            <div className="space-y-2">
              <Label htmlFor="online_link">
                Online Meeting Link *
              </Label>
              <Input
                id="online_link"
                type="url"
                value={formData.online_link}
                onChange={(e) => handleChange('online_link', e.target.value)}
                placeholder="https://zoom.us/j/1234567890 or https://meet.google.com/abc-defg-hij"
                required={formData.location_type === 'online'}
              />
              <p className="text-xs text-slate-500">
                💡 Meeting links are only shared with people after they're approved to join the group
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Group Details */}
      <div className="border-t pt-4">
        <h3 className="font-semibold text-slate-900 mb-4">Group Details</h3>
        <div className="grid md:grid-cols-3 gap-4">
          <div className="space-y-2">
            <Label htmlFor="target_audience">Target Audience</Label>
            <Input
              id="target_audience"
              value={formData.target_audience}
              onChange={(e) => handleChange('target_audience', e.target.value)}
              placeholder="e.g., Young Adults, Families"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="age_range">Age Range</Label>
            <Input
              id="age_range"
              value={formData.age_range}
              onChange={(e) => handleChange('age_range', e.target.value)}
              placeholder="e.g., 25-35, All Ages"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="max_members">Max Members</Label>
            <Input
              id="max_members"
              type="number"
              value={formData.max_members}
              onChange={(e) => handleChange('max_members', e.target.value)}
              placeholder="Leave blank for unlimited"
            />
          </div>
        </div>
      </div>

      {/* Dates */}
      <div className="grid md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="start_date">Start Date</Label>
          <Input
            id="start_date"
            type="date"
            value={formData.start_date}
            onChange={(e) => handleChange('start_date', e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="end_date">End Date (Optional)</Label>
          <Input
            id="end_date"
            type="date"
            value={formData.end_date}
            onChange={(e) => handleChange('end_date', e.target.value)}
          />
        </div>
      </div>

      {/* Image Upload */}
      <div className="space-y-2">
        <Label htmlFor="image_url">Group Image</Label>
        <div className="flex items-center gap-2">
          <input
            id="group-image-upload"
            type="file"
            accept="image/*"
            onChange={handleImageUpload}
            className="hidden"
          />
          <Button
            type="button"
            variant="outline"
            onClick={() => document.getElementById('group-image-upload').click()}
            disabled={isUploading}
            className="gap-2"
          >
            <Upload className="w-4 h-4" />
            {isUploading ? 'Uploading...' : 'Upload Image'}
          </Button>
          {formData.image_url && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => handleChange('image_url', '')}
              className="text-red-600 hover:text-red-700"
            >
              <X className="w-4 h-4 mr-1" /> Remove
            </Button>
          )}
        </div>
        {formData.image_url && (
          <div className="mt-2">
            <img src={formData.image_url} alt="Group preview" className="h-24 object-cover bg-slate-50 rounded border" />
          </div>
        )}
      </div>

      {/* Options */}
      <div className="border-t pt-4">
        <h3 className="font-semibold text-slate-900 mb-4">Options</h3>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <Label className="text-base font-medium">Open for New Members</Label>
              <p className="text-sm text-slate-500">Allow people to sign up for this group</p>
            </div>
            <Switch
              checked={formData.is_open}
              onCheckedChange={(checked) => handleChange('is_open', checked)}
            />
          </div>
        </div>
      </div>

      <div className="flex justify-end gap-3 pt-4 sticky bottom-0 bg-background/95 py-4 -mx-6 px-6">
        <Button type="button" variant="outline" onClick={onCancel} disabled={isSaving}>
          Cancel
        </Button>
        <Button type="submit" disabled={isSaving}>
          {isSaving ? 'Saving...' : (group ? 'Update Group' : 'Create Group')}
        </Button>
      </div>
    </form>
  );
}
