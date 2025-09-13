
import React, { useState, useEffect } from 'react';
import { Event } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { 
  Plus, 
  Trash2, 
  Calendar,
  MapPin,
  DollarSign,
  Users,
  Settings,
  Palette,
  Upload,
  Image as ImageIcon 
} from 'lucide-react';
import { UploadFile } from '@/api/integrations';

import ColorPicker from '../customization/ColorPicker';
import CustomDomainInput from '../common/CustomDomainInput';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

export default function EventForm({ event, clientId, onSuccess, onCancel }) { // Changed onSave to onSuccess
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    start_date: '',
    end_date: '',
    location: '',
    campus: '',
    max_attendees: '',
    registration_deadline: '',
    is_active: true,
    requires_approval: false,
    allow_group_registration: false,
    max_group_size: 10,
    image_url: '',
    ticket_types: [
      { name: 'General Admission', description: '', price: 0, is_free: true, quantity_available: null }
    ],
    custom_fields: [],
    form_config: {
      title: 'Event Registration',
      description: '',
      success_message: 'Registration successful! You will receive a confirmation email shortly.',
      primary_color: '#3B82F6',
      button_text: 'Register Now'
    },
    custom_domain: '' // New field for custom domain
  });

  const [activeTab, setActiveTab] = useState('details'); // New state for active tab
  const [isUploading, setIsUploading] = useState(false);

  useEffect(() => {
    if (event) {
      setFormData({
        name: event.name || '',
        description: event.description || '',
        start_date: event.start_date ? new Date(event.start_date).toISOString().slice(0, 16) : '',
        end_date: event.end_date ? new Date(event.end_date).toISOString().slice(0, 16) : '',
        location: event.location || '',
        campus: event.campus || '',
        max_attendees: event.max_attendees || '',
        registration_deadline: event.registration_deadline ? new Date(event.registration_deadline).toISOString().slice(0, 16) : '',
        is_active: event.is_active ?? true,
        requires_approval: event.requires_approval || false,
        allow_group_registration: event.allow_group_registration ?? false,
        max_group_size: event.max_group_size ?? 10,
        image_url: event.image_url || '',
        ticket_types: event.ticket_types || [
          { name: 'General Admission', description: '', price: 0, is_free: true, quantity_available: null }
        ],
        custom_fields: event.custom_fields || [],
        form_config: {
          title: event.form_config?.title || 'Event Registration',
          description: event.form_config?.description || '',
          success_message: event.form_config?.success_message || 'Registration successful!',
          primary_color: event.form_config?.primary_color || '#3B82F6',
          button_text: event.form_config?.button_text || 'Register Now'
        },
        custom_domain: event.custom_domain || '' // Initialize custom_domain
      });
    }
  }, [event]);

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleFormConfigChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      form_config: { ...prev.form_config, [field]: value }
    }));
  };

  // Ticket Type Management
  const addTicketType = () => {
    setFormData(prev => ({
      ...prev,
      ticket_types: [
        ...prev.ticket_types,
        { name: '', description: '', price: 0, is_free: true, quantity_available: null }
      ]
    }));
  };

  const removeTicketType = (index) => {
    setFormData(prev => ({
      ...prev,
      ticket_types: prev.ticket_types.filter((_, i) => i !== index)
    }));
  };

  const handleTicketChange = (index, field, value) => { // Renamed from updateTicketType
    setFormData(prev => ({
      ...prev,
      ticket_types: prev.ticket_types.map((ticket, i) => 
        i === index ? { 
          ...ticket, 
          [field]: value,
          ...(field === 'price' && parseFloat(value) > 0 ? { is_free: false } : {}),
          ...(field === 'is_free' && value ? { price: 0 } : {})
        } : ticket
      )
    }));
  };

  // Custom Fields Management
  const addCustomField = () => {
    setFormData(prev => ({
      ...prev,
      custom_fields: [
        ...prev.custom_fields,
        { name: '', label: '', type: 'text', required: false, options: [], applies_to_each_attendee: false }
      ]
    }));
  };

  const removeCustomField = (index) => {
    setFormData(prev => ({
      ...prev,
      custom_fields: prev.custom_fields.filter((_, i) => i !== index)
    }));
  };

  const updateCustomField = (index, field, value) => {
    setFormData(prev => ({
      ...prev,
      custom_fields: prev.custom_fields.map((field_item, i) => 
        i === index ? { ...field_item, [field]: value } : field_item
      )
    }));
  };

  // Image Upload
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validation before submission
    if (!formData.name.trim()) {
      alert('Event name is required');
      return;
    }
    
    if (!formData.start_date) {
      alert('Start date is required');
      return;
    }
    
    if (!clientId) {
      alert('Client information is not loaded. Please try again.');
      return;
    }
    
    // Helper function to safely parse integers
    const safeParseInt = (value) => {
      if (!value || value === '') return null;
      const parsed = parseInt(value, 10);
      return isNaN(parsed) ? null : parsed;
    };
    
    // Helper function to safely parse floats
    const safeParseFloat = (value) => {
      if (!value || value === '') return 0;
      const parsed = parseFloat(value);
      return isNaN(parsed) ? 0 : parsed;
    };
    
    // Helper function to safely convert dates
    const safeDate = (dateString) => {
      if (!dateString) return null;
      const date = new Date(dateString);
      return isNaN(date.getTime()) ? null : date.toISOString();
    };
    
    // Ensure dates are converted to ISO string before parsing numbers
    const dataToSubmit = {
      ...formData,
      client_id: clientId,
      start_date: safeDate(formData.start_date),
      end_date: safeDate(formData.end_date),
      registration_deadline: safeDate(formData.registration_deadline),
      max_attendees: safeParseInt(formData.max_attendees),
      max_group_size: safeParseInt(formData.max_group_size),
      ticket_types: formData.ticket_types.map(t => ({
        ...t,
        price: safeParseFloat(t.price),
        quantity_available: safeParseInt(t.quantity_available),
      })),
      custom_domain: formData.custom_domain || null // Include custom_domain in submission
    };

    try {
      if (event) {
        await Event.update(event.id, dataToSubmit);
      } else {
        await Event.create(dataToSubmit);
      }
      onSuccess(); // Changed from onSave()
    } catch (error) {
      console.error("Failed to save event:", error);
      // More detailed error message
      let errorMessage = 'Failed to save event. Please check your information and try again.';
      if (error.response?.status === 422) {
        errorMessage = 'Please check that all required fields are filled correctly.';
      } else if (error.message) {
        errorMessage = error.message;
      }
      alert(errorMessage);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full"> {/* Updated Tabs props */}
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="details">Event Details</TabsTrigger> {/* Changed to Details */}
          <TabsTrigger value="tickets">Tickets</TabsTrigger>
          <TabsTrigger value="form">Form Fields</TabsTrigger> {/* Changed to Form */}
          <TabsTrigger value="settings">Settings</TabsTrigger> {/* New tab, changed from Notifications to Settings */}
        </TabsList>
        
        <div className="max-h-[60vh] overflow-y-auto p-1 -m-1"> {/* Added scrollable container */}
          <TabsContent value="details" className="space-y-4"> {/* Changed value to details */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">Event Name *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => handleChange('name', e.target.value)}
                  placeholder="Annual Church Retreat"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="campus">Campus</Label>
                <Input
                  id="campus"
                  value={formData.campus}
                  onChange={(e) => handleChange('campus', e.target.value)}
                  placeholder="Main Campus"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => handleChange('description', e.target.value)}
                placeholder="Join us for a wonderful time of fellowship and spiritual growth..."
                rows={3}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="start_date">Start Date & Time *</Label>
                <Input
                  id="start_date"
                  type="datetime-local"
                  value={formData.start_date}
                  onChange={(e) => handleChange('start_date', e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="end_date">End Date & Time</Label>
                <Input
                  id="end_date"
                  type="datetime-local"
                  value={formData.end_date}
                  onChange={(e) => handleChange('end_date', e.target.value)}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="location">Location</Label>
                <Input
                  id="location"
                  value={formData.location}
                  onChange={(e) => handleChange('location', e.target.value)}
                  placeholder="Fellowship Hall"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="max_attendees">Max Attendees</Label>
                <Input
                  id="max_attendees"
                  type="number"
                  value={formData.max_attendees}
                  onChange={(e) => handleChange('max_attendees', e.target.value)}
                  placeholder="Leave empty for unlimited"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="registration_deadline">Registration Deadline</Label>
              <Input
                id="registration_deadline"
                type="datetime-local"
                value={formData.registration_deadline}
                onChange={(e) => handleChange('registration_deadline', e.target.value)}
              />
            </div>

            {/* New Group Registration Section */}
            <div className="space-y-4">
              <div className="flex items-center space-x-2">
                <Switch
                  checked={formData.allow_group_registration}
                  onCheckedChange={(checked) => handleChange('allow_group_registration', checked)}
                />
                <div>
                  <Label>Allow Family/Group Registration</Label>
                  <p className="text-sm text-slate-500">Let families register multiple people at once</p>
                </div>
              </div>

              {formData.allow_group_registration && (
                <div className="ml-6 space-y-2">
                  <Label htmlFor="max_group_size">Maximum Group Size</Label>
                  <Input
                    id="max_group_size"
                    type="number"
                    value={formData.max_group_size}
                    onChange={(e) => handleChange('max_group_size', parseInt(e.target.value) || 10)}
                    min="2"
                    max="50"
                    className="w-24"
                  />
                </div>
              )}
            </div>
            {/* End New Group Registration Section */}

            {/* Event Image Section - Refactored into a Card with remove option */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><ImageIcon className="w-5 h-5" /> Event Image</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <input
                      id="event-image-upload"
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                    <Button 
                      type="button" 
                      variant="outline" 
                      onClick={() => document.getElementById('event-image-upload').click()}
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
                        className="text-red-600 hover:text-red-700"
                        onClick={() => handleChange('image_url', '')}
                      >
                        Remove
                      </Button>
                    )}
                  </div>
                  {formData.image_url && (
                    <div className="mt-4">
                      <img src={formData.image_url} alt="Event Preview" className="w-full h-auto rounded-lg object-cover" />
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
            {/* End Event Image Section */}

            <div className="flex items-center space-x-2">
              <Switch
                checked={formData.is_active}
                onCheckedChange={(checked) => handleChange('is_active', checked)}
              />
              <Label>Event is active (registration open)</Label>
            </div>

            <div className="flex items-center space-x-2">
              <Switch
                checked={formData.requires_approval}
                onCheckedChange={(checked) => handleChange('requires_approval', checked)}
              />
              <Label>Require manual approval for registrations</Label>
            </div>
          </TabsContent>

          <TabsContent value="tickets" className="space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-semibold">Ticket Types</h3>
              <Button type="button" onClick={addTicketType} variant="outline" className="gap-2">
                <Plus className="w-4 h-4" />
                Add Ticket Type
              </Button>
            </div>

            <div className="space-y-4">
              {formData.ticket_types.map((ticket, index) => (
                <Card key={index} className="border border-slate-200">
                  <CardContent className="p-4">
                    <div className="flex justify-between items-start mb-4">
                      <h4 className="font-semibold">Ticket Type {index + 1}</h4>
                      {formData.ticket_types.length > 1 && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => removeTicketType(index)}
                          className="text-red-600 hover:text-red-700"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-4 mb-4">
                      <div className="space-y-2">
                        <Label>Ticket Name</Label>
                        <Input
                          value={ticket.name}
                          onChange={(e) => handleTicketChange(index, 'name', e.target.value)}
                          placeholder="General Admission"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Quantity Available</Label>
                        <Input
                          type="number"
                          value={ticket.quantity_available || ''}
                          onChange={(e) => handleTicketChange(index, 'quantity_available', e.target.value ? parseInt(e.target.value) : null)}
                          placeholder="Leave empty for unlimited"
                        />
                      </div>
                    </div>

                    <div className="space-y-2 mb-4">
                      <Label>Description</Label>
                      <Textarea
                        value={ticket.description}
                        onChange={(e) => handleTicketChange(index, 'description', e.target.value)}
                        placeholder="Includes lunch and materials"
                        rows={2}
                      />
                    </div>

                    <div className="flex items-center space-x-4">
                      <div className="flex items-center space-x-2">
                        <Switch
                          checked={ticket.is_free}
                          onCheckedChange={(checked) => handleTicketChange(index, 'is_free', checked)}
                        />
                        <Label>Free Ticket</Label>
                      </div>

                      {!ticket.is_free && (
                        <div className="flex items-center space-x-2">
                          <Label>Price: $</Label>
                          <Input
                            type="number"
                            step="0.01"
                            value={ticket.price}
                            onChange={(e) => handleTicketChange(index, 'price', parseFloat(e.target.value) || 0)}
                            className="w-20"
                          />
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="form" className="space-y-4"> {/* Changed value to form */}
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-lg font-semibold">Custom Registration Fields</h3>
                <p className="text-sm text-slate-600">Add additional fields to collect specific information from registrants.</p>
              </div>
              <Button type="button" onClick={addCustomField} variant="outline" className="gap-2">
                <Plus className="w-4 h-4" />
                Add Field
              </Button>
            </div>

            <div className="space-y-4">
              {formData.custom_fields.map((field, index) => (
                <Card key={index} className="border border-slate-200">
                  <CardContent className="p-4">
                    <div className="flex justify-between items-start mb-4">
                      <h4 className="font-semibold">Custom Field {index + 1}</h4>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => removeCustomField(index)}
                        className="text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>

                    <div className="grid grid-cols-2 gap-4 mb-4">
                      <div className="space-y-2">
                        <Label>Field Label</Label>
                        <Input
                          value={field.label}
                          onChange={(e) => updateCustomField(index, 'label', e.target.value)}
                          placeholder="Emergency Contact"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Field Type</Label>
                        <Select
                          value={field.type}
                          onValueChange={(value) => updateCustomField(index, 'type', value)}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="text">Text</SelectItem>
                            <SelectItem value="email">Email</SelectItem>
                            <SelectItem value="phone">Phone</SelectItem>
                            <SelectItem value="textarea">Long Text</SelectItem>
                            <SelectItem value="select">Dropdown</SelectItem>
                            <SelectItem value="checkbox">Checkbox</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    
                    {formData.allow_group_registration && (
                      <div className="flex items-center space-x-2 mt-4">
                        <Switch
                          checked={field.applies_to_each_attendee || false}
                          onCheckedChange={(checked) => updateCustomField(index, 'applies_to_each_attendee', checked)}
                        />
                        <Label>Collect this field for each group member</Label>
                      </div>
                    )}

                    {field.type === 'select' && (
                      <div className="space-y-2 mb-4">
                        <Label>Options (one per line)</Label>
                        <Textarea
                          value={field.options?.join('\n') || ''}
                          onChange={(e) => updateCustomField(index, 'options', e.target.value.split('\n').filter(o => o.trim()))}
                          placeholder={`Option 1\nOption 2\nOption 3`}
                          rows={3}
                        />
                      </div>
                    )}

                    <div className="flex items-center space-x-2">
                      <Switch
                        checked={field.required}
                        onCheckedChange={(checked) => updateCustomField(index, 'required', checked)}
                      />
                      <Label>Required Field</Label>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {formData.custom_fields.length === 0 && (
              <div className="text-center py-8 border-2 border-dashed border-slate-200 rounded-lg">
                <p className="text-slate-500">No custom fields added yet. Click "Add Field" to get started.</p>
              </div>
            )}

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Palette className="w-5 h-5" />
                  Registration Form Appearance
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Form Title</Label>
                    <Input
                      value={formData.form_config.title}
                      onChange={(e) => handleFormConfigChange('title', e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Button Text</Label>
                    <Input
                      value={formData.form_config.button_text}
                      onChange={(e) => handleFormConfigChange('button_text', e.target.value)}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Form Description</Label>
                  <Textarea
                    value={formData.form_config.description}
                    onChange={(e) => handleFormConfigChange('description', e.target.value)}
                    placeholder="Please fill out the form below to register for this event."
                    rows={2}
                  />
                </div>

                <div className="space-y-2">
                  <Label>Success Message</Label>
                  <Textarea
                    value={formData.form_config.success_message}
                    onChange={(e) => handleFormConfigChange('success_message', e.target.value)}
                    rows={2}
                  />
                </div>

                <div className="space-y-2">
                  <Label>Primary Color</Label>
                  <ColorPicker
                    color={formData.form_config.primary_color}
                    onChange={(color) => handleFormConfigChange('primary_color', color)}
                  />
                </div>
              </CardContent>
            </Card>
          </TabsContent>
          
          <TabsContent value="settings" className="space-y-4"> {/* New Notifications tab */}
            <Accordion type="single" collapsible className="w-full">
              <AccordionItem value="item-1">
                <AccordionTrigger>Notifications</AccordionTrigger>
                <AccordionContent className="pt-4">
                  <div className="text-center py-8 border-2 border-dashed border-slate-200 rounded-lg">
                    <p className="text-slate-500">Notifications settings will be configured here.</p>
                  </div>
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="item-2">
                <AccordionTrigger>Advanced</AccordionTrigger>
                <AccordionContent className="pt-4">
                  <CustomDomainInput
                    value={formData.custom_domain}
                    onChange={(e) => handleChange('custom_domain', e.target.value)}
                  />
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </TabsContent>
        </div> {/* End of scrollable container */}
      </Tabs>

      <div className="flex justify-end gap-3 pt-4 border-t"> {/* Added border-t */}
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit"> {/* Removed disabled={isLoading} */}
          {event ? 'Update Event' : 'Create Event'}
        </Button>
      </div>
    </form>
  );
}
