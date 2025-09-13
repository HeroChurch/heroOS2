import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Plus, Trash2, AlertTriangle } from 'lucide-react';

export default function VolunteerOpportunityForm({ opportunity, onSubmit, onCancel }) {
  const [formData, setFormData] = useState({
    title: '',
    department: 'other',
    description: '',
    requirements: '',
    time_commitment: '',
    schedule: '',
    location: '',
    requires_background_check: false,
    requires_training: false,
    training_description: '',
    leader_name: '',
    leader_email: '',
    leader_phone: '',
    is_active: true,
    spots_available: '',
    age_requirements: { min_age: '', max_age: '' },
    custom_questions: []
  });

  useEffect(() => {
    if (opportunity) {
      setFormData({
        title: opportunity.title || '',
        department: opportunity.department || 'other',
        description: opportunity.description || '',
        requirements: opportunity.requirements || '',
        time_commitment: opportunity.time_commitment || '',
        schedule: opportunity.schedule || '',
        location: opportunity.location || '',
        requires_background_check: opportunity.requires_background_check || false,
        requires_training: opportunity.requires_training || false,
        training_description: opportunity.training_description || '',
        leader_name: opportunity.leader_name || '',
        leader_email: opportunity.leader_email || '',
        leader_phone: opportunity.leader_phone || '',
        is_active: opportunity.is_active ?? true,
        spots_available: opportunity.spots_available || '',
        age_requirements: opportunity.age_requirements || { min_age: '', max_age: '' },
        custom_questions: opportunity.custom_questions || []
      });
    }
  }, [opportunity]);

  // Auto-enable background check for kids/youth roles
  useEffect(() => {
    if (formData.department === 'kids' || formData.department === 'youth') {
      setFormData(prev => ({ ...prev, requires_background_check: true }));
    }
  }, [formData.department]);

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleAgeRequirementChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      age_requirements: { ...prev.age_requirements, [field]: value }
    }));
  };

  const addCustomQuestion = () => {
    setFormData(prev => ({
      ...prev,
      custom_questions: [...prev.custom_questions, {
        question: '',
        type: 'text',
        options: [],
        required: false
      }]
    }));
  };

  const updateCustomQuestion = (index, field, value) => {
    setFormData(prev => ({
      ...prev,
      custom_questions: prev.custom_questions.map((q, i) => 
        i === index ? { ...q, [field]: value } : q
      )
    }));
  };

  const removeCustomQuestion = (index) => {
    setFormData(prev => ({
      ...prev,
      custom_questions: prev.custom_questions.filter((_, i) => i !== index)
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const submitData = {
      ...formData,
      spots_available: formData.spots_available ? parseInt(formData.spots_available) : null,
      age_requirements: {
        min_age: formData.age_requirements.min_age ? parseInt(formData.age_requirements.min_age) : null,
        max_age: formData.age_requirements.max_age ? parseInt(formData.age_requirements.max_age) : null
      }
    };
    onSubmit(submitData);
  };

  const requiresBackgroundCheck = formData.department === 'kids' || formData.department === 'youth' || formData.requires_background_check;

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-h-[70vh] overflow-y-auto p-4">
      {/* Basic Information */}
      <Card>
        <CardHeader>
          <CardTitle>Basic Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Role Title *</Label>
              <Input
                value={formData.title}
                onChange={(e) => handleChange('title', e.target.value)}
                placeholder="e.g., Children's Ministry Helper"
                required
              />
            </div>
            <div className="space-y-2">
              <Label>Department *</Label>
              <Select value={formData.department} onValueChange={(value) => handleChange('department', value)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="worship">Worship Ministry</SelectItem>
                  <SelectItem value="kids">Kids Ministry</SelectItem>
                  <SelectItem value="youth">Youth Ministry</SelectItem>
                  <SelectItem value="hospitality">Hospitality</SelectItem>
                  <SelectItem value="technical">Technical/Media</SelectItem>
                  <SelectItem value="outreach">Outreach</SelectItem>
                  <SelectItem value="administration">Administration</SelectItem>
                  <SelectItem value="facilities">Facilities</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label>Description *</Label>
            <Textarea
              value={formData.description}
              onChange={(e) => handleChange('description', e.target.value)}
              placeholder="Describe the role, responsibilities, and what makes it meaningful..."
              rows={3}
              required
            />
          </div>

          <div className="space-y-2">
            <Label>Requirements/Skills</Label>
            <Textarea
              value={formData.requirements}
              onChange={(e) => handleChange('requirements', e.target.value)}
              placeholder="Any specific skills, experience, or qualifications needed..."
              rows={2}
            />
          </div>
        </CardContent>
      </Card>

      {/* Schedule & Location */}
      <Card>
        <CardHeader>
          <CardTitle>Schedule & Location</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Time Commitment</Label>
              <Input
                value={formData.time_commitment}
                onChange={(e) => handleChange('time_commitment', e.target.value)}
                placeholder="e.g., 2 hours every Sunday"
              />
            </div>
            <div className="space-y-2">
              <Label>Schedule</Label>
              <Input
                value={formData.schedule}
                onChange={(e) => handleChange('schedule', e.target.value)}
                placeholder="e.g., Sunday mornings 9:00 AM - 12:00 PM"
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Location</Label>
            <Input
              value={formData.location}
              onChange={(e) => handleChange('location', e.target.value)}
              placeholder="e.g., Main Campus - Children's Wing"
            />
          </div>
        </CardContent>
      </Card>

      {/* Safety & Training Requirements */}
      <Card>
        <CardHeader>
          <CardTitle>Safety & Training</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2">
                <Switch
                  checked={requiresBackgroundCheck}
                  onCheckedChange={(checked) => handleChange('requires_background_check', checked)}
                  disabled={formData.department === 'kids' || formData.department === 'youth'}
                />
                <Label>Background Check Required</Label>
                {(formData.department === 'kids' || formData.department === 'youth') && (
                  <Badge className="bg-amber-100 text-amber-800">
                    <AlertTriangle className="w-3 h-3 mr-1" />
                    Mandatory
                  </Badge>
                )}
              </div>
              <p className="text-sm text-slate-600 mt-1">
                {formData.department === 'kids' || formData.department === 'youth' 
                  ? 'Required for all roles working with children and youth'
                  : 'Check this if the role requires a background check'
                }
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2">
                <Switch
                  checked={formData.requires_training}
                  onCheckedChange={(checked) => handleChange('requires_training', checked)}
                />
                <Label>Training Required</Label>
              </div>
              <p className="text-sm text-slate-600 mt-1">
                Check this if volunteers need specific training
              </p>
            </div>
          </div>

          {formData.requires_training && (
            <div className="space-y-2">
              <Label>Training Description</Label>
              <Textarea
                value={formData.training_description}
                onChange={(e) => handleChange('training_description', e.target.value)}
                placeholder="Describe the training required..."
                rows={2}
              />
            </div>
          )}
        </CardContent>
      </Card>

      {/* Leadership Contact */}
      <Card>
        <CardHeader>
          <CardTitle>Ministry Leader Contact</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Leader Name</Label>
              <Input
                value={formData.leader_name}
                onChange={(e) => handleChange('leader_name', e.target.value)}
                placeholder="Ministry leader or contact person"
              />
            </div>
            <div className="space-y-2">
              <Label>Leader Email</Label>
              <Input
                type="email"
                value={formData.leader_email}
                onChange={(e) => handleChange('leader_email', e.target.value)}
                placeholder="leader@church.com"
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Leader Phone</Label>
            <Input
              value={formData.leader_phone}
              onChange={(e) => handleChange('leader_phone', e.target.value)}
              placeholder="(555) 123-4567"
            />
          </div>
        </CardContent>
      </Card>

      {/* Custom Questions */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Custom Application Questions</CardTitle>
            <Button type="button" variant="outline" onClick={addCustomQuestion} className="gap-2">
              <Plus className="w-4 h-4" />
              Add Question
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {formData.custom_questions.map((question, index) => (
            <div key={index} className="border rounded-lg p-4 space-y-3">
              <div className="flex items-center justify-between">
                <Label>Question {index + 1}</Label>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => removeCustomQuestion(index)}
                  className="text-red-600 hover:text-red-700"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
              <div className="grid md:grid-cols-2 gap-3">
                <Input
                  value={question.question}
                  onChange={(e) => updateCustomQuestion(index, 'question', e.target.value)}
                  placeholder="Enter your question..."
                />
                <Select
                  value={question.type}
                  onValueChange={(value) => updateCustomQuestion(index, 'type', value)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="text">Short Text</SelectItem>
                    <SelectItem value="textarea">Long Text</SelectItem>
                    <SelectItem value="select">Dropdown</SelectItem>
                    <SelectItem value="radio">Multiple Choice</SelectItem>
                    <SelectItem value="checkbox">Checkboxes</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-center gap-2">
                <Switch
                  checked={question.required}
                  onCheckedChange={(checked) => updateCustomQuestion(index, 'required', checked)}
                />
                <Label>Required</Label>
              </div>
            </div>
          ))}
          {formData.custom_questions.length === 0 && (
            <p className="text-slate-500 text-center py-4">
              No custom questions added. Use the "Add Question" button to create application-specific questions.
            </p>
          )}
        </CardContent>
      </Card>

      {/* Additional Settings */}
      <Card>
        <CardHeader>
          <CardTitle>Additional Settings</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label>Spots Available</Label>
              <Input
                type="number"
                value={formData.spots_available}
                onChange={(e) => handleChange('spots_available', e.target.value)}
                placeholder="Leave empty for unlimited"
              />
            </div>
            <div className="space-y-2">
              <Label>Minimum Age</Label>
              <Input
                type="number"
                value={formData.age_requirements.min_age}
                onChange={(e) => handleAgeRequirementChange('min_age', e.target.value)}
                placeholder="16"
              />
            </div>
            <div className="space-y-2">
              <Label>Maximum Age</Label>
              <Input
                type="number"
                value={formData.age_requirements.max_age}
                onChange={(e) => handleAgeRequirementChange('max_age', e.target.value)}
                placeholder="65"
              />
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Switch
              checked={formData.is_active}
              onCheckedChange={(checked) => handleChange('is_active', checked)}
            />
            <Label>Opportunity is active (accepting applications)</Label>
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end gap-3 pt-4">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" className="bg-gradient-to-r from-blue-600 to-teal-600">
          {opportunity ? 'Update Opportunity' : 'Create Opportunity'}
        </Button>
      </div>
    </form>
  );
}