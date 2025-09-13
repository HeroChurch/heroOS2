
import React, { useState, useEffect } from 'react';
import { Client, BaptismSignUp } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { CheckCircle, Calendar as CalendarIcon, Waves, Video } from 'lucide-react';
import { format, parseISO } from 'date-fns'; // Added parseISO
import SocialLinks from '../components/common/SocialLinks';

export default function PublicBaptismSignUp() {
  const [client, setClient] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [formData, setFormData] = useState({
    candidate_name: '',
    candidate_email: '',
    candidate_phone: '',
    candidate_age: '',
    guardian_name: '',
    guardian_email: '',
    guardian_phone: '',
    campus: '', // This will now be set by preferred_date_campus
    preferred_date: null, // This will now be set by preferred_date_campus
    baptism_story: '',
    previous_baptism: false,
    previous_baptism_details: '',
    church_member: false,
    salvation_decision: 'recent'
  });

  useEffect(() => {
    const loadClient = async () => {
      const urlParams = new URLSearchParams(window.location.search);
      const clientId = urlParams.get('client_id');
      
      if (!clientId) {
        console.error('No client_id provided');
        setIsLoading(false);
        return;
      }

      try {
        const clientData = await Client.get(clientId);
        setClient(clientData);
      } catch (error) {
        console.error('Failed to load client:', error);
      }
      setIsLoading(false);
    };

    loadClient();
  }, []);

  const handleChange = (field, value) => {
    if (field === 'preferred_date_campus') {
      if (!value) {
        // If nothing is selected or an empty value is passed
        setFormData(prev => ({ ...prev, preferred_date: null, campus: '' }));
        return;
      }
      try {
        const { date, campus } = JSON.parse(value);
        setFormData(prev => ({ ...prev, preferred_date: date, campus: campus || '' }));
      } catch (e) {
        console.error("Failed to parse preferred_date_campus value:", value, e);
        // Optionally handle parsing error, e.g., reset or show message
        setFormData(prev => ({ ...prev, preferred_date: null, campus: '' }));
      }
    } else {
      setFormData(prev => ({ ...prev, [field]: value }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      await BaptismSignUp.create({
        ...formData,
        client_id: client.id,
        source: 'widget'
      });
      setIsSuccess(true);
    } catch (error) {
      console.error('Failed to submit baptism request:', error);
      alert('There was an error submitting your request. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const extractVideoId = (url) => {
    if (!url) return null;
    const youtubeMatch = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&\n?#]+)/);
    const vimeoMatch = url.match(/vimeo\.com\/(\d+)/);
    if (youtubeMatch) return { type: 'youtube', id: youtubeMatch[1] };
    if (vimeoMatch) return { type: 'vimeo', id: vimeoMatch[1] };
    return null;
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center p-4">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-slate-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!client) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardContent className="p-6 text-center">
            <p className="text-slate-600">Baptism sign-up form not found.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const config = client.baptism_config || {};
  const availableDates = config.available_baptism_dates || []; // New: get specific available dates
  const isMinor = formData.candidate_age && parseInt(formData.candidate_age) < 18;
  const videoInfo = extractVideoId(config.video_url);

  // Derive the value for the new preferred_date_campus Select
  const selectedDateValue = formData.preferred_date ? JSON.stringify({ date: formData.preferred_date, campus: formData.campus }) : "";

  if (isSuccess) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardContent className="p-8 text-center">
            <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-slate-900 mb-2">Thank You!</h3>
            <p className="text-slate-600 mb-6">
              {config.success_message || "Thank you! We'll be in touch soon about your baptism preparation."}
            </p>
            <SocialLinks links={client.branding?.social_links} />
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center">
      <div className="w-full max-w-4xl p-4 md:p-8">
        <Card className="shadow-xl border-0">
          <CardHeader className="text-center pb-4">
            {config.logo_url && (
              <img 
                src={config.logo_url} 
                alt={client.name} 
                className="h-16 mx-auto mb-4 object-contain" 
              />
            )}
            <div className="flex items-center justify-center gap-3 mb-2">
              <Waves className="w-8 h-8" style={{ color: config.primary_color || '#3B82F6' }} />
              <CardTitle 
                className="text-3xl font-bold"
                style={{ color: config.primary_color || '#3B82F6' }}
              >
                {config.form_title || 'Baptism Sign-Up'}
              </CardTitle>
            </div>
            <p className="text-slate-600 text-lg">
              {config.form_description || "We're excited to celebrate this important step in your faith journey!"}
            </p>
          </CardHeader>

          <CardContent className="p-8">
            {videoInfo && config.show_video && (
              <div className="mb-8 rounded-lg overflow-hidden aspect-video">
                {videoInfo.type === 'youtube' ? (
                  <iframe 
                    width="100%" 
                    height="100%" 
                    src={`https://www.youtube.com/embed/${videoInfo.id}`} 
                    title="Baptism Video" 
                    frameBorder="0" 
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
                    allowFullScreen 
                  />
                ) : (
                  <iframe 
                    width="100%" 
                    height="100%" 
                    src={`https://player.vimeo.com/video/${videoInfo.id}`} 
                    title="Baptism Video" 
                    frameBorder="0" 
                    allow="autoplay; fullscreen; picture-in-picture" 
                    allowFullScreen 
                  />
                )}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-8">
              {/* Candidate Information */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-slate-900">Your Information</h3>
                
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="candidate_name">Full Name *</Label>
                    <Input
                      id="candidate_name"
                      value={formData.candidate_name}
                      onChange={(e) => handleChange('candidate_name', e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="candidate_age">Age *</Label>
                    <Input
                      id="candidate_age"
                      type="number"
                      min="1"
                      max="120"
                      value={formData.candidate_age}
                      onChange={(e) => handleChange('candidate_age', e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="candidate_email">Email Address *</Label>
                    <Input
                      id="candidate_email"
                      type="email"
                      value={formData.candidate_email}
                      onChange={(e) => handleChange('candidate_email', e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="candidate_phone">Phone Number</Label>
                    <Input
                      id="candidate_phone"
                      type="tel"
                      value={formData.candidate_phone}
                      onChange={(e) => handleChange('candidate_phone', e.target.value)}
                    />
                  </div>
                </div>
              </div>

              {/* Guardian Information (if under 18 and configured) */}
              {isMinor && config.require_guardian_info && (
                <div className="space-y-4 border-t pt-4">
                  <h3 className="text-lg font-semibold text-slate-900">Parent/Guardian Information</h3>
                  
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="guardian_name">Guardian Name *</Label>
                      <Input
                        id="guardian_name"
                        value={formData.guardian_name}
                        onChange={(e) => handleChange('guardian_name', e.target.value)}
                        required={isMinor}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="guardian_email">Guardian Email *</Label>
                      <Input
                        id="guardian_email"
                        type="email"
                        value={formData.guardian_email}
                        onChange={(e) => handleChange('guardian_email', e.target.value)}
                        required={isMinor}
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="guardian_phone">Guardian Phone</Label>
                    <Input
                      id="guardian_phone"
                      type="tel"
                      value={formData.guardian_phone}
                      onChange={(e) => handleChange('guardian_phone', e.target.value)}
                    />
                  </div>
                </div>
              )}

              {/* Baptism Details */}
              <div className="space-y-4 border-t pt-4">
                <h3 className="text-lg font-semibold text-slate-900">Baptism Details</h3>
                
                <div className="space-y-2">
                  <Label htmlFor="preferred_date_campus">Select a Baptism Date *</Label>
                  <Select value={selectedDateValue} onValueChange={(value) => handleChange('preferred_date_campus', value)} required>
                    <SelectTrigger>
                      <SelectValue placeholder="Choose an available date..." />
                    </SelectTrigger>
                    <SelectContent>
                      {availableDates.length > 0 ? (
                         availableDates.map((item, index) => (
                           <SelectItem key={index} value={JSON.stringify(item)}>
                             {format(parseISO(item.date), 'MMMM d, yyyy')} {item.campus && `- ${item.campus}`}
                           </SelectItem>
                         ))
                      ) : (
                         <SelectItem value={null} disabled>No dates scheduled. Please contact the church.</SelectItem>
                      )}
                    </SelectContent>
                  </Select>
                </div>
                
                {formData.campus && ( // Only show selected campus if one is available and selected
                  <div className="space-y-2">
                    <Label>Selected Campus</Label>
                    <Input value={formData.campus} readOnly disabled />
                  </div>
                )}
                
                <div className="space-y-2">
                  <Label htmlFor="salvation_decision">When did you make your decision to follow Christ?</Label>
                  <Select value={formData.salvation_decision} onValueChange={(value) => handleChange('salvation_decision', value)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="recent">Recently (within the last few months)</SelectItem>
                      <SelectItem value="past_year">Within the past year</SelectItem>
                      <SelectItem value="long_ago">More than a year ago</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {config.collect_testimony && (
                  <div className="space-y-2">
                    <Label htmlFor="baptism_story">Your Baptism Story *</Label>
                    <Textarea
                      id="baptism_story"
                      value={formData.baptism_story}
                      onChange={(e) => handleChange('baptism_story', e.target.value)}
                      placeholder="Please share your testimony or why you want to be baptized..."
                      rows={4}
                      required={config.collect_testimony}
                    />
                  </div>
                )}

                <div className="space-y-3">
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="previous_baptism"
                      checked={formData.previous_baptism}
                      onCheckedChange={(checked) => handleChange('previous_baptism', checked)}
                    />
                    <Label htmlFor="previous_baptism">I have been baptized before</Label>
                  </div>

                  {formData.previous_baptism && (
                    <div className="space-y-2">
                      <Label htmlFor="previous_baptism_details">Previous Baptism Details</Label>
                      <Textarea
                        id="previous_baptism_details"
                        value={formData.previous_baptism_details}
                        onChange={(e) => handleChange('previous_baptism_details', e.target.value)}
                        placeholder="Please share details about your previous baptism..."
                        rows={2}
                      />
                    </div>
                  )}

                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="church_member"
                      checked={formData.church_member}
                      onCheckedChange={(checked) => handleChange('church_member', checked)}
                    />
                    <Label htmlFor="church_member">I am a member of this church</Label>
                  </div>
                </div>
              </div>

              {/* Submit Button */}
              <Button 
                type="submit" 
                className="w-full text-lg py-3"
                disabled={isSubmitting}
                style={{ 
                  backgroundColor: config.primary_color || '#3B82F6',
                  color: 'white'
                }}
              >
                {isSubmitting ? 'Submitting...' : 'Submit Baptism Request'}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
      <footer className="w-full text-center p-4 mt-8 text-slate-500 text-sm">
        &copy; {new Date().getFullYear()} {client.name}. All rights reserved.
      </footer>
    </div>
  );
}
