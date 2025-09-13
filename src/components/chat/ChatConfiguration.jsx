import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Slider } from '@/components/ui/slider';
import { Palette, MessageCircle, Shield, Users } from 'lucide-react';

export default function ChatConfiguration({ config, onSave }) {
  const [formConfig, setFormConfig] = useState(config);
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await onSave(formConfig);
    } catch (error) {
      console.error('Failed to save config:', error);
    }
    setIsSaving(false);
  };

  const handleChange = (field, value) => {
    setFormConfig(prev => ({ ...prev, [field]: value }));
  };

  return (
    <div className="space-y-6">
      {/* Appearance Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Palette className="w-5 h-5 text-purple-600" />
            Appearance
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <Label>Primary Color</Label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={formConfig.primary_color}
                  onChange={(e) => handleChange('primary_color', e.target.value)}
                  className="w-12 h-10 rounded border"
                />
                <Input
                  value={formConfig.primary_color}
                  onChange={(e) => handleChange('primary_color', e.target.value)}
                  placeholder="#3B82F6"
                />
              </div>
            </div>

            <div>
              <Label>Background Color</Label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={formConfig.background_color}
                  onChange={(e) => handleChange('background_color', e.target.value)}
                  className="w-12 h-10 rounded border"
                />
                <Input
                  value={formConfig.background_color}
                  onChange={(e) => handleChange('background_color', e.target.value)}
                  placeholder="#FFFFFF"
                />
              </div>
            </div>

            <div>
              <Label>Staff Message Color</Label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={formConfig.staff_color}
                  onChange={(e) => handleChange('staff_color', e.target.value)}
                  className="w-12 h-10 rounded border"
                />
                <Input
                  value={formConfig.staff_color}
                  onChange={(e) => handleChange('staff_color', e.target.value)}
                  placeholder="#7C3AED"
                />
              </div>
            </div>

            <div>
              <Label>Prayer Request Color</Label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={formConfig.prayer_color}
                  onChange={(e) => handleChange('prayer_color', e.target.value)}
                  className="w-12 h-10 rounded border"
                />
                <Input
                  value={formConfig.prayer_color}
                  onChange={(e) => handleChange('prayer_color', e.target.value)}
                  placeholder="#10B981"
                />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Chat Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageCircle className="w-5 h-5 text-blue-600" />
            Chat Settings
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <Label>Welcome Message</Label>
            <Textarea
              value={formConfig.welcome_message}
              onChange={(e) => handleChange('welcome_message', e.target.value)}
              placeholder="Welcome to our live chat!"
              rows={2}
            />
          </div>

          <div>
            <Label>Maximum Message Length</Label>
            <div className="mt-2">
              <Slider
                value={[formConfig.max_message_length]}
                onValueChange={([value]) => handleChange('max_message_length', value)}
                max={1000}
                min={100}
                step={50}
                className="w-full"
              />
              <div className="flex justify-between text-sm text-slate-500 mt-1">
                <span>100 characters</span>
                <span className="font-medium">{formConfig.max_message_length} characters</span>
                <span>1000 characters</span>
              </div>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <div className="flex items-center justify-between">
              <div>
                <Label className="text-base font-medium">Require Name</Label>
                <p className="text-sm text-slate-500">Participants must enter their name to join</p>
              </div>
              <Switch
                checked={formConfig.require_name}
                onCheckedChange={(checked) => handleChange('require_name', checked)}
              />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <Label className="text-base font-medium">Require Email</Label>
                <p className="text-sm text-slate-500">Also collect email addresses</p>
              </div>
              <Switch
                checked={formConfig.require_email}
                onCheckedChange={(checked) => handleChange('require_email', checked)}
              />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <Label className="text-base font-medium">Allow Emojis</Label>
                <p className="text-sm text-slate-500">Enable emoji reactions</p>
              </div>
              <Switch
                checked={formConfig.allow_emojis}
                onCheckedChange={(checked) => handleChange('allow_emojis', checked)}
              />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <Label className="text-base font-medium">Show Participant Count</Label>
                <p className="text-sm text-slate-500">Display number of active participants</p>
              </div>
              <Switch
                checked={formConfig.show_participant_count}
                onCheckedChange={(checked) => handleChange('show_participant_count', checked)}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Moderation Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-red-600" />
            Moderation
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <Label className="text-base font-medium">Enable Moderation</Label>
              <p className="text-sm text-slate-500">All messages require approval before being shown</p>
            </div>
            <Switch
              checked={formConfig.moderation_enabled}
              onCheckedChange={(checked) => handleChange('moderation_enabled', checked)}
            />
          </div>

          {formConfig.moderation_enabled && (
            <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg">
              <p className="text-sm text-amber-800">
                <strong>Note:</strong> When moderation is enabled, you'll need to approve messages manually 
                in the chat interface before they appear to other participants.
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Save Button */}
      <div className="flex justify-end">
        <Button 
          onClick={handleSave} 
          disabled={isSaving}
          className="bg-blue-600 hover:bg-blue-700"
        >
          {isSaving ? 'Saving...' : 'Save Configuration'}
        </Button>
      </div>
    </div>
  );
}