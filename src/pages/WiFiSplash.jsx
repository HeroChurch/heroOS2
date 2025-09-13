
import React, { useState, useEffect } from 'react';
import { Client, WiFiSession, Visit } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Wifi, CheckCircle, Loader2 } from 'lucide-react';
import { format } from 'date-fns';

// Generate a device fingerprint
const generateDeviceFingerprint = () => {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  ctx.textBaseline = 'top';
  ctx.font = '14px Arial';
  ctx.fillText('Device fingerprinting', 2, 2);
  
  return btoa(JSON.stringify({
    screen: `${screen.width}x${screen.height}`,
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    language: navigator.language,
    platform: navigator.platform,
    canvas: canvas.toDataURL(),
    userAgent: navigator.userAgent.slice(0, 100), // Truncated for storage
  }));
};

export default function WiFiSplashPage() {
  const [client, setClient] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [bypassSplash, setBypassSplash] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
  });
  const [config, setConfig] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      setError(null); // Clear previous errors
      try {
        const urlParams = new URLSearchParams(window.location.search);
        const clientId = urlParams.get('client_id');
        
        if (!clientId) {
          setError("Client ID not found in URL. Please ensure the URL is correct.");
          setIsLoading(false);
          return;
        }

        const clientData = await Client.get(clientId);
        setClient(clientData);
        setConfig(clientData.wifi_splash_config || {}); // Set config from client

        // Check if device should bypass splash
        const deviceFingerprint = generateDeviceFingerprint();
        const now = new Date().toISOString();
        
        try {
          const existingSessions = await WiFiSession.filter({
            client_id: clientId,
            device_fingerprint: deviceFingerprint,
            session_end: { $gte: now },
            bypass_splash: true
          });

          if (existingSessions.length > 0) {
            setBypassSplash(true);
            setShowSuccess(true);
          }
        } catch (sessionError) {
          console.log('No existing session found or error checking session, showing splash:', sessionError);
        }

      } catch (err) {
        console.error("Failed to load splash page data:", err);
        setError("Could not load splash page configuration. Please check your network connection or try again later.");
      }
      setIsLoading(false);
    };

    loadData();
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!client || !config) return;

    setIsSubmitting(true);
    try {
      // Create connection card entry
      const visitData = {
        client_id: client.id,
        visitor_name: formData.name,
        visitor_email: formData.email,
        visitor_phone: formData.phone,
        visit_date: format(new Date(), 'yyyy-MM-dd'),
        service_time: 'WiFi Access',
        campus: 'Guest WiFi',
        notes: `WiFi Access - Name: ${formData.name}, Email: ${formData.email}, Phone: ${formData.phone || 'None'}.`,
        source: 'wifi_splash'
      };

      const visit = await Visit.create(visitData);

      // Create WiFi session
      const deviceFingerprint = generateDeviceFingerprint();
      const sessionDurationHours = config.session_duration_hours || 24;
      const sessionEnd = new Date();
      sessionEnd.setHours(sessionEnd.getHours() + sessionDurationHours);

      await WiFiSession.create({
        client_id: client.id,
        device_fingerprint: deviceFingerprint,
        ip_address: '', // Would be populated by network infrastructure
        user_agent: navigator.userAgent,
        connection_card_id: visit.id,
        session_start: new Date().toISOString(),
        session_end: sessionEnd.toISOString(),
        bypass_splash: true
      });

      setShowSuccess(true);

    } catch (err) {
      console.error("Failed to submit WiFi splash form:", err);
      alert("There was an error processing your request. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-600 to-teal-500 flex items-center justify-center">
        <div className="bg-white/95 backdrop-blur-sm rounded-xl p-8">
          <Loader2 className="animate-spin h-12 w-12 text-blue-600 mx-auto" />
          <p className="text-slate-600 mt-4 text-center">Loading...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-600 to-red-400 flex items-center justify-center">
        <div className="bg-white/95 backdrop-blur-sm rounded-xl p-8 text-center">
          <h1 className="text-2xl font-bold text-slate-900 mb-4">Error</h1>
          <p className="text-slate-600">{error}</p>
          <Button onClick={() => window.location.reload()} className="mt-4" style={{ backgroundColor: '#EF4444' }}>Try Again</Button>
        </div>
      </div>
    );
  }

  if (!client || !config) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
        <div className="bg-white/95 backdrop-blur-sm rounded-xl p-8 text-center">
          <h1 className="text-2xl font-bold text-slate-900 mb-4">WiFi Configuration Error</h1>
          <p className="text-slate-600">No WiFi splash page configuration found for this client.</p>
        </div>
      </div>
    );
  }

  if (!config.is_enabled) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-600 to-teal-500 flex items-center justify-center">
        <div className="bg-white/95 backdrop-blur-sm rounded-xl p-8 text-center">
          <Wifi className="w-16 h-16 text-blue-600 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-slate-900 mb-2">WiFi Access</h1>
          <p className="text-slate-600">WiFi splash page is currently disabled.</p>
        </div>
      </div>
    );
  }

  if (showSuccess) {
    return (
      <div 
        className="min-h-screen flex items-center justify-center p-4"
        style={{ 
          backgroundColor: config.primary_color,
          backgroundImage: config.background_image_url ? `linear-gradient(rgba(0,0,0,0.3), rgba(0,0,0,0.3)), url(${config.background_image_url})` : 'none',
          backgroundSize: 'cover',
          backgroundPosition: 'center'
        }}
      >
        <div className="bg-white/95 backdrop-blur-sm rounded-xl p-8 max-w-md w-full text-center">
          <CheckCircle className="w-20 h-20 text-green-500 mx-auto mb-6" />
          <h1 className="text-3xl font-bold text-slate-900 mb-4">Welcome!</h1>
          <p className="text-lg text-slate-600 mb-6">
            {config.success_message}
          </p>
          
          {config.show_wifi_details && (
            <div className="bg-slate-50 rounded-lg p-6 mb-6">
              <h3 className="font-semibold text-slate-900 mb-3 flex items-center justify-center gap-2">
                <Wifi className="w-5 h-5" />
                WiFi Connection Details
              </h3>
              <div className="space-y-2 text-left">
                <div className="flex justify-between">
                  <span className="text-slate-600">Network:</span>
                  <span className="font-medium text-slate-900">{config.wifi_name}</span>
                </div>
                {config.wifi_password && (
                  <div className="flex justify-between">
                    <span className="text-slate-600">Password:</span>
                    <span className="font-medium text-slate-900">{config.wifi_password}</span>
                  </div>
                )}
              </div>
            </div>
          )}

          <div className="flex items-center gap-2 text-sm text-slate-500 mb-4">
            <span>Your device will stay connected for {config.session_duration_hours} hours</span>
          </div>

          <p className="text-xs text-slate-500">
            {config.terms_text}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div 
      className="min-h-screen bg-cover bg-center flex items-center justify-center p-4"
      style={{ 
        backgroundColor: config.primary_color,
        backgroundImage: config.background_image_url ? `url(${config.background_image_url})` : 'none'
      }}
    >
      <div className="bg-white/95 backdrop-blur-sm rounded-xl p-6 w-full max-w-md shadow-2xl">
        {config.logo_url && (
          <img 
            src={config.logo_url} 
            alt={client.name} 
            className="h-16 mx-auto mb-6 object-contain" 
          />
        )}
        
        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold text-slate-900 mb-2">
            {config.title}
          </h1>
          <p className="text-xl text-slate-700 mb-3">
            {config.subtitle}
          </p>
          <p className="text-slate-600">
            {config.description}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3 mb-4">
          <div>
            <Label htmlFor="name" className="text-slate-700">Full Name</Label>
            <Input 
              id="name"
              name="name" 
              required
              value={formData.name}
              onChange={handleInputChange}
              placeholder="e.g., John Doe" 
              className="bg-slate-50 placeholder:text-slate-400"
            />
          </div>
          <div>
            <Label htmlFor="email" className="text-slate-700">Email Address</Label>
            <Input 
              id="email"
              name="email" 
              type="email"
              required
              value={formData.email}
              onChange={handleInputChange}
              placeholder="e.g., john.doe@example.com" 
              className="bg-slate-50 placeholder:text-slate-400"
            />
          </div>
          <div>
            <Label htmlFor="phone" className="text-slate-700">Phone Number (Optional)</Label>
            <Input 
              id="phone"
              name="phone" 
              type="tel"
              value={formData.phone}
              onChange={handleInputChange}
              placeholder="(555) 123-4567" 
              className="bg-slate-50 placeholder:text-slate-400"
            />
          </div>

          <Button 
            type="submit"
            className="w-full gap-2"
            style={{ backgroundColor: config.accent_color }}
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Connecting...
              </>
            ) : (
              <>
                <Wifi className="w-4 h-4" />
                Connect to WiFi
              </>
            )}
          </Button>
        </form>

        <p className="text-xs text-slate-500 text-center">
          {config.terms_text}
        </p>
      </div>
    </div>
  );
}
