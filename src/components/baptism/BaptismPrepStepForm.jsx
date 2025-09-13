import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';

const STEP_TYPES = [
  { value: 'email', label: 'Email' },
  { value: 'meeting', label: 'Meeting' },
  { value: 'video', label: 'Video' },
  { value: 'reading', label: 'Reading Material' },
  { value: 'form', label: 'Form' }
];

export default function BaptismPrepStepForm({ step, onSubmit, onCancel, client }) {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    order: 1,
    step_type: 'email',
    delay_days: 0,
    email_subject: '',
    email_template: '',
    video_url: '',
    reading_material: '',
    is_required: true,
    is_active: true,
    ...step
  });

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="name">Step Name *</Label>
          <Input
            id="name"
            value={formData.name}
            onChange={(e) => handleChange('name', e.target.value)}
            placeholder="e.g., Welcome Email, Preparation Meeting"
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="order">Order *</Label>
          <Input
            id="order"
            type="number"
            value={formData.order}
            onChange={(e) => handleChange('order', parseInt(e.target.value))}
            min="1"
            required
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          value={formData.description}
          onChange={(e) => handleChange('description', e.target.value)}
          placeholder="What happens in this step?"
          rows={2}
        />
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="step_type">Step Type *</Label>
          <Select value={formData.step_type} onValueChange={(value) => handleChange('step_type', value)}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {STEP_TYPES.map(type => (
                <SelectItem key={type.value} value={type.value}>{type.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="delay_days">Delay (Days) *</Label>
          <Input
            id="delay_days"
            type="number"
            value={formData.delay_days}
            onChange={(e) => handleChange('delay_days', parseInt(e.target.value))}
            min="0"
            placeholder="0 = immediate"
          />
        </div>
      </div>

      {/* Step Type Specific Fields */}
      {formData.step_type === 'email' && (
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email_subject">Email Subject *</Label>
            <Input
              id="email_subject"
              value={formData.email_subject}
              onChange={(e) => handleChange('email_subject', e.target.value)}
              placeholder="Welcome to Baptism Preparation"
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email_template">Email Template *</Label>
            <Textarea
              id="email_template"
              value={formData.email_template}
              onChange={(e) => handleChange('email_template', e.target.value)}
              placeholder="Hi {{candidate_name}}, welcome to baptism preparation..."
              rows={6}
              required
            />
            <p className="text-xs text-slate-500">
              Available variables: {'{{candidate_name}}'}, {'{{church_name}}'}, {'{{candidate_email}}'}, {'{{campus}}'}
            </p>
          </div>
        </div>
      )}

      {formData.step_type === 'video' && (
        <div className="space-y-2">
          <Label htmlFor="video_url">Video URL</Label>
          <Input
            id="video_url"
            type="url"
            value={formData.video_url}
            onChange={(e) => handleChange('video_url', e.target.value)}
            placeholder="https://youtube.com/watch?v=..."
          />
        </div>
      )}

      {formData.step_type === 'reading' && (
        <div className="space-y-2">
          <Label htmlFor="reading_material">Reading Material</Label>
          <Textarea
            id="reading_material"
            value={formData.reading_material}
            onChange={(e) => handleChange('reading_material', e.target.value)}
            placeholder="Reading assignments, links, or content..."
            rows={4}
          />
        </div>
      )}

      {/* Settings */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <Label htmlFor="is_required">Required Step</Label>
            <p className="text-sm text-slate-500">Must be completed before baptism</p>
          </div>
          <Switch
            id="is_required"
            checked={formData.is_required}
            onCheckedChange={(checked) => handleChange('is_required', checked)}
          />
        </div>

        <div className="flex items-center justify-between">
          <div>
            <Label htmlFor="is_active">Active</Label>
            <p className="text-sm text-slate-500">Include in preparation sequence</p>
          </div>
          <Switch
            id="is_active"
            checked={formData.is_active}
            onCheckedChange={(checked) => handleChange('is_active', checked)}
          />
        </div>
      </div>

      {/* Form Actions */}
      <div className="flex justify-end gap-3 pt-4">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" className="bg-blue-600 hover:bg-blue-700">
          {step ? 'Update' : 'Create'} Step
        </Button>
      </div>
    </form>
  );
}