import React, { useState, useEffect, useMemo } from 'react';
import { Client, User } from '@/api/entities';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { UploadFile } from '@/api/integrations';
import { createPageUrl } from '@/utils';
import { 
  Wifi, 
  Eye, 
  Code, 
  Palette, 
  Upload,
  Save,
  Copy,
  CheckCircle,
  Smartphone,
  Users,
  Clock,
  Shield,
  X
} from 'lucide-react';
import ColorPicker from '../components/customization/ColorPicker';

const defaultConfig = {
  is_enabled: true,
  title: 'Welcome to Our Guest WiFi',
  subtitle: "We're so glad you're visiting us today!",
  description: 'Please fill out the connection card below to access our free guest WiFi.',
  logo_url: '',
  background_image_url: '',
  primary_color: '#3B82F6',
  accent_color: '#10B981',
  wifi_name: 'ChurchGuest',
  wifi_password: '',
  show_wifi_details: true,
  success_message: "Thanks! You're now connected to our WiFi.",
  terms_text: 'By using our WiFi, you agree to use it responsibly and in accordance with our acceptable use policy.',
  auto_connect: false,
  session_duration_hours: 24
};

const WiFiSplashPreview = ({ config, clientName }) => {
  const [showSuccess, setShowSuccess] = useState(false);

  if (showSuccess) {
    return (
      <div 
        className="w-full h-96 flex items-center justify-center text-center p-8 bg-cover bg-center"
        style={{ 
          backgroundColor: config.primary_color,
          backgroundImage: config.background_image_url ? `url(${config.background_image_url})` : 'none'
        }}
      >
        <div className="bg-white/95 backdrop-blur-sm rounded-xl p-8 max-w-md">
          <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-slate-900 mb-2">Connected!</h2>
          <p className="text-slate-600">{config.success_message}</p>
          {config.show_wifi_details && config.wifi_name && (
            <div className="mt-6 p-4 bg-slate-50 rounded-lg">
              <p className="text-sm font-medium text-slate-700">WiFi Network: {config.wifi_name}</p>
              {config.wifi_password && (
                <p className="text-sm text-slate-600">Password: {config.wifi_password}</p>
              )}
            </div>
          )}
          <Button 
            variant="outline" 
            onClick={() => setShowSuccess(false)}
            className="mt-4"
          >
            Show Form Again
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div 
      className="w-full h-96 bg-cover bg-center flex items-center justify-center p-4"
      style={{ 
        backgroundColor: config.primary_color,
        backgroundImage: config.background_image_url ? `url(${config.background_image_url})` : 'none'
      }}
    >
      <div className="bg-white/95 backdrop-blur-sm rounded-xl p-6 w-full max-w-md">
        {config.logo_url && (
          <img 
            src={config.logo_url} 
            alt={clientName} 
            className="h-12 mx-auto mb-4 object-contain" 
          />
        )}
        
        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold text-slate-900 mb-2">
            {config.title}
          </h1>
          <p className="text-lg text-slate-700 mb-2">
            {config.subtitle}
          </p>
          <p className="text-sm text-slate-600">
            {config.description}
          </p>
        </div>

        <div className="space-y-3 mb-4">
          <Input placeholder="Full Name" disabled />
          <Input placeholder="Email Address" disabled />
          <Input placeholder="Phone Number (Optional)" disabled />
        </div>

        <Button 
          className="w-full mb-4"
          style={{ backgroundColor: config.accent_color }}
          onClick={() => setShowSuccess(true)}
        >
          <Wifi className="w-4 h-4 mr-2" />
          Connect to WiFi
        </Button>

        <p className="text-xs text-slate-500 text-center">
          {config.terms_text}
        </p>
      </div>
    </div>
  );
};

export default function WiFiSplashConfigPage() {
  const [client, setClient] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [config, setConfig] = useState(defaultConfig);
  const [copySuccess, setCopySuccess] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const currentUser = await User.me();
      if (!currentUser.client_id) {
        setIsLoading(false);
        return;
      }
      
      const clientData = await Client.get(currentUser.client_id);
      setClient(clientData);
      
      const entityConfig = clientData.wifi_splash_config || {};
      setConfig({ ...defaultConfig, ...entityConfig });
    } catch (error) {
      console.error("Failed to load WiFi splash config:", error);
    }
    setIsLoading(false);
  };

  const handleConfigChange = (field, value) => {
    setConfig(prev => ({ ...prev, [field]: value }));
  };

  const handleImageUpload = async (event, field) => {
    const file = event.target.files[0];
    if (file) {
      setIsUploading(true);
      try {
        const { file_url } = await UploadFile({ file });
        handleConfigChange(field, file_url);
      } catch (error) {
        console.error('Upload failed:', error);
      } finally {
        setIsUploading(false);
      }
    }
  };

  const handleSave = async () => {
    if (!client) return;
    
    setIsSaving(true);
    try {
      const updateData = { wifi_splash_config: config };
      await Client.update(client.id, updateData);
      setClient({ ...client, wifi_splash_config: config });
      alert('WiFi splash page settings saved successfully!');
    } catch (error) {
      console.error('Failed to save WiFi splash settings:', error);
      alert('Failed to save settings. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const splashUrl = client ? `${window.location.origin}${createPageUrl(`WiFiSplash?client_id=${client.id}`)}` : '';
  
  const handleCopyUrl = () => {
    navigator.clipboard.writeText(splashUrl);
    setCopySuccess(true);
    setTimeout(() => setCopySuccess(false), 2000);
  };

  if (isLoading) return <div className="p-6">Loading...</div>;
  if (!client) return <div className="p-6">No client data found.</div>;

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Guest WiFi Splash Page</h1>
        <p className="text-slate-600 mt-1">
          Create a branded splash page that captures visitor information before providing WiFi access.
        </p>
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        {/* Settings Panel */}
        <div className="space-y-6">
          {/* Enable/Disable */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Wifi className="w-5 h-5 text-blue-600" />
                WiFi Splash Settings
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <Label className="text-base font-medium">Enable WiFi Splash Page</Label>
                  <p className="text-sm text-slate-500">Show splash page for new WiFi users</p>
                </div>
                <Switch
                  checked={config.is_enabled}
                  onCheckedChange={(checked) => handleConfigChange('is_enabled', checked)}
                />
              </div>
            </CardContent>
          </Card>

          {/* Content Settings */}
          <Card>
            <CardHeader>
              <CardTitle>Page Content</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Page Title</Label>
                <Input
                  value={config.title}
                  onChange={(e) => handleConfigChange('title', e.target.value)}
                  placeholder="Welcome to Our Guest WiFi"
                />
              </div>
              
              <div className="space-y-2">
                <Label>Subtitle</Label>
                <Input
                  value={config.subtitle}
                  onChange={(e) => handleConfigChange('subtitle', e.target.value)}
                  placeholder="We're so glad you're visiting us today!"
                />
              </div>

              <div className="space-y-2">
                <Label>Description</Label>
                <Textarea
                  value={config.description}
                  onChange={(e) => handleConfigChange('description', e.target.value)}
                  placeholder="Please fill out the connection card below..."
                  rows={3}
                />
              </div>

              <div className="space-y-2">
                <Label>Success Message</Label>
                <Input
                  value={config.success_message}
                  onChange={(e) => handleConfigChange('success_message', e.target.value)}
                  placeholder="Thanks! You're now connected to our WiFi."
                />
              </div>

              <div className="space-y-2">
                <Label>Terms Text</Label>
                <Textarea
                  value={config.terms_text}
                  onChange={(e) => handleConfigChange('terms_text', e.target.value)}
                  rows={2}
                />
              </div>
            </CardContent>
          </Card>

          {/* Visual Settings */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Palette className="w-5 h-5 text-purple-600" />
                Visual Customization
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Logo</Label>
                <div className="flex items-center gap-2">
                  <input
                    type="file"
                    id="wifi-logo-upload"
                    accept="image/*"
                    onChange={(e) => handleImageUpload(e, 'logo_url')}
                    className="hidden"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => document.getElementById('wifi-logo-upload').click()}
                    disabled={isUploading}
                    className="gap-2"
                  >
                    <Upload className="w-4 h-4" />
                    {isUploading ? 'Uploading...' : 'Upload Logo'}
                  </Button>
                  {config.logo_url && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => handleConfigChange('logo_url', '')}
                      className="text-red-600 hover:text-red-700"
                    >
                      <X className="w-4 h-4 mr-1" /> Remove
                    </Button>
                  )}
                </div>
                {config.logo_url && (
                  <div className="mt-2">
                    <img src={config.logo_url} alt="Logo preview" className="h-12 object-contain bg-slate-50 p-2 rounded border" />
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <Label>Background Image</Label>
                <div className="flex items-center gap-2">
                  <input
                    type="file"
                    id="wifi-bg-upload"
                    accept="image/*"
                    onChange={(e) => handleImageUpload(e, 'background_image_url')}
                    className="hidden"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => document.getElementById('wifi-bg-upload').click()}
                    disabled={isUploading}
                    className="gap-2"
                  >
                    <Upload className="w-4 h-4" />
                    Upload Background
                  </Button>
                  {config.background_image_url && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => handleConfigChange('background_image_url', '')}
                      className="text-red-600 hover:text-red-700"
                    >
                      <X className="w-4 h-4 mr-1" /> Remove
                    </Button>
                  )}
                </div>
                {config.background_image_url && (
                  <div className="mt-2">
                    <img src={config.background_image_url} alt="Background preview" className="h-16 w-full object-cover bg-slate-50 rounded border" />
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Primary Color</Label>
                  <ColorPicker
                    color={config.primary_color}
                    onChange={(color) => handleConfigChange('primary_color', color)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Accent Color</Label>
                  <ColorPicker
                    color={config.accent_color}
                    onChange={(color) => handleConfigChange('accent_color', color)}
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* WiFi Settings */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Wifi className="w-5 h-5 text-green-600" />
                WiFi Configuration
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>WiFi Network Name</Label>
                <Input
                  value={config.wifi_name}
                  onChange={(e) => handleConfigChange('wifi_name', e.target.value)}
                  placeholder="ChurchGuest"
                />
              </div>

              <div className="space-y-2">
                <Label>WiFi Password (Optional)</Label>
                <Input
                  value={config.wifi_password}
                  onChange={(e) => handleConfigChange('wifi_password', e.target.value)}
                  placeholder="Leave blank if no password"
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <Label className="text-base font-medium">Show WiFi Details</Label>
                  <p className="text-sm text-slate-500">Display network name and password after connection</p>
                </div>
                <Switch
                  checked={config.show_wifi_details}
                  onCheckedChange={(checked) => handleConfigChange('show_wifi_details', checked)}
                />
              </div>

              <div className="space-y-2">
                <Label className="flex items-center gap-2">
                  <Clock className="w-4 h-4" />
                  Session Duration (Hours)
                </Label>
                <Input
                  type="number"
                  value={config.session_duration_hours}
                  onChange={(e) => handleConfigChange('session_duration_hours', parseInt(e.target.value) || 24)}
                  placeholder="24"
                />
                <p className="text-xs text-slate-500">How long before showing splash again for same device</p>
              </div>
            </CardContent>
          </Card>

          <Button 
            onClick={handleSave} 
            disabled={isSaving}
            className="w-full bg-gradient-to-r from-blue-600 to-teal-600"
          >
            <Save className="w-4 h-4 mr-2" />
            {isSaving ? 'Saving...' : 'Save Settings'}
          </Button>
        </div>

        {/* Preview and Setup */}
        <div className="space-y-6">
          {/* Preview */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Eye className="w-5 h-5 text-green-600" />
                Live Preview
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <WiFiSplashPreview 
                config={config} 
                clientName={client.name}
              />
            </CardContent>
          </Card>

          {/* Setup Instructions */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Code className="w-5 h-5 text-orange-600" />
                Setup Instructions
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h4 className="font-semibold text-slate-800 mb-2">Splash Page URL</h4>
                <p className="text-sm text-slate-600 mb-2">Configure your WiFi router to redirect to this URL:</p>
                <div className="flex items-center gap-2">
                  <Input value={splashUrl} readOnly className="font-mono text-sm" />
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={handleCopyUrl}
                  >
                    {copySuccess ? (
                      <CheckCircle className="w-4 h-4 text-green-600" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </Button>
                </div>
                {copySuccess && (
                  <p className="text-sm text-green-600 mt-1">URL copied to clipboard!</p>
                )}
              </div>

              <div className="bg-blue-50 p-4 rounded-lg">
                <h4 className="font-semibold text-blue-900 mb-2 flex items-center gap-2">
                  <Shield className="w-4 h-4" />
                  Router Configuration
                </h4>
                <p className="text-sm text-blue-800 mb-2">To set up the WiFi splash page:</p>
                <ol className="text-sm text-blue-700 list-decimal list-inside space-y-1">
                  <li>Access your WiFi router's admin panel</li>
                  <li>Navigate to Guest Network or Captive Portal settings</li>
                  <li>Set the splash page URL to the link above</li>
                  <li>Enable guest network authentication</li>
                  <li>Test with a new device</li>
                </ol>
              </div>

              <div className="bg-amber-50 p-4 rounded-lg">
                <h4 className="font-semibold text-amber-900 mb-2">Need Help?</h4>
                <p className="text-sm text-amber-800">
                  Router configuration varies by manufacturer. Contact your IT support or router manufacturer for specific setup instructions.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}