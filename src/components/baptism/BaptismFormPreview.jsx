import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { CheckCircle, Video } from 'lucide-react';
import { format, parseISO } from 'date-fns';

export default function BaptismFormPreview({ config, churchName }) {
  const [formData, setFormData] = useState({
    candidate_name: '',
    candidate_email: '',
    candidate_phone: '',
    candidate_age: '',
    guardian_name: '',
    guardian_email: '',
    guardian_phone: '',
    preferred_date_campus: '',
    baptism_story: '',
    previous_baptism: false,
    previous_baptism_details: '',
    church_member: false,
    salvation_decision: 'recent'
  });
  const [showSuccess, setShowSuccess] = useState(false);

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setShowSuccess(true);
    // Reset after showing success
    setTimeout(() => {
      setShowSuccess(false);
      setFormData({
        candidate_name: '',
        candidate_email: '',
        candidate_phone: '',
        candidate_age: '',
        guardian_name: '',
        guardian_email: '',
        guardian_phone: '',
        preferred_date_campus: '',
        baptism_story: '',
        previous_baptism: false,
        previous_baptism_details: '',
        church_member: false,
        salvation_decision: 'recent'
      });
    }, 3000);
  };

  const extractVideoId = (url) => {
    if (!url) return null;
    const youtubeMatch = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&\n?#]+)/);
    const vimeoMatch = url.match(/vimeo\.com\/(\d+)/);
    if (youtubeMatch) return { type: 'youtube', id: youtubeMatch[1] };
    if (vimeoMatch) return { type: 'vimeo', id: vimeoMatch[1] };
    return null;
  };

  if (showSuccess) {
    return (
      <div className="w-full max-w-2xl mx-auto p-8 text-center bg-white rounded-lg shadow-sm">
        <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-slate-900" style={{ color: config.primary_color }}>
          Thank You!
        </h2>
        <p className="text-slate-600 mt-2">{config.success_message}</p>
        <p className="text-xs text-slate-400 mt-4">This is a preview - no actual request was submitted</p>
      </div>
    );
  }

  const availableDates = config.available_baptism_dates || [];
  const isMinor = formData.candidate_age && parseInt(formData.candidate_age) < 18;
  const videoInfo = extractVideoId(config.video_url);

  return (
    <div className="w-full max-w-2xl mx-auto p-4 sm:p-8 bg-white rounded-lg shadow-sm">
      <form onSubmit={handleSubmit} className="space-y-8">
        <div className="text-center">
          {config.logo_url && (
            <img 
              src={config.logo_url} 
              alt="Church Logo" 
              className="h-16 mx-auto mb-4 object-contain" 
            />
          )}
          <h1 
            className="text-3xl font-bold mb-2" 
            style={{ color: config.primary_color }}
          >
            {config.form_title || 'Baptism Sign-Up'}
          </h1>
          <p className="text-slate-600 mb-6">
            {config.form_description || "We're excited to celebrate this important step in your faith journey!"}
          </p>
        </div>

        {config.show_video && videoInfo && (
          <div className="aspect-video bg-slate-100 rounded-lg flex items-center justify-center mb-8">
            {videoInfo.type === 'youtube' ? (
              <iframe
                src={`https://www.youtube.com/embed/${videoInfo.id}`}
                className="w-full h-full rounded-lg"
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            ) : videoInfo.type === 'vimeo' ? (
              <iframe
                src={`https://player.vimeo.com/video/${videoInfo.id}`}
                className="w-full h-full rounded-lg"
                frameBorder="0"
                allow="autoplay; fullscreen; picture-in-picture"
                allowFullScreen
              />
            ) : (
              <div className="text-center">
                <Video className="w-12 h-12 text-slate-400 mx-auto mb-2" />
                <p className="text-slate-500">Video Preview</p>
              </div>
            )}
          </div>
        )}

        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-slate-800">Your Information</h3>
          
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="preview-candidate_name">Full Name *</Label>
              <Input
                id="preview-candidate_name"
                value={formData.candidate_name}
                onChange={(e) => handleChange('candidate_name', e.target.value)}
                placeholder="John Smith"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="preview-candidate_age">Age *</Label>
              <Input
                id="preview-candidate_age"
                type="number"
                value={formData.candidate_age}
                onChange={(e) => handleChange('candidate_age', e.target.value)}
                placeholder="25"
              />
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="preview-candidate_email">Email Address *</Label>
              <Input
                id="preview-candidate_email"
                type="email"
                value={formData.candidate_email}
                onChange={(e) => handleChange('candidate_email', e.target.value)}
                placeholder="john@example.com"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="preview-candidate_phone">Phone Number</Label>
              <Input
                id="preview-candidate_phone"
                type="tel"
                value={formData.candidate_phone}
                onChange={(e) => handleChange('candidate_phone', e.target.value)}
                placeholder="(555) 123-4567"
              />
            </div>
          </div>
        </div>

        {isMinor && config.require_guardian_info && (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-slate-800">Parent/Guardian Information</h3>
            
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="preview-guardian_name">Guardian Name *</Label>
                <Input
                  id="preview-guardian_name"
                  value={formData.guardian_name}
                  onChange={(e) => handleChange('guardian_name', e.target.value)}
                  placeholder="Jane Smith"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="preview-guardian_email">Guardian Email *</Label>
                <Input
                  id="preview-guardian_email"
                  type="email"
                  value={formData.guardian_email}
                  onChange={(e) => handleChange('guardian_email', e.target.value)}
                  placeholder="jane@example.com"
                />
              </div>
            </div>
          </div>
        )}

        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-slate-800">Baptism Details</h3>
          
          <div className="space-y-2">
            <Label htmlFor="preview-preferred_date">Select a Baptism Date *</Label>
            <Select 
              value={formData.preferred_date_campus} 
              onValueChange={(value) => handleChange('preferred_date_campus', value)}
            >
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
                  <SelectItem value={null} disabled>No dates scheduled</SelectItem>
                )}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="preview-salvation_decision">When did you make your decision to follow Christ?</Label>
            <Select 
              value={formData.salvation_decision} 
              onValueChange={(value) => handleChange('salvation_decision', value)}
            >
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
              <Label htmlFor="preview-baptism_story">Your Baptism Story *</Label>
              <Textarea
                id="preview-baptism_story"
                value={formData.baptism_story}
                onChange={(e) => handleChange('baptism_story', e.target.value)}
                placeholder="Please share your testimony or why you want to be baptized..."
                rows={4}
              />
            </div>
          )}

          <div className="space-y-3">
            <div className="flex items-center space-x-2">
              <Checkbox
                id="preview-previous_baptism"
                checked={formData.previous_baptism}
                onCheckedChange={(checked) => handleChange('previous_baptism', checked)}
              />
              <Label htmlFor="preview-previous_baptism">I have been baptized before</Label>
            </div>

            {formData.previous_baptism && (
              <div className="space-y-2">
                <Label htmlFor="preview-previous_baptism_details">Previous Baptism Details</Label>
                <Textarea
                  id="preview-previous_baptism_details"
                  value={formData.previous_baptism_details}
                  onChange={(e) => handleChange('previous_baptism_details', e.target.value)}
                  placeholder="Please share details about your previous baptism..."
                  rows={2}
                />
              </div>
            )}

            <div className="flex items-center space-x-2">
              <Checkbox
                id="preview-church_member"
                checked={formData.church_member}
                onCheckedChange={(checked) => handleChange('church_member', checked)}
              />
              <Label htmlFor="preview-church_member">I am a member of this church</Label>
            </div>
          </div>
        </div>

        <Button 
          type="submit" 
          className="w-full py-3 text-lg"
          style={{ 
            backgroundColor: config.primary_color,
            borderColor: config.primary_color 
          }}
        >
          Submit Baptism Request
        </Button>
      </form>
      
      <div className="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
        <p className="text-xs text-blue-700 text-center">
          <strong>Preview Mode:</strong> This form shows how it will appear to your visitors. No requests will actually be submitted.
        </p>
      </div>
    </div>
  );
}