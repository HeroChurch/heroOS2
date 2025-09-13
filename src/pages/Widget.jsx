
import React, { useState, useEffect, useMemo } from 'react';
import { Client, Ministry } from '@/api/entities';
import { Visit } from '@/api/entities'; // Corrected import path for Visit entity
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { X, CheckCircle, User, Mail, Phone, Calendar, Clock, MapPin, Loader2 } from 'lucide-react';
import { format } from 'date-fns';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import SocialLinks from '../components/common/SocialLinks';

export default function Widget() {
  const [entity, setEntity] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const [formState, setFormState] = useState({
    visitor_name: '',
    visitor_email: '',
    visitor_phone: '',
    selected_service_index: '',
    meet_at_door: false,
    bringing_children: false
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const urlParams = new URLSearchParams(window.location.search);
  const clientId = urlParams.get('client_id');
  const ministryId = urlParams.get('ministry_id');

  const config = useMemo(() => {
    const defaultConfig = {
      title: 'Plan Your Visit',
      description: "We'd love to have you visit us!",
      primary_color: '#3B82F6',
      accent_color: '#10B981',
      button_text: 'Schedule Visit',
      success_message: 'Thank Thank you! Your visit is scheduled.',
      logo_url: '',
      video_url: '',
    };
    if (!entity) return defaultConfig;
    return { ...defaultConfig, ...(entity.widget_config || {}) };
  }, [entity]);
  
  useEffect(() => {
    if (!clientId && !ministryId) {
      setError("Configuration error: No client or ministry ID provided.");
      setIsLoading(false);
      return;
    }

    const loadEntity = async () => {
      try {
        let loadedEntity;
        if (ministryId) {
          loadedEntity = await Ministry.get(ministryId);
        } else {
          loadedEntity = await Client.get(clientId);
        }
        setEntity(loadedEntity);
      } catch (e) {
        console.error("Failed to load entity config", e);
        setError("Could not load the visit form. The link may be incorrect.");
      } finally {
        setIsLoading(false);
      }
    };

    loadEntity();
  }, [clientId, ministryId]);

  const availableServices = entity?.available_services || [];

  const handleInputChange = (field, value) => {
    setFormState(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formState.selected_service_index === '') {
      alert('Please select a service.');
      return;
    }
    
    setIsSubmitting(true);
    const selectedService = availableServices[parseInt(formState.selected_service_index)];

    try {
      const visitData = {
        client_id: entity.client_id || entity.id,
        visitor_name: formState.visitor_name,
        visitor_email: formState.visitor_email,
        visitor_phone: formState.visitor_phone,
        visit_date: format(new Date(), 'yyyy-MM-dd'),
        service_time: `${selectedService.name} (${selectedService.time})`,
        campus: typeof selectedService.campus === 'string' ? selectedService.campus : selectedService.campus?.name,
        meet_at_door: formState.meet_at_door,
        bringing_children: formState.bringing_children,
        notes: `Service: ${selectedService.name} on ${selectedService.day_of_week}s at ${selectedService.time}`,
        source: 'widget'
      };
      await Visit.create(visitData);
      setIsSuccess(true);
    } catch (error) {
      console.error("Submission failed:", error);
      alert("There was an error submitting your visit request. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setIsSuccess(false);
    setFormState({
      visitor_name: '',
      visitor_email: '',
      visitor_phone: '',
      selected_service_index: '',
      meet_at_door: false,
      bringing_children: false
    });
  };

  if (isLoading || !entity) {
    return (
      <div className="flex items-center justify-center h-screen bg-slate-50">
        <Loader2 className="w-8 h-8 text-slate-400 animate-spin" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-screen bg-red-50 text-red-700 p-4">
        <p>{error}</p>
      </div>
    );
  }

  return (
    <>
      <style>{`
        :root {
            --widget-primary: ${config.primary_color};
            --widget-accent: ${config.accent_color};
        }
        body { background-color: transparent; }
        .widget-accent-bg { background-color: var(--widget-accent); }
        .widget-accent-bg:hover { background-color: color-mix(in srgb, var(--widget-accent) 80%, black); }
        .widget-primary-text { color: var(--widget-primary); }
      `}</style>
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          transition={{ duration: 0.2 }}
          className="w-full max-w-lg mx-auto"
        >
          <Card className="shadow-2xl border-0">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 p-4 border-b">
              {config.logo_url && (
                <img src={config.logo_url} alt="Logo" className="h-10 object-contain mr-4" />
              )}
              <CardTitle className="text-xl font-bold text-slate-800 text-center flex-grow">
                  {config.title}
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4">
              {config.video_url && (
                  <div className="mb-6 rounded-lg overflow-hidden">
                      <iframe
                          width="100%"
                          height="200"
                          src={config.video_url}
                          frameBorder="0"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                          title="Welcome Video"
                      ></iframe>
                  </div>
              )}
              <p className="text-slate-500 mb-6 text-center">{config.description}</p>
              {isSuccess ? (
                <div className="text-center py-10">
                  <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4"/>
                  <h3 className="text-xl font-semibold text-slate-900 mb-2">Thank You!</h3>
                  <p className="text-slate-600">{config.success_message}</p>
                  {entity.branding?.social_links && (
                    <div className="mt-6">
                      <p className="text-slate-700 mb-2 font-semibold">Connect with us:</p>
                      <SocialLinks links={entity.branding.social_links} />
                    </div>
                  )}
                  <Button onClick={resetForm} className="mt-6 widget-accent-bg">Close</Button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="space-y-1">
                    <Label>Choose a Service *</Label>
                    <Select required value={formState.selected_service_index} onValueChange={(val) => handleInputChange('selected_service_index', val)}>
                      <SelectTrigger><SelectValue placeholder="Select a day, time, and location" /></SelectTrigger>
                      <SelectContent>
                        {availableServices.length > 0 ? availableServices.map((service, index) => (
                          <SelectItem key={index} value={String(index)}>
                            {`${service.name} - ${service.day_of_week}s at ${service.time} (${typeof service.campus === 'string' ? service.campus : service.campus?.name})`}
                          </SelectItem>
                        )) : (
                          <SelectItem value="disabled" disabled>No services available.</SelectItem>
                        )}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="name">Name *</Label>
                    <Input id="name" required value={formState.visitor_name} onChange={(e) => handleInputChange('visitor_name', e.target.value)} />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="email">Email *</Label>
                    <Input id="email" type="email" required value={formState.visitor_email} onChange={(e) => handleInputChange('visitor_email', e.target.value)} />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="phone">Phone</Label>
                    <Input id="phone" type="tel" value={formState.visitor_phone} onChange={(e) => handleInputChange('visitor_phone', e.target.value)} />
                  </div>
                  <div className="pt-2 space-y-3">
                    <div className="flex items-center space-x-2">
                      <Checkbox id="meet_at_door" checked={formState.meet_at_door} onCheckedChange={(checked) => handleInputChange('meet_at_door', checked)} />
                      <Label htmlFor="meet_at_door">I'd like to be met at the door</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Checkbox id="bringing_children" checked={formState.bringing_children} onCheckedChange={(checked) => handleInputChange('bringing_children', checked)} />
                      <Label htmlFor="bringing_children">I'll be bringing children</Label>
                    </div>
                  </div>
                  <Button type="submit" className="w-full widget-accent-bg" disabled={isSubmitting}>
                    {isSubmitting ? <Loader2 className="animate-spin" /> : config.button_text}
                  </Button>
                </form>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </>
  );
}
