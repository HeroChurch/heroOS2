import React, { useState, useEffect } from 'react';
import { VolunteerOpportunity, VolunteerInterest, Client, Ministry } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { 
  Heart, 
  Users, 
  Clock, 
  MapPin, 
  Shield,
  CheckCircle,
  AlertTriangle
} from 'lucide-react';
import { format } from 'date-fns';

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

export default function PublicVolunteerInterest() {
  const [opportunities, setOpportunities] = useState([]);
  const [client, setClient] = useState(null);
  const [ministry, setMinistry] = useState(null);
  const [selectedOpportunity, setSelectedOpportunity] = useState(null);
  const [showApplication, setShowApplication] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [formData, setFormData] = useState({
    personal_info: {
      full_name: '',
      email: '',
      phone: '',
      address: '',
      date_of_birth: '',
      emergency_contact_name: '',
      emergency_contact_phone: '',
      emergency_contact_relationship: ''
    },
    availability: {
      preferred_schedule: [],
      frequency: '',
      start_date: '',
      time_commitment: ''
    },
    experience: {
      previous_volunteer_experience: '',
      relevant_skills: '',
      spiritual_gifts: [],
      years_attending_church: ''
    },
    questionnaire_responses: {}
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const urlParams = new URLSearchParams(window.location.search);
      const clientId = urlParams.get('client_id');
      const ministryId = urlParams.get('ministry_id');
      const opportunityId = urlParams.get('opportunity_id');

      if (!clientId && !ministryId) {
        setIsLoading(false);
        return;
      }

      let clientData = null;
      let ministryData = null;
      let opportunitiesData = [];

      if (clientId) {
        clientData = await Client.get(clientId);
        opportunitiesData = await VolunteerOpportunity.filter({ client_id: clientId, is_active: true });
      } else if (ministryId) {
        ministryData = await Ministry.get(ministryId);
        clientData = await Client.get(ministryData.client_id);
        opportunitiesData = await VolunteerOpportunity.filter({ 
          client_id: ministryData.client_id, 
          ministry_id: ministryId, 
          is_active: true 
        });
      }

      setClient(clientData);
      setMinistry(ministryData);
      setOpportunities(opportunitiesData);

      // If specific opportunity is requested, pre-select it
      if (opportunityId) {
        const opportunity = opportunitiesData.find(op => op.id === opportunityId);
        if (opportunity) {
          setSelectedOpportunity(opportunity);
          setShowApplication(true);
        }
      }
    } catch (error) {
      console.error('Failed to load volunteer opportunities:', error);
    }
    setIsLoading(false);
  };

  const handleOpportunitySelect = (opportunity) => {
    setSelectedOpportunity(opportunity);
    setShowApplication(true);
    
    // Initialize questionnaire responses
    const responses = {};
    if (opportunity.custom_questions) {
      opportunity.custom_questions.forEach(q => {
        responses[q.question] = q.type === 'checkbox' ? [] : '';
      });
    }
    setFormData(prev => ({ ...prev, questionnaire_responses: responses }));
  };

  const handleInputChange = (section, field, value) => {
    setFormData(prev => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: value
      }
    }));
  };

  const handleQuestionnaireChange = (question, value, type) => {
    setFormData(prev => ({
      ...prev,
      questionnaire_responses: {
        ...prev.questionnaire_responses,
        [question]: value
      }
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const submissionData = {
        volunteer_opportunity_id: selectedOpportunity.id,
        client_id: client.id,
        status: 'submitted',
        personal_info: formData.personal_info,
        availability: formData.availability,
        experience: formData.experience,
        questionnaire_responses: formData.questionnaire_responses,
        background_check: {
          required: selectedOpportunity.requires_background_check,
          status: selectedOpportunity.requires_background_check ? 'pending' : 'not_required'
        },
        training: {
          required: selectedOpportunity.requires_training,
          status: selectedOpportunity.requires_training ? 'scheduled' : 'not_required'
        },
        follow_up_log: []
      };

      await VolunteerInterest.create(submissionData);
      setShowSuccess(true);
    } catch (error) {
      console.error('Failed to submit application:', error);
      alert('Failed to submit application. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const organizationName = ministry?.name || client?.name || 'Our Church';
  const primaryColor = ministry?.primary_color || client?.branding?.primary_color || '#3B82F6';

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-slate-600">Loading volunteer opportunities...</p>
        </div>
      </div>
    );
  }

  if (showSuccess) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 flex items-center justify-center p-6">
        <Card className="w-full max-w-md text-center">
          <CardContent className="p-8">
            <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-slate-900 mb-2">Application Submitted!</h2>
            <p className="text-slate-600 mb-4">
              Thank you for your interest in volunteering with {organizationName}. 
              We'll review your application and be in touch soon.
            </p>
            <p className="text-sm text-slate-500">
              <strong>Role:</strong> {selectedOpportunity?.title}
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (showApplication && selectedOpportunity) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-6">
        <div className="max-w-4xl mx-auto">
          <Card>
            <CardHeader 
              className="text-center"
              style={{ backgroundColor: `${primaryColor}15` }}
            >
              {client?.branding?.logo_url && (
                <img 
                  src={client.branding.logo_url} 
                  alt="Logo" 
                  className="h-16 mx-auto mb-4 object-contain" 
                />
              )}
              <CardTitle className="text-3xl mb-2">Volunteer Application</CardTitle>
              <p className="text-slate-600">{organizationName}</p>
              
              <div className="mt-6 p-4 bg-white rounded-lg">
                <div className="flex items-start gap-3 mb-3">
                  {departmentIcons[selectedOpportunity.department]}
                  <div className="text-left">
                    <h3 className="text-xl font-semibold">{selectedOpportunity.title}</h3>
                    <p className="text-slate-600">{selectedOpportunity.description}</p>
                  </div>
                </div>
                
                <div className="flex flex-wrap gap-4 text-sm text-slate-600 mt-4">
                  <div className="flex items-center gap-1">
                    <Clock className="w-4 h-4" />
                    {selectedOpportunity.time_commitment}
                  </div>
                  <div className="flex items-center gap-1">
                    <MapPin className="w-4 h-4" />
                    {selectedOpportunity.location}
                  </div>
                  {selectedOpportunity.requires_background_check && (
                    <Badge className="bg-amber-100 text-amber-800">
                      <Shield className="w-3 h-3 mr-1" />
                      Background Check Required
                    </Badge>
                  )}
                </div>
              </div>
            </CardHeader>
            
            <CardContent className="p-8">
              <form onSubmit={handleSubmit} className="space-y-8">
                {/* Personal Information */}
                <div>
                  <h3 className="text-lg font-semibold mb-4">Personal Information</h3>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Full Name *</Label>
                      <Input
                        required
                        value={formData.personal_info.full_name}
                        onChange={(e) => handleInputChange('personal_info', 'full_name', e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Email Address *</Label>
                      <Input
                        type="email"
                        required
                        value={formData.personal_info.email}
                        onChange={(e) => handleInputChange('personal_info', 'email', e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Phone Number</Label>
                      <Input
                        value={formData.personal_info.phone}
                        onChange={(e) => handleInputChange('personal_info', 'phone', e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Date of Birth</Label>
                      <Input
                        type="date"
                        value={formData.personal_info.date_of_birth}
                        onChange={(e) => handleInputChange('personal_info', 'date_of_birth', e.target.value)}
                      />
                    </div>
                  </div>
                  
                  <div className="mt-4 space-y-2">
                    <Label>Address</Label>
                    <Textarea
                      value={formData.personal_info.address}
                      onChange={(e) => handleInputChange('personal_info', 'address', e.target.value)}
                      rows={2}
                    />
                  </div>
                </div>

                {/* Emergency Contact */}
                <div>
                  <h3 className="text-lg font-semibold mb-4">Emergency Contact</h3>
                  <div className="grid md:grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <Label>Contact Name</Label>
                      <Input
                        value={formData.personal_info.emergency_contact_name}
                        onChange={(e) => handleInputChange('personal_info', 'emergency_contact_name', e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Contact Phone</Label>
                      <Input
                        value={formData.personal_info.emergency_contact_phone}
                        onChange={(e) => handleInputChange('personal_info', 'emergency_contact_phone', e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Relationship</Label>
                      <Input
                        placeholder="e.g., Spouse, Parent"
                        value={formData.personal_info.emergency_contact_relationship}
                        onChange={(e) => handleInputChange('personal_info', 'emergency_contact_relationship', e.target.value)}
                      />
                    </div>
                  </div>
                </div>

                {/* Availability */}
                <div>
                  <h3 className="text-lg font-semibold mb-4">Availability</h3>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>How often can you volunteer?</Label>
                      <Select onValueChange={(value) => handleInputChange('availability', 'frequency', value)}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select frequency" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="weekly">Weekly</SelectItem>
                          <SelectItem value="biweekly">Every 2 weeks</SelectItem>
                          <SelectItem value="monthly">Monthly</SelectItem>
                          <SelectItem value="occasionally">Occasionally</SelectItem>
                          <SelectItem value="as_needed">As needed</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>When can you start?</Label>
                      <Input
                        type="date"
                        value={formData.availability.start_date}
                        onChange={(e) => handleInputChange('availability', 'start_date', e.target.value)}
                      />
                    </div>
                  </div>
                  
                  <div className="mt-4 space-y-2">
                    <Label>Time Commitment</Label>
                    <Textarea
                      placeholder="Please describe your availability (days, times, etc.)"
                      value={formData.availability.time_commitment}
                      onChange={(e) => handleInputChange('availability', 'time_commitment', e.target.value)}
                      rows={3}
                    />
                  </div>
                </div>

                {/* Experience */}
                <div>
                  <h3 className="text-lg font-semibold mb-4">Experience & Background</h3>
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label>Previous Volunteer Experience</Label>
                      <Textarea
                        placeholder="Tell us about your previous volunteer experience..."
                        value={formData.experience.previous_volunteer_experience}
                        onChange={(e) => handleInputChange('experience', 'previous_volunteer_experience', e.target.value)}
                        rows={3}
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label>Relevant Skills</Label>
                      <Textarea
                        placeholder="What skills do you bring to this role?"
                        value={formData.experience.relevant_skills}
                        onChange={(e) => handleInputChange('experience', 'relevant_skills', e.target.value)}
                        rows={3}
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Label>How long have you been attending our church?</Label>
                      <Select onValueChange={(value) => handleInputChange('experience', 'years_attending_church', value)}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select duration" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="less_than_1">Less than 1 year</SelectItem>
                          <SelectItem value="1_to_2">1-2 years</SelectItem>
                          <SelectItem value="2_to_5">2-5 years</SelectItem>
                          <SelectItem value="5_plus">5+ years</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>

                {/* Custom Questions */}
                {selectedOpportunity.custom_questions && selectedOpportunity.custom_questions.length > 0 && (
                  <div>
                    <h3 className="text-lg font-semibold mb-4">Additional Questions</h3>
                    <div className="space-y-4">
                      {selectedOpportunity.custom_questions.map((question, index) => (
                        <div key={index} className="space-y-2">
                          <Label>{question.question} {question.required && '*'}</Label>
                          {question.type === 'text' && (
                            <Input
                              required={question.required}
                              value={formData.questionnaire_responses[question.question] || ''}
                              onChange={(e) => handleQuestionnaireChange(question.question, e.target.value, 'text')}
                            />
                          )}
                          {question.type === 'textarea' && (
                            <Textarea
                              required={question.required}
                              value={formData.questionnaire_responses[question.question] || ''}
                              onChange={(e) => handleQuestionnaireChange(question.question, e.target.value, 'textarea')}
                              rows={3}
                            />
                          )}
                          {question.type === 'select' && (
                            <Select 
                              onValueChange={(value) => handleQuestionnaireChange(question.question, value, 'select')}
                              value={formData.questionnaire_responses[question.question] || ''}
                            >
                              <SelectTrigger>
                                <SelectValue placeholder="Select an option" />
                              </SelectTrigger>
                              <SelectContent>
                                {question.options?.map((option, optIndex) => (
                                  <SelectItem key={optIndex} value={option}>{option}</SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          )}
                          {question.type === 'radio' && (
                            <RadioGroup
                              value={formData.questionnaire_responses[question.question] || ''}
                              onValueChange={(value) => handleQuestionnaireChange(question.question, value, 'radio')}
                            >
                              {question.options?.map((option, optIndex) => (
                                <div key={optIndex} className="flex items-center space-x-2">
                                  <RadioGroupItem value={option} id={`${index}-${optIndex}`} />
                                  <Label htmlFor={`${index}-${optIndex}`}>{option}</Label>
                                </div>
                              ))}
                            </RadioGroup>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Background Check Notice */}
                {selectedOpportunity.requires_background_check && (
                  <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg">
                    <div className="flex items-start gap-3">
                      <Shield className="w-5 h-5 text-amber-600 mt-0.5" />
                      <div>
                        <h4 className="font-semibold text-amber-800">Background Check Required</h4>
                        <p className="text-amber-700 text-sm mt-1">
                          This volunteer position requires a background check. We'll provide instructions 
                          for completing this process after your application is reviewed.
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Submit Button */}
                <div className="flex justify-between items-center pt-6 border-t">
                  <Button 
                    type="button" 
                    variant="outline" 
                    onClick={() => setShowApplication(false)}
                  >
                    Back to Opportunities
                  </Button>
                  <Button 
                    type="submit" 
                    disabled={isSubmitting}
                    className="bg-blue-600 hover:bg-blue-700"
                    style={{ backgroundColor: primaryColor }}
                  >
                    {isSubmitting ? 'Submitting...' : 'Submit Application'}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-6">
      <div className="max-w-6xl mx-auto">
        <Card className="mb-8">
          <CardHeader 
            className="text-center"
            style={{ backgroundColor: `${primaryColor}15` }}
          >
            {client?.branding?.logo_url && (
              <img 
                src={client.branding.logo_url} 
                alt="Logo" 
                className="h-16 mx-auto mb-4 object-contain" 
              />
            )}
            <CardTitle className="text-3xl mb-2">Volunteer Opportunities</CardTitle>
            <p className="text-slate-600">
              Join us in making a difference at {organizationName}
            </p>
          </CardHeader>
        </Card>

        {opportunities.length === 0 ? (
          <Card>
            <CardContent className="p-12 text-center">
              <Users className="w-16 h-16 text-slate-300 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-slate-900 mb-2">
                No Volunteer Opportunities Available
              </h3>
              <p className="text-slate-500">
                Please check back later for new volunteer opportunities.
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {opportunities.map(opportunity => (
              <Card 
                key={opportunity.id} 
                className="hover:shadow-lg transition-shadow cursor-pointer"
                onClick={() => handleOpportunitySelect(opportunity)}
              >
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      {departmentIcons[opportunity.department]}
                      <div>
                        <CardTitle className="text-lg">{opportunity.title}</CardTitle>
                        <Badge variant="secondary" className="text-xs">
                          {opportunity.department.charAt(0).toUpperCase() + opportunity.department.slice(1)}
                        </Badge>
                      </div>
                    </div>
                    {opportunity.requires_background_check && (
                      <Shield className="w-5 h-5 text-amber-500" title="Background Check Required" />
                    )}
                  </div>
                </CardHeader>
                
                <CardContent className="space-y-4">
                  <p className="text-slate-600 text-sm line-clamp-3">
                    {opportunity.description}
                  </p>
                  
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2 text-slate-500">
                      <Clock className="w-4 h-4" />
                      <span>{opportunity.time_commitment}</span>
                    </div>
                    <div className="flex items-center gap-2 text-slate-500">
                      <MapPin className="w-4 h-4" />
                      <span>{opportunity.location}</span>
                    </div>
                    {opportunity.spots_available && (
                      <div className="flex items-center gap-2 text-slate-500">
                        <Users className="w-4 h-4" />
                        <span>
                          {opportunity.spots_available - opportunity.current_volunteers} spots available
                        </span>
                      </div>
                    )}
                  </div>
                  
                  <div className="pt-3 border-t">
                    <p className="text-xs text-slate-500 mb-2">Ministry Leader:</p>
                    <p className="text-sm font-medium">{opportunity.leader_name}</p>
                  </div>
                  
                  <Button 
                    className="w-full"
                    style={{ backgroundColor: primaryColor }}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleOpportunitySelect(opportunity);
                    }}
                  >
                    Apply Now
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}