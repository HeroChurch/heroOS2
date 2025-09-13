import React, { useState, useEffect } from 'react';
import { Client, Ministry, Visit } from '@/api/entities';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Smartphone, Wifi, CheckCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import ConnectionCardForm from '../components/connections/ConnectionCardForm';

export default function NFCConnectionCard() {
  const [entity, setEntity] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    visitor_name: '',
    visitor_email: '',
    visitor_phone: '',
    address: '',
    age_group: '',
    ministry_interest: '',
    prayer_requests: '',
    additional_notes: '',
    interests: [],
    social_media: {},
    first_time_visitor: false
  });

  useEffect(() => {
    loadEntity();
  }, []);

  const loadEntity = async () => {
    setIsLoading(true);
    try {
      const urlParams = new URLSearchParams(window.location.search);
      const clientId = urlParams.get('client_id');
      const ministryId = urlParams.get('ministry_id');

      let entityData;
      if (ministryId) {
        entityData = await Ministry.get(ministryId);
      } else if (clientId) {
        entityData = await Client.get(clientId);
      }
      setEntity(entityData);
    } catch (error) {
      console.error('Failed to load entity:', error);
    }
    setIsLoading(false);
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleCheckboxGroupChange = (interest, checked) => {
    setFormData(prev => {
      const newInterests = checked
        ? [...prev.interests, interest]
        : prev.interests.filter(i => i !== interest);
      return { ...prev, interests: newInterests };
    });
  };
  
  const handleSocialInputChange = (platform, value) => {
    setFormData(prev => ({
      ...prev,
      social_media: { ...prev.social_media, [platform]: value }
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const notesArray = [];
      if (formData.prayer_requests) notesArray.push(`Prayer Requests: ${formData.prayer_requests}`);
      if (formData.additional_notes) notesArray.push(`Additional Notes: ${formData.additional_notes}`);

      const visitData = {
        client_id: entity.client_id || entity.id,
        ministry_id: entity.client_id ? entity.id : null,
        visitor_name: formData.visitor_name,
        visitor_email: formData.visitor_email,
        visitor_phone: formData.visitor_phone,
        source: 'connection_card',
        status: 'completed',
        visit_date: new Date().toISOString().split('T')[0],
        service_time: 'NFC Connection',
        campus: 'Digital',
        notes: `Connection Card via NFC.\n${notesArray.join('\n')}`,
        tags: [
          ...(formData.first_time_visitor ? ['First-time Visitor'] : []),
          ...(formData.ministry_interest ? [formData.ministry_interest] : []),
          ...formData.interests.map(i => `Interest: ${i}`),
          'NFC Connection'
        ],
        visitor_social_links: formData.social_media
      };

      await Visit.create(visitData);
      setIsSubmitted(true);
    } catch (error) {
      console.error('Failed to submit connection card:', error);
      alert('Failed to submit. Please try again.');
    }
    setIsSubmitting(false);
  };

  const config = entity?.connection_card_config || {};

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardContent className="p-8 text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-slate-600">Loading...</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!entity) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-50 to-pink-100 flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardContent className="p-8 text-center">
            <Smartphone className="w-12 h-12 text-red-400 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-red-900 mb-2">Connection Not Found</h2>
            <p className="text-red-600">Unable to load connection card. Please ensure the link is correct.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (isSubmitted) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-100 flex items-center justify-center p-4">
        <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="w-full max-w-md">
          <Card className="border-0 shadow-xl">
            <CardContent className="p-8 text-center">
              <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.2, type: "spring" }}>
                <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-6" />
              </motion.div>
              <h2 className="text-2xl font-bold text-green-900 mb-4">
                {config.success_message || 'Thank you for connecting!'}
              </h2>
              <p className="text-green-700 mb-6">
                We're excited to connect with you and will be in touch soon!
              </p>
              <div className="flex items-center justify-center gap-2 text-sm text-green-600">
                <Wifi className="w-4 h-4" />
                <span>Connected via NFC</span>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 p-4">
      <div className="max-w-2xl mx-auto py-8">
        <motion.div initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="p-3 bg-blue-100 rounded-full"><Smartphone className="w-6 h-6 text-blue-600" /></div>
            <div className="p-3 bg-green-100 rounded-full"><Wifi className="w-6 h-6 text-green-600" /></div>
          </div>
          <p className="text-lg font-medium text-slate-700">
            {config.nfc_message || 'Tap your phone to connect with us!'}
          </p>
        </motion.div>
        <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.1 }}>
          <Card className="border-0 shadow-xl bg-white/90 backdrop-blur-sm">
            <CardHeader className="text-center pb-6">
              {config.logo_url && <img src={config.logo_url} alt="Logo" className="h-16 mx-auto mb-4 object-contain" />}
              <CardTitle className="text-3xl font-bold mb-2" style={{ color: config.primary_color || '#1F2937' }}>
                {config.title || 'Connect With Us'}
              </CardTitle>
              <p className="text-slate-600 text-lg">
                {config.description || "We're so glad you're here!"}
              </p>
            </CardHeader>
            <CardContent className="px-8 pb-8">
              <ConnectionCardForm
                config={config}
                formData={formData}
                handleInputChange={handleInputChange}
                handleCheckboxGroupChange={handleCheckboxGroupChange}
                handleSocialInputChange={handleSocialInputChange}
                handleSubmit={handleSubmit}
                isSubmitting={isSubmitting}
              />
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}