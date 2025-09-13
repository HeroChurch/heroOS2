
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Heart, Users, Clock, MapPin, Shield } from 'lucide-react';

const departmentIcons = {
  worship: <Heart className="w-5 h-5" />,
  kids: <Users className="w-5 h-5" />,
  youth: <Users className="w-5 h-5" />,
  hospitality: <Heart className="w-5 h-5" />,
  technical: <MapPin className="w-5 h-5" />,
  outreach: <MapPin className="w-5 h-5" />,
  administration: <Users className="w-5 h-5" />,
  facilities: <MapPin className="w-5 h-5" />,
  other: <Users className="w-5 h-5" />
};

export default function VolunteerApplicationPreview({ 
  config, 
  opportunity, // Removed default value to explicitly handle null case
  churchName = 'Sample Church' 
}) {
  const primaryColor = config?.primary_color || '#3B82F6';

  if (!opportunity) {
    return (
      <div className="w-full max-w-4xl mx-auto bg-white rounded-lg shadow-lg overflow-hidden p-8 text-center">
        <CardTitle>No Opportunity to Preview</CardTitle>
        <p className="text-slate-600 mt-2">
          Please select an opportunity from the dropdown in the configuration panel to see a live preview of its application form. If no opportunities exist, please create one first.
        </p>
      </div>
    );
  }

  return (
    <div className="w-full max-w-4xl mx-auto bg-white rounded-lg shadow-lg overflow-hidden">
      <CardHeader 
        className="text-center"
        style={{ backgroundColor: `${primaryColor}15` }}
      >
        {config?.logo_url && (
          <img 
            src={config.logo_url} 
            alt="Logo" 
            className="h-12 mx-auto mb-4 object-contain" 
          />
        )}
        <CardTitle className="text-2xl mb-2">
          {config?.form_title || 'Volunteer Application'}
        </CardTitle>
        <p className="text-slate-600">{churchName}</p>
        
        <div className="mt-6 p-4 bg-white rounded-lg">
          <div className="flex items-start gap-3 mb-3">
            {departmentIcons[opportunity.department]}
            <div className="text-left">
              <h3 className="text-lg font-semibold">{opportunity.title}</h3>
              <p className="text-slate-600 text-sm">{opportunity.description}</p>
            </div>
          </div>
          
          <div className="flex flex-wrap gap-4 text-sm text-slate-600 mt-4">
            <div className="flex items-center gap-1">
              <Clock className="w-4 h-4" />
              {opportunity.time_commitment}
            </div>
            <div className="flex items-center gap-1">
              <MapPin className="w-4 h-4" />
              {opportunity.location}
            </div>
            {opportunity.requires_background_check && (
              <Badge className="bg-amber-100 text-amber-800">
                <Shield className="w-3 h-3 mr-1" />
                Background Check Required
              </Badge>
            )}
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="p-6">
        <div className="space-y-6">
          {/* Personal Information */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Personal Information</h3>
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Full Name *</Label>
                <Input disabled placeholder="John Doe" />
              </div>
              <div className="space-y-2">
                <Label>Email Address *</Label>
                <Input disabled placeholder="john@example.com" />
              </div>
              <div className="space-y-2">
                <Label>Phone Number</Label>
                <Input disabled placeholder="(555) 123-4567" />
              </div>
              <div className="space-y-2">
                <Label>Date of Birth</Label>
                <Input disabled type="date" />
              </div>
            </div>
          </div>

          {/* Availability */}
          {config?.collect_availability !== false && (
            <div>
              <h3 className="text-lg font-semibold mb-4">Availability</h3>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>How often can you volunteer?</Label>
                  <Select disabled>
                    <SelectTrigger>
                      <SelectValue placeholder="Select frequency" />
                    </SelectTrigger>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>When can you start?</Label>
                  <Input disabled type="date" />
                </div>
              </div>
            </div>
          )}

          {/* Experience */}
          {config?.collect_experience !== false && (
            <div>
              <h3 className="text-lg font-semibold mb-4">Experience & Background</h3>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>Previous Volunteer Experience</Label>
                  <Textarea disabled placeholder="Tell us about your previous volunteer experience..." rows={3} />
                </div>
                <div className="space-y-2">
                  <Label>How long have you been attending our church?</Label>
                  <Select disabled>
                    <SelectTrigger>
                      <SelectValue placeholder="Select duration" />
                    </SelectTrigger>
                  </Select>
                </div>
              </div>
            </div>
          )}

          {/* Custom Questions */}
          {opportunity.custom_questions && opportunity.custom_questions.length > 0 && (
            <div>
              <h3 className="text-lg font-semibold mb-4">Additional Questions</h3>
              <div className="space-y-4">
                {opportunity.custom_questions.slice(0, 3).map((question, index) => (
                  <div key={index} className="space-y-2">
                    <Label>{question.question} {question.required && '*'}</Label>
                    {question.type === 'text' && <Input disabled />}
                    {question.type === 'textarea' && <Textarea disabled rows={2} />}
                    {question.type === 'select' && (
                      <Select disabled>
                        <SelectTrigger>
                          <SelectValue placeholder="Select an option" />
                        </SelectTrigger>
                      </Select>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Background Check Notice */}
          {opportunity.requires_background_check && (
            <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg">
              <div className="flex items-start gap-3">
                <Shield className="w-5 h-5 text-amber-600 mt-0.5" />
                <div>
                  <h4 className="font-semibold text-amber-800">Background Check Required</h4>
                  <p className="text-amber-700 text-sm mt-1">
                    This volunteer position requires a background check.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Submit Button */}
          <div className="pt-4 border-t">
            <Button 
              disabled
              className="w-full md:w-auto"
              style={{ backgroundColor: primaryColor }}
            >
              {config?.button_text || 'Submit Application'}
            </Button>
          </div>
        </div>
      </CardContent>
    </div>
  );
}
