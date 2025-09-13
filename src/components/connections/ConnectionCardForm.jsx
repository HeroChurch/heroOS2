
import React, { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Send, Loader2, CheckCircle } from 'lucide-react';

export default function ConnectionCardForm({ config, entity }) {
  const [formData, setFormData] = useState({
    visitor_name: '',
    visitor_email: '',
    visitor_phone: '',
    address: '', // Separate state for address input
    age_group: '', // Separate state for age group select
    ministry_interest: '', // Separate state for ministry interest select
    prayer_requests: '', // Separate state for prayer requests textarea
    interests: [], // Array for checkbox group
    first_time_visitor: false, // Boolean for single checkbox
    // Social media profiles will be dynamically added as social_platform: value (e.g., social_facebook: '')
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [error, setError] = useState('');

  // Unified handler for text/email/phone inputs and textareas
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Handler for Select components (e.g., age group, ministry interest)
  const handleSelectChange = (fieldName, value) => {
    setFormData(prev => ({
      ...prev,
      [fieldName]: value
    }));
  };

  // Handler for single Checkbox (e.g., first_time_visitor)
  const handleCheckboxChange = (fieldName, checked) => {
    setFormData(prev => ({
      ...prev,
      [fieldName]: checked
    }));
  };

  // Handler for Interests Checkbox group
  const handleInterestChange = (interest, checked) => {
    setFormData(prev => {
      const newInterests = checked
        ? [...prev.interests, interest]
        : prev.interests.filter(item => item !== interest);
      return { ...prev, interests: newInterests };
    });
  };

  // Handler for Social Media inputs (dynamic names like social_platform)
  const handleSocialInputChange = (platform, value) => {
    setFormData(prev => ({
      ...prev,
      [`social_${platform}`]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError('');

    // Construct the 'notes' field by combining relevant data
    let combinedNotes = [];
    if (formData.address) {
      combinedNotes.push(`Address: ${formData.address}`);
    }
    if (formData.age_group) {
      combinedNotes.push(`Age Group: ${formData.age_group}`);
    }
    if (formData.ministry_interest) {
      combinedNotes.push(`Ministry Interest: ${formData.ministry_interest}`);
    }
    if (formData.prayer_requests) {
      combinedNotes.push(`Prayer Requests: ${formData.prayer_requests}`);
    }
    const finalNotes = combinedNotes.length > 0 ? combinedNotes.join('\n') : undefined;

    // Extract social media data from formData
    const socialMediaData = {};
    for (const key in formData) {
      if (key.startsWith('social_') && formData[key]) {
        socialMediaData[key.replace('social_', '')] = formData[key];
      }
    }
    
    const payload = {
      visitor_name: formData.visitor_name,
      visitor_email: formData.visitor_email,
      visitor_phone: formData.visitor_phone || undefined,
      notes: finalNotes,
      interests: formData.interests.length > 0 ? formData.interests.join(',') : undefined,
      first_time_visitor: formData.first_time_visitor,
      social_media: Object.keys(socialMediaData).length > 0 ? socialMediaData : undefined,
      entity_id: entity?.id, // Pass entity ID from props
      // Add any other fields required by the Visit entity, perhaps from config
    };

    try {
      // Assuming a generic API endpoint for submissions
      const response = await fetch('/api/visits', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Submission failed. Please try again.');
      }

      setIsSubmitted(true);
    } catch (err) {
      setError(err.message || 'An unexpected error occurred during submission.');
      console.error("Submission error:", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSubmitted) {
    return (
      <div className="w-full max-w-md mx-auto bg-white rounded-xl shadow-lg p-8 border text-center">
        <CheckCircle className="w-16 h-16 mx-auto mb-4" style={{ color: config.primary_color || '#3B82F6' }} />
        <h2 className="text-2xl font-bold" style={{ color: config.primary_color || '#1F2937' }}>
          {config.success_message || 'Thank you for connecting!'}
        </h2>
        <p className="text-slate-500 mt-2">We've received your information and will be in touch soon.</p>
      </div>
    );
  }

  const isYouTubeUrl = config.video_url && config.video_url.includes('youtube.com/watch?v=');
  const youtubeVideoId = isYouTubeUrl ? new URL(config.video_url).searchParams.get('v') : null;

  return (
    <div className="w-full max-w-md mx-auto bg-white rounded-xl shadow-lg p-8 border">
      {config.logo_url && (
        <img 
          src={config.logo_url} 
          alt="Logo" 
          className="h-16 mx-auto mb-4 object-contain" 
        />
      )}
      
      <h2 
        className="text-2xl font-bold text-center mb-2"
        style={{ color: config.primary_color || '#1F2937' }}
      >
        {config.title || 'Connect With Us'}
      </h2>
      
      <p className="text-center text-slate-500 mb-6">
        {config.description || "We're so glad you're here!"}
      </p>
  
      {config.video_url && (
        <div className="mb-6">
          <div className="aspect-video bg-slate-100 rounded-lg flex items-center justify-center overflow-hidden">
             {isYouTubeUrl && youtubeVideoId ? (
                <iframe
                  className="w-full h-full"
                  src={`https://www.youtube.com/embed/${youtubeVideoId}`}
                  title="YouTube video player"
                  frameBorder="0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                ></iframe>
              ) : (
                <p className="text-slate-400">Invalid or unsupported video URL</p>
              )}
          </div>
        </div>
      )}
  
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <Label htmlFor="full_name">Full Name *</Label>
          <Input 
            id="full_name"
            name="visitor_name"
            value={formData.visitor_name}
            onChange={handleInputChange}
            placeholder="e.g., John Doe" 
            required 
            className="bg-slate-50 placeholder:text-slate-400"
            disabled={isSubmitting}
          />
        </div>
        <div>
          <Label htmlFor="email">Email Address *</Label>
          <Input 
            id="email"
            name="visitor_email"
            type="email"
            value={formData.visitor_email}
            onChange={handleInputChange}
            placeholder="e.g., john.doe@example.com" 
            required
            className="bg-slate-50 placeholder:text-slate-400"
            disabled={isSubmitting}
          />
        </div>
        
        {config.collect_phone && (
          <div>
            <Label htmlFor="phone">Phone Number</Label>
            <Input
              id="phone"
              name="visitor_phone"
              value={formData.visitor_phone}
              onChange={handleInputChange}
              placeholder="(555) 123-4567"
              className="bg-slate-50 placeholder:text-slate-400"
              disabled={isSubmitting}
            />
          </div>
        )}
        
        {config.collect_address && (
          <div>
            <Label htmlFor="address">Address</Label>
            <Input
              id="address"
              name="address"
              value={formData.address}
              onChange={handleInputChange}
              placeholder="123 Main St, Anytown, USA"
              className="bg-slate-50 placeholder:text-slate-400"
              disabled={isSubmitting}
            />
          </div>
        )}
        
        {config.collect_age_group && (
          <div>
            <Label htmlFor="age_group">Age Group</Label>
            <Select 
              onValueChange={(value) => handleSelectChange('age_group', value)}
              value={formData.age_group}
              disabled={isSubmitting}
            >
              <SelectTrigger className="bg-slate-50 text-slate-900">
                <SelectValue placeholder="Select your age group" />
              </SelectTrigger>
              <SelectContent>
                {(config.age_group_options || ['Under 18', '18-25', '26-35', '36-45', '46-55', '56-65', '65+']).map((age, index) => (
                  <SelectItem key={index} value={age}>{age}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}
  
        {config.collect_ministry_interest && (
          <div className="space-y-2">
            <Label>I'm interested in:</Label>
            <Select 
              onValueChange={(value) => handleSelectChange('ministry_interest', value)}
              value={formData.ministry_interest}
              disabled={isSubmitting}
            >
              <SelectTrigger className="bg-slate-50 text-slate-900">
                <SelectValue placeholder={`Select a service at ${entity?.name || ''}`} />
              </SelectTrigger>
              <SelectContent>
                {(config.ministry_options || []).map((ministry, index) => (
                  <SelectItem key={index} value={ministry}>{ministry}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}
        
        {config.collect_prayer_requests && (
          <div>
            <Label htmlFor="prayer_requests">How can we pray for you?</Label>
            <Textarea 
              id="prayer_requests"
              name="prayer_requests"
              value={formData.prayer_requests}
              onChange={handleInputChange}
              placeholder="Your prayer requests are confidential." 
              rows={3} 
              className="bg-slate-50 placeholder:text-slate-400"
              disabled={isSubmitting}
            />
          </div>
        )}
        
        {config.collect_interests && (
          <div className="space-y-2">
            <Label>I'm also interested in:</Label>
            <div className="grid grid-cols-2 gap-2">
              {(config.interest_options || []).map((interest, index) => (
                <div key={index} className="flex items-center space-x-2">
                  <Checkbox 
                    id={`interest-${index}`}
                    checked={formData.interests.includes(interest)}
                    onCheckedChange={(checked) => handleInterestChange(interest, checked)}
                    disabled={isSubmitting}
                  />
                  <Label htmlFor={`interest-${index}`} className="text-sm font-normal">{interest}</Label>
                </div>
              ))}
            </div>
          </div>
        )}
  
        {config.collect_social_media && (
          <div className="space-y-2">
            <Label>Social Media (Optional)</Label>
            <div className="space-y-2">
              {(config.social_media_options || []).map((platform) => (
                <Input 
                  key={platform} 
                  name={`social_${platform}`}
                  value={formData[`social_${platform}`] || ''}
                  onChange={(e) => handleSocialInputChange(platform, e.target.value)}
                  placeholder={`Your ${platform.charAt(0).toUpperCase() + platform.slice(1)} Profile`} 
                  className="bg-slate-50 placeholder:text-slate-400"
                  disabled={isSubmitting}
                />
              ))}
            </div>
          </div>
        )}
        
        {config.collect_first_time && (
          <div className="flex items-center space-x-2">
            <Checkbox 
              id="first_time"
              checked={formData.first_time_visitor}
              onCheckedChange={(checked) => handleCheckboxChange('first_time_visitor', checked)}
              disabled={isSubmitting}
            />
            <Label htmlFor="first_time" className="font-normal">This is my first time visiting</Label>
          </div>
        )}
        
        {error && (
          <div className="text-red-500 text-sm">{error}</div>
        )}

        <Button 
          type="submit"
          className="w-full gap-2"
          style={{ 
            backgroundColor: config.button_color || '#3B82F6',
            color: 'white'
          }}
          disabled={isSubmitting}
        >
          {isSubmitting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Submitting...
            </>
          ) : (
            <>
              <Send className="w-4 h-4" />
              {config.button_text || 'Submit'}
            </>
          )}
        </Button>
      </form>
    </div>
  );
}
