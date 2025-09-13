
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Plus,
  Mail,
  Edit,
  Trash2,
} from 'lucide-react';
import { VolunteerFollowUpTemplate } from '@/api/entities';

export default function VolunteerFollowUpManager({ client }) {
  const [templates, setTemplates] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showTemplateForm, setShowTemplateForm] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    trigger: 'application_submitted',
    delay_days: 0,
    email_subject: '',
    email_template: '',
    send_sms: false,
    sms_template: '',
    selected_tags: [],
    is_active: true
  });

  useEffect(() => {
    if (client) {
      loadTemplates();
    }
  }, [client]);

  const loadTemplates = async () => {
    setIsLoading(true);
    try {
      const templateData = await VolunteerFollowUpTemplate.filter({ client_id: client.id });
      setTemplates(templateData);
    } catch (error) {
      console.error('Failed to load templates:', error);
    }
    setIsLoading(false);
  };

  const handleTemplateSubmit = async (e) => {
    e.preventDefault();
    try {
      const templateData = { ...formData, client_id: client.id };
      
      if (editingTemplate) {
        await VolunteerFollowUpTemplate.update(editingTemplate.id, templateData);
      } else {
        await VolunteerFollowUpTemplate.create(templateData);
      }
      
      setShowTemplateForm(false);
      setEditingTemplate(null);
      resetForm();
      loadTemplates();
    } catch (error) {
      console.error('Failed to save template:', error);
      alert('Failed to save template');
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      trigger: 'application_submitted',
      delay_days: 0,
      email_subject: '',
      email_template: '',
      send_sms: false,
      sms_template: '',
      selected_tags: [],
      is_active: true
    });
  };

  const handleEdit = (template) => {
    setEditingTemplate(template);
    setFormData({
      name: template.name,
      trigger: template.trigger,
      delay_days: template.delay_days || 0,
      email_subject: template.email_subject,
      email_template: template.email_template,
      send_sms: template.send_sms || false,
      sms_template: template.sms_template || '',
      selected_tags: template.selected_tags || [],
      is_active: template.is_active ?? true
    });
    setShowTemplateForm(true);
  };

  const handleDelete = async (templateId) => {
    if (confirm('Are you sure you want to delete this template?')) {
      try {
        await VolunteerFollowUpTemplate.delete(templateId);
        loadTemplates();
      } catch (error) {
        console.error('Failed to delete template:', error);
        alert('Failed to delete template');
      }
    }
  };

  const triggerOptions = [
    { value: 'application_submitted', label: 'Application Submitted' },
    { value: 'background_check_cleared', label: 'Background Check Cleared' },
    { value: 'training_completed', label: 'Training Completed' },
    { value: 'approved', label: 'Volunteer Approved' },
    { value: 'days_after_application', label: 'X Days After Application' },
    { value: 'visitor_checked_in', label: 'Visitor Checked in / Added to Database' },
    { value: 'tag_selected', label: 'Tag: Select Tags' }
  ];

  if (!client) {
    return (
      <Card>
        <CardContent className="p-8 text-center">
          <p className="text-slate-500">Please select a client to manage follow-up templates.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Follow-up Automation</h2>
          <p className="text-slate-600">Manage automated email sequences for volunteer applications</p>
        </div>
        <Dialog open={showTemplateForm} onOpenChange={(isOpen) => {
          setShowTemplateForm(isOpen);
          if (!isOpen) {
            setEditingTemplate(null);
            resetForm();
          }
        }}>
          <DialogTrigger asChild>
            <Button 
              className="gap-2"
              onClick={() => {
                setEditingTemplate(null);
                resetForm();
              }}
            >
              <Plus className="w-4 h-4" />
              Create Template
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {editingTemplate ? 'Edit Follow-up Template' : 'Create Follow-up Template'}
              </DialogTitle>
            </DialogHeader>
            
            <form onSubmit={handleTemplateSubmit} className="space-y-6 p-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Template Name</Label>
                  <Input
                    value={formData.name}
                    onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="e.g., Welcome Email"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label>Trigger</Label>
                  <Select
                    value={formData.trigger}
                    onValueChange={(value) => setFormData(prev => ({ ...prev, trigger: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {triggerOptions.map(option => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {formData.trigger === 'days_after_application' && (
                <div className="space-y-2">
                  <Label>Days After Application</Label>
                  <Input
                    type="number"
                    value={formData.delay_days}
                    onChange={(e) => setFormData(prev => ({ ...prev, delay_days: parseInt(e.target.value) }))}
                    min="0"
                    placeholder="7"
                  />
                </div>
              )}

              {formData.trigger === 'tag_selected' && (
                <div className="space-y-2">
                  <Label>Select Tags</Label>
                  <div className="grid grid-cols-2 gap-2">
                    {['First Time Visitor', 'Young Family', 'Singles', 'Seniors', 'Small Group Interest', 'Volunteer Interest'].map((tag) => (
                      <label key={tag} className="flex items-center space-x-2">
                        <input
                          type="checkbox"
                          checked={formData.selected_tags.includes(tag)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setFormData(prev => ({
                                ...prev,
                                selected_tags: [...prev.selected_tags, tag]
                              }));
                            } else {
                              setFormData(prev => ({
                                ...prev,
                                selected_tags: prev.selected_tags.filter(t => t !== tag)
                              }));
                            }
                          }}
                          className="form-checkbox"
                        />
                        <span className="text-sm">{tag}</span>
                      </label>
                    ))}
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <Label>Email Subject</Label>
                <Input
                  value={formData.email_subject}
                  onChange={(e) => setFormData(prev => ({ ...prev, email_subject: e.target.value }))}
                  placeholder="Use {{volunteer_name}}, {{church_name}}, etc."
                  required
                />
              </div>

              <div className="space-y-2">
                <Label>Email Template</Label>
                <Textarea
                  value={formData.email_template}
                  onChange={(e) => setFormData(prev => ({ ...prev, email_template: e.target.value }))}
                  placeholder="Use variables like {{volunteer_name}}, {{opportunity_title}}, {{church_name}}, {{leader_name}}, {{leader_email}}"
                  rows={10}
                  required
                />
                <div className="text-xs text-slate-500">
                  {"Available variables: {{volunteer_name}}, {{opportunity_title}}, {{church_name}}, {{leader_name}}, {{leader_email}}, {{leader_phone}}, {{background_check_required}}, {{training_required}}"}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Switch
                  checked={formData.is_active}
                  onCheckedChange={(checked) => setFormData(prev => ({ ...prev, is_active: checked }))}
                />
                <Label>Template is active</Label>
              </div>

              <div className="flex justify-end gap-3">
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => setShowTemplateForm(false)}
                >
                  Cancel
                </Button>
                <Button type="submit">
                  {editingTemplate ? 'Update Template' : 'Create Template'}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Templates List */}
      <div className="grid gap-4">
        {isLoading ? (
          [...Array(3)].map((_, i) => (
            <Card key={i}>
              <CardContent className="p-6">
                <div className="animate-pulse space-y-3">
                  <div className="h-4 bg-slate-200 rounded w-1/3"></div>
                  <div className="h-3 bg-slate-200 rounded w-2/3"></div>
                  <div className="h-3 bg-slate-200 rounded w-1/2"></div>
                </div>
              </CardContent>
            </Card>
          ))
        ) : templates.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center">
              <Mail className="w-12 h-12 text-slate-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-slate-900 mb-2">No Follow-up Templates</h3>
              <p className="text-slate-500 mb-4">
                Create automated email templates to streamline volunteer communication.
              </p>
              <Button 
                onClick={() => setShowTemplateForm(true)} 
                className="gap-2"
              >
                <Plus className="w-4 h-4" />
                Create First Template
              </Button>
            </CardContent>
          </Card>
        ) : (
          templates.map(template => (
            <Card key={template.id}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      {template.name}
                      {!template.is_active && (
                        <Badge variant="secondary">Inactive</Badge>
                      )}
                    </CardTitle>
                    <p className="text-sm text-slate-600 mt-1">
                      Triggered: {triggerOptions.find(opt => opt.value === template.trigger)?.label}
                      {template.delay_days > 0 && ` (${template.delay_days} days after)`}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleEdit(template)}
                    >
                      <Edit className="w-4 h-4 mr-1" />
                      Edit
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDelete(template.id)}
                      className="text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div>
                    <p className="text-sm font-medium text-slate-700">Subject:</p>
                    <p className="text-sm text-slate-600">{template.email_subject}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-slate-700">Preview:</p>
                    <p className="text-sm text-slate-600 line-clamp-3">
                      {template.email_template.substring(0, 150)}...
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
