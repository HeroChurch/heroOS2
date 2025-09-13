
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { UploadFile } from '@/api/integrations';
import { Client } from '@/api/entities';
import { Upload, Settings, Palette, Code, Calendar, Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import ColorPicker from '../customization/ColorPicker';
import { format } from 'date-fns';
import BaptismFormPreview from './BaptismFormPreview'; // Added import for Live Preview

export default function BaptismConfig({ client, onUpdate, onCancel }) {
  const [config, setConfig] = useState({
    is_enabled: true,
    widget_type: 'inline',
    button_position: 'bottom-right',
    primary_color: '#3B82F6',
    logo_url: '',
    form_title: 'Baptism Sign-Up',
    form_description: "We're excited to celebrate this important step in your faith journey!",
    success_message: "Thank you! We'll be in touch soon about your baptism preparation.",
    require_guardian_info: true,
    minimum_age: 8,
    prep_team_emails: [],
    auto_approve: false,
    collect_testimony: true,
    show_video: false,
    video_url: '',
    available_baptism_dates: [],
    ...client.baptism_config
  });
  const [isUploading, setIsUploading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [newDate, setNewDate] = useState('');
  const [newDateCampus, setNewDateCampus] = useState('');

  const handleChange = (field, value) => {
    setConfig(prev => ({ ...prev, [field]: value }));
  };

  const handleEmailListChange = (value) => {
    const emails = value.split('\n').map(email => email.trim()).filter(email => email);
    handleChange('prep_team_emails', emails);
  };

  const handleLogoUpload = async (event) => {
    const file = event.target.files[0];
    if (file) {
      setIsUploading(true);
      try {
        const { file_url } = await UploadFile({ file });
        handleChange('logo_url', file_url);
      } catch (error) {
        console.error('Upload failed:', error);
      } finally {
        setIsUploading(false);
      }
    }
  };

  const handleAddDate = () => {
    if (!newDate) return;
    // Ensure available_baptism_dates is an array before spreading
    const currentDates = Array.isArray(config.available_baptism_dates) ? config.available_baptism_dates : [];
    const newDates = [...currentDates, { date: newDate, campus: newDateCampus }];
    handleChange('available_baptism_dates', newDates);
    setNewDate('');
    setNewDateCampus('');
  };

  const handleRemoveDate = (index) => {
    const newDates = [...config.available_baptism_dates];
    newDates.splice(index, 1);
    handleChange('available_baptism_dates', newDates);
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await Client.update(client.id, {
        baptism_config: config
      });
      toast.success('Baptism configuration saved successfully!');
      onUpdate();
    } catch (error) {
      console.error('Failed to save config:', error);
      toast.error('Failed to save baptism configuration. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  // Generate embed codes
  const clientId = client.id;
  const publicUrl = `${window.location.origin}/PublicBaptismSignUp?client_id=${clientId}`;
  const inlineEmbedCode = `<iframe src="${publicUrl}" style="border:0; width:100%; height:800px;"></iframe>`;
  const popupEmbedCode = `<script src="${window.location.origin}/api/functions/baptismWidgetScript?client_id=${clientId}" async defer></script>`;
  const campuses = client?.campuses?.map(c => typeof c === 'string' ? c : c.name).filter(Boolean) || [];

  return (
    <div className="grid lg:grid-cols-2 gap-8">
      {/* Configuration Panel */}
      <div className="space-y-6">
        {/* General Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Settings className="w-5 h-5" />
              General Settings
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <Label>Enable Baptism Sign-Up</Label>
                <p className="text-sm text-slate-500">Allow visitors to sign up for baptism</p>
              </div>
              <Switch
                checked={config.is_enabled}
                onCheckedChange={(checked) => handleChange('is_enabled', checked)}
              />
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Widget Type</Label>
                <Select value={config.widget_type} onValueChange={(value) => handleChange('widget_type', value)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="inline">Inline</SelectItem>
                    <SelectItem value="popup">Popup</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Minimum Age</Label>
                <Input
                  type="number"
                  value={config.minimum_age}
                  onChange={(e) => handleChange('minimum_age', parseInt(e.target.value))}
                  min="1"
                />
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <Label>Require Guardian Info for Minors</Label>
                <p className="text-sm text-slate-500">Collect parent/guardian information for candidates under 18</p>
              </div>
              <Switch
                checked={config.require_guardian_info}
                onCheckedChange={(checked) => handleChange('require_guardian_info', checked)}
              />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <Label>Auto-Approve Requests</Label>
                <p className="text-sm text-slate-500">Automatically approve baptism sign-ups without manual review</p>
              </div>
              <Switch
                checked={config.auto_approve}
                onCheckedChange={(checked) => handleChange('auto_approve', checked)}
              />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <Label>Collect Testimony</Label>
                <p className="text-sm text-slate-500">Require candidates to share their baptism story</p>
              </div>
              <Switch
                checked={config.collect_testimony}
                onCheckedChange={(checked) => handleChange('collect_testimony', checked)}
              />
            </div>
          </CardContent>
        </Card>

        {/* Form Customization */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Palette className="w-5 h-5" />
              Form Customization
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Form Title</Label>
              <Input
                value={config.form_title}
                onChange={(e) => handleChange('form_title', e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label>Form Description</Label>
              <Textarea
                value={config.form_description}
                onChange={(e) => handleChange('form_description', e.target.value)}
                rows={2}
              />
            </div>

            <div className="space-y-2">
              <Label>Success Message</Label>
              <Textarea
                value={config.success_message}
                onChange={(e) => handleChange('success_message', e.target.value)}
                rows={2}
              />
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Primary Color</Label>
                <ColorPicker
                  color={config.primary_color}
                  onChange={(color) => handleChange('primary_color', color)}
                />
              </div>
              <div className="space-y-2">
                <Label>Logo</Label>
                <div className="flex items-center gap-2">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleLogoUpload}
                    className="hidden"
                    id="logo-upload"
                  />
                  <Button
                    variant="outline"
                    onClick={() => document.getElementById('logo-upload').click()}
                    disabled={isUploading}
                    className="gap-2"
                  >
                    <Upload className="w-4 h-4" />
                    {isUploading ? 'Uploading...' : 'Upload Logo'}
                  </Button>
                  {config.logo_url && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleChange('logo_url', '')}
                      className="text-red-600"
                    >
                      Remove
                    </Button>
                  )}
                </div>
                {config.logo_url && (
                  <div className="mt-2">
                    <img src={config.logo_url} alt="Logo preview" className="h-16 object-contain" />
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Baptism Dates */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="w-5 h-5" />
              Available Baptism Dates
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label>Upcoming Dates</Label>
              <div className="space-y-2 mt-2">
                {config.available_baptism_dates && config.available_baptism_dates.length > 0 ? (
                  config.available_baptism_dates.map((item, index) => (
                    <div key={index} className="flex items-center justify-between p-2 bg-slate-50 rounded-md">
                      <p className="text-sm">
                        {format(new Date(item.date), 'MMMM d, yyyy')}
                        {item.campus && ` - ${item.campus}`}
                      </p>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleRemoveDate(index)}
                        className="text-red-500 hover:text-red-600"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-slate-500">No specific baptism dates have been added.</p>
                )}
              </div>
            </div>
            <div className="border-t pt-4">
              <Label>Add New Date</Label>
              <div className="flex gap-2 mt-2">
                <Input
                  type="date"
                  value={newDate}
                  onChange={(e) => setNewDate(e.target.value)}
                />
                {campuses.length > 0 && (
                  <Select value={newDateCampus} onValueChange={setNewDateCampus}>
                    <SelectTrigger className="w-48">
                      <SelectValue placeholder="All Campuses" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value={null}>All Campuses</SelectItem>
                      {campuses.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                    </SelectContent>
                  </Select>
                )}
                <Button onClick={handleAddDate} className="gap-1">
                  <Plus className="w-4 h-4" /> Add
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Video Settings */}
        <Card>
          <CardHeader>
            <CardTitle>Video Settings</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <Label>Show Intro Video</Label>
                <p className="text-sm text-slate-500">Display a video about baptism on the form</p>
              </div>
              <Switch
                checked={config.show_video}
                onCheckedChange={(checked) => handleChange('show_video', checked)}
              />
            </div>

            {config.show_video && (
              <div className="space-y-2">
                <Label>Video URL</Label>
                <Input
                  type="url"
                  value={config.video_url}
                  onChange={(e) => handleChange('video_url', e.target.value)}
                  placeholder="https://youtube.com/watch?v=..."
                />
              </div>
            )}
          </CardContent>
        </Card>

        {/* Team Notifications */}
        <Card>
          <CardHeader>
            <CardTitle>Team Notifications</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <Label>Prep Team Emails</Label>
              <Textarea
                value={config.prep_team_emails.join('\n')}
                onChange={(e) => handleEmailListChange(e.target.value)}
                placeholder="pastor@church.com&#10;baptism@church.com&#10;One email per line"
                rows={4}
              />
              <p className="text-sm text-slate-500">
                These team members will be notified when someone signs up for baptism.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Embed Code Section */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Code className="w-5 h-5" />
              Embed Code & Sharing
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Public Form URL</Label>
              <div className="flex gap-2">
                <Input value={publicUrl} readOnly className="font-mono text-sm" />
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => navigator.clipboard.writeText(publicUrl)}
                >
                  Copy
                </Button>
              </div>
            </div>

            <div className="space-y-2">
              <Label>Inline Embed Code</Label>
              <p className="text-sm text-slate-600">Embed directly into your webpage content</p>
              <Textarea
                value={inlineEmbedCode}
                readOnly
                className="font-mono text-sm"
                rows={2}
              />
              <Button
                  variant="outline"
                  size="sm"
                  onClick={() => navigator.clipboard.writeText(inlineEmbedCode)}
              >
                  Copy Embed Code
              </Button>
            </div>

            {config.widget_type === 'popup' && (
              <div className="space-y-2">
                <Label>Popup Widget Code</Label>
                <p className="text-sm text-slate-600">
                  Add this script to your website. Visitors can click links with #get-baptized or #baptism-signup to open the form.
                </p>
                <Textarea
                  value={popupEmbedCode}
                  readOnly
                  className="font-mono text-sm"
                  rows={2}
                />
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => navigator.clipboard.writeText(popupEmbedCode)}
                >
                  Copy Widget Code
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Actions */}
        <div className="flex justify-end gap-3">
          <Button variant="outline" onClick={onCancel}>
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={isSaving} className="bg-blue-600 hover:bg-blue-700">
            {isSaving ? 'Saving...' : 'Save Configuration'}
          </Button>
        </div>
      </div>

      {/* Live Preview */}
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Palette className="w-5 h-5 text-blue-600" />
              Live Preview
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6 bg-slate-100 flex items-center justify-center min-h-[600px] rounded-b-lg">
            <BaptismFormPreview config={config} churchName={client.name} />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
