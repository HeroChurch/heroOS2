import React, { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { User, Users, Calendar, MapPin, DollarSign, FileText, PenTool } from 'lucide-react';
import { format } from 'date-fns';

// Digital Signature Component
const DigitalSignature = ({ onSignatureChange, signature, signatoryName, onSignatoryNameChange }) => {
  const canvasRef = useRef(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [lastPosition, setLastPosition] = useState({ x: 0, y: 0 });

  const startDrawing = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    setIsDrawing(true);
    setLastPosition({ x, y });
  };

  const draw = (e) => {
    if (!isDrawing) return;
    
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    
    ctx.beginPath();
    ctx.moveTo(lastPosition.x, lastPosition.y);
    ctx.lineTo(x, y);
    ctx.stroke();
    
    setLastPosition({ x, y });
  };

  const stopDrawing = () => {
    if (isDrawing) {
      setIsDrawing(false);
      const canvas = canvasRef.current;
      const signatureData = canvas.toDataURL();
      onSignatureChange(signatureData);
    }
  };

  const clearSignature = () => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    onSignatureChange('');
  };

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="signatory_name">Full Name (as it appears on signature) *</Label>
        <Input
          id="signatory_name"
          value={signatoryName}
          onChange={(e) => onSignatoryNameChange(e.target.value)}
          placeholder="Enter your full legal name"
          required
        />
      </div>
      
      <div className="space-y-2">
        <Label>Digital Signature *</Label>
        <div className="border-2 border-dashed border-slate-300 rounded-lg p-4">
          <canvas
            ref={canvasRef}
            width={400}
            height={150}
            className="border border-slate-200 rounded cursor-crosshair w-full"
            onMouseDown={startDrawing}
            onMouseMove={draw}
            onMouseUp={stopDrawing}
            onMouseLeave={stopDrawing}
            style={{ touchAction: 'none' }}
          />
          <div className="flex justify-between items-center mt-2">
            <p className="text-xs text-slate-500">Sign above using your mouse or finger</p>
            <Button type="button" variant="outline" size="sm" onClick={clearSignature}>
              Clear Signature
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default function CampRegistrationForm({ camp, onSubmit, onCancel }) {
  const [formData, setFormData] = useState({
    registration_type: 'student',
    participant_first_name: '',
    participant_last_name: '',
    participant_dob: '',
    participant_gender: '',
    t_shirt_size: '',
    roommate_request: '',
    parent_guardian_name: '',
    parent_guardian_email: '',
    parent_guardian_phone: '',
    emergency_contact_name: '',
    emergency_contact_phone: '',
    emergency_contact_relationship: '',
    medical_info: {
      allergies: '',
      medications: '',
      dietary_restrictions: '',
      physician_name: '',
      physician_phone: ''
    },
    insurance_info: {
      provider: '',
      policy_number: '',
      group_number: ''
    },
    permissions: {
      photo_release_granted: false,
      medical_treatment_authorized: false
    },
    liability_waiver: {
      waiver_agreed: false,
      signatory_name: '',
      signature: ''
    }
  });

  const [isLoading, setIsLoading] = useState(false);

  const handleChange = (field, value) => {
    if (field.includes('.')) {
      const [parent, child] = field.split('.');
      setFormData(prev => ({
        ...prev,
        [parent]: { ...prev[parent], [child]: value }
      }));
    } else {
      setFormData(prev => ({ ...prev, [field]: value }));
    }
  };

  const handleSignatureChange = (signature) => {
    setFormData(prev => ({
      ...prev,
      liability_waiver: {
        ...prev.liability_waiver,
        signature: signature,
        signature_date: signature ? new Date().toISOString() : null,
        ip_address: 'preview', // This would be actual IP in real implementation
        user_agent: navigator.userAgent
      }
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      await onSubmit({ ...formData, camp_id: camp.id });
    } catch (error) {
      console.error('Registration failed:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const isChaperone = formData.registration_type === 'chaperone';
  const defaultWaiverText = camp.liability_waiver_text || 
    "I understand that participation in this event involves certain risks and hazards, and I voluntarily assume all such risks. I hereby release and hold harmless the church, its staff, volunteers, and agents from any and all liability, claims, demands, actions, or causes of action arising out of or related to any loss, damage, or injury that may be sustained by the participant while participating in this event.";

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      {/* Event Info Header */}
      <Card className="bg-gradient-to-r from-blue-50 to-teal-50 border-blue-200">
        <CardContent className="p-6">
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-2xl font-bold text-slate-900 mb-2">{camp.name}</h1>
              <div className="grid md:grid-cols-2 gap-4 text-sm text-slate-600">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  <span>{format(new Date(camp.start_date), 'MMM d')} - {format(new Date(camp.end_date), 'MMM d, yyyy')}</span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4" />
                  <span>{camp.location}</span>
                </div>
                <div className="flex items-center gap-2">
                  <DollarSign className="w-4 h-4" />
                  <span className="font-semibold">${camp.cost}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4" />
                  <span>{camp.target_audience}</span>
                </div>
              </div>
            </div>
            <Badge className="bg-green-100 text-green-800">Registration Open</Badge>
          </div>
          {camp.description && (
            <p className="text-slate-700 mt-4">{camp.description}</p>
          )}
        </CardContent>
      </Card>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Registration Type */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="w-5 h-5" />
              Registration Type
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <Label>I am registering as a:</Label>
              <Select value={formData.registration_type} onValueChange={(value) => handleChange('registration_type', value)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="student">Student/Participant</SelectItem>
                  <SelectItem value="chaperone">Adult Chaperone</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Participant Information */}
        <Card>
          <CardHeader>
            <CardTitle>
              {isChaperone ? 'Chaperone Information' : 'Participant Information'}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="first_name">First Name *</Label>
                <Input
                  id="first_name"
                  value={formData.participant_first_name}
                  onChange={(e) => handleChange('participant_first_name', e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="last_name">Last Name *</Label>
                <Input
                  id="last_name"
                  value={formData.participant_last_name}
                  onChange={(e) => handleChange('participant_last_name', e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="grid md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="dob">Date of Birth *</Label>
                <Input
                  id="dob"
                  type="date"
                  value={formData.participant_dob}
                  onChange={(e) => handleChange('participant_dob', e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="gender">Gender</Label>
                <Select value={formData.participant_gender} onValueChange={(value) => handleChange('participant_gender', value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select gender" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="male">Male</SelectItem>
                    <SelectItem value="female">Female</SelectItem>
                    <SelectItem value="prefer_not_to_say">Prefer not to say</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="tshirt">T-Shirt Size</Label>
                <Select value={formData.t_shirt_size} onValueChange={(value) => handleChange('t_shirt_size', value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select size" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="YS">Youth Small</SelectItem>
                    <SelectItem value="YM">Youth Medium</SelectItem>
                    <SelectItem value="YL">Youth Large</SelectItem>
                    <SelectItem value="S">Adult Small</SelectItem>
                    <SelectItem value="M">Adult Medium</SelectItem>
                    <SelectItem value="L">Adult Large</SelectItem>
                    <SelectItem value="XL">Adult X-Large</SelectItem>
                    <SelectItem value="XXL">Adult XX-Large</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="roommate">Roommate Request (Optional)</Label>
              <Input
                id="roommate"
                value={formData.roommate_request}
                onChange={(e) => handleChange('roommate_request', e.target.value)}
                placeholder="Name of preferred roommate"
              />
            </div>
          </CardContent>
        </Card>

        {/* Parent/Guardian Info - Show for students or if chaperone is under 21 */}
        {(!isChaperone) && (
          <Card>
            <CardHeader>
              <CardTitle>Parent/Guardian Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="parent_name">Parent/Guardian Name *</Label>
                <Input
                  id="parent_name"
                  value={formData.parent_guardian_name}
                  onChange={(e) => handleChange('parent_guardian_name', e.target.value)}
                  required={!isChaperone}
                />
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="parent_email">Email *</Label>
                  <Input
                    id="parent_email"
                    type="email"
                    value={formData.parent_guardian_email}
                    onChange={(e) => handleChange('parent_guardian_email', e.target.value)}
                    required={!isChaperone}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="parent_phone">Phone *</Label>
                  <Input
                    id="parent_phone"
                    type="tel"
                    value={formData.parent_guardian_phone}
                    onChange={(e) => handleChange('parent_guardian_phone', e.target.value)}
                    required={!isChaperone}
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Emergency Contact */}
        <Card>
          <CardHeader>
            <CardTitle>Emergency Contact</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="emergency_name">Emergency Contact Name *</Label>
                <Input
                  id="emergency_name"
                  value={formData.emergency_contact_name}
                  onChange={(e) => handleChange('emergency_contact_name', e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="emergency_phone">Emergency Contact Phone *</Label>
                <Input
                  id="emergency_phone"
                  type="tel"
                  value={formData.emergency_contact_phone}
                  onChange={(e) => handleChange('emergency_contact_phone', e.target.value)}
                  required
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="emergency_relationship">Relationship to {isChaperone ? 'Chaperone' : 'Participant'} *</Label>
              <Input
                id="emergency_relationship"
                value={formData.emergency_contact_relationship}
                onChange={(e) => handleChange('emergency_contact_relationship', e.target.value)}
                placeholder="e.g., Mother, Father, Spouse, Friend"
                required
              />
            </div>
          </CardContent>
        </Card>

        {/* Medical Information */}
        <Card>
          <CardHeader>
            <CardTitle>Medical Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="allergies">Allergies & Food Sensitivities</Label>
              <Textarea
                id="allergies"
                value={formData.medical_info.allergies}
                onChange={(e) => handleChange('medical_info.allergies', e.target.value)}
                placeholder="List any allergies, food sensitivities, or dietary restrictions"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="medications">Current Medications</Label>
              <Textarea
                id="medications"
                value={formData.medical_info.medications}
                onChange={(e) => handleChange('medical_info.medications', e.target.value)}
                placeholder="List all medications, dosages, and timing"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="dietary">Additional Dietary Restrictions</Label>
              <Textarea
                id="dietary"
                value={formData.medical_info.dietary_restrictions}
                onChange={(e) => handleChange('medical_info.dietary_restrictions', e.target.value)}
                placeholder="Any other dietary needs or preferences"
              />
            </div>
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="physician_name">Physician Name</Label>
                <Input
                  id="physician_name"
                  value={formData.medical_info.physician_name}
                  onChange={(e) => handleChange('medical_info.physician_name', e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="physician_phone">Physician Phone</Label>
                <Input
                  id="physician_phone"
                  type="tel"
                  value={formData.medical_info.physician_phone}
                  onChange={(e) => handleChange('medical_info.physician_phone', e.target.value)}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Health Insurance */}
        <Card>
          <CardHeader>
            <CardTitle>Health Insurance Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="insurance_provider">Insurance Provider</Label>
                <Input
                  id="insurance_provider"
                  value={formData.insurance_info.provider}
                  onChange={(e) => handleChange('insurance_info.provider', e.target.value)}
                  placeholder="e.g., Blue Cross Blue Shield"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="policy_number">Policy Number</Label>
                <Input
                  id="policy_number"
                  value={formData.insurance_info.policy_number}
                  onChange={(e) => handleChange('insurance_info.policy_number', e.target.value)}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="group_number">Group Number</Label>
              <Input
                id="group_number"
                value={formData.insurance_info.group_number}
                onChange={(e) => handleChange('insurance_info.group_number', e.target.value)}
              />
            </div>
          </CardContent>
        </Card>

        {/* Permissions & Waivers */}
        <Card>
          <CardHeader>
            <CardTitle>Permissions & Waivers</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-4">
              <div className="flex items-start space-x-2">
                <Checkbox
                  id="photo_release"
                  checked={formData.permissions.photo_release_granted}
                  onCheckedChange={(checked) => handleChange('permissions.photo_release_granted', checked)}
                />
                <div className="space-y-1 leading-none">
                  <Label htmlFor="photo_release" className="text-sm font-medium">
                    Photo/Video Release
                  </Label>
                  <p className="text-xs text-slate-500">
                    I grant permission for photos/videos of the {isChaperone ? 'participant' : 'above-named participant'} to be taken during the event and used for promotional purposes.
                  </p>
                </div>
              </div>

              <div className="flex items-start space-x-2">
                <Checkbox
                  id="medical_treatment"
                  checked={formData.permissions.medical_treatment_authorized}
                  onCheckedChange={(checked) => handleChange('permissions.medical_treatment_authorized', checked)}
                  required
                />
                <div className="space-y-1 leading-none">
                  <Label htmlFor="medical_treatment" className="text-sm font-medium">
                    Medical Treatment Authorization *
                  </Label>
                  <p className="text-xs text-slate-500">
                    I authorize the camp leadership to secure emergency medical treatment for the {isChaperone ? 'participant' : 'above-named participant'} if I cannot be reached immediately. This is required for registration.
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Liability Waiver with Digital Signature */}
        <Card className="border-orange-200 bg-orange-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-orange-800">
              <FileText className="w-5 h-5" />
              Liability Waiver & Release
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="bg-white p-4 rounded border text-sm">
              <p className="font-semibold mb-2">LIABILITY WAIVER AND RELEASE:</p>
              <p className="text-slate-700 leading-relaxed">{defaultWaiverText}</p>
            </div>

            <div className="flex items-start space-x-2">
              <Checkbox
                id="waiver_agreed"
                checked={formData.liability_waiver.waiver_agreed}
                onCheckedChange={(checked) => handleChange('liability_waiver.waiver_agreed', checked)}
                required
              />
              <Label htmlFor="waiver_agreed" className="text-sm font-medium">
                I have read, understood, and agree to the liability waiver and release above. *
              </Label>
            </div>

            {formData.liability_waiver.waiver_agreed && (
              <div className="mt-4 p-4 bg-white rounded border">
                <h4 className="font-semibold mb-4 flex items-center gap-2">
                  <PenTool className="w-4 h-4" />
                  Digital Signature Required
                </h4>
                <DigitalSignature
                  onSignatureChange={handleSignatureChange}
                  signature={formData.liability_waiver.signature}
                  signatoryName={formData.liability_waiver.signatory_name}
                  onSignatoryNameChange={(name) => handleChange('liability_waiver.signatory_name', name)}
                />
                {formData.liability_waiver.signature && (
                  <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded">
                    <p className="text-sm text-green-700">
                      ✓ Waiver signed on {format(new Date(), 'MMMM d, yyyy \'at\' h:mm a')}
                    </p>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Submit */}
        <div className="flex justify-end gap-3 pt-4">
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
          <Button 
            type="submit" 
            disabled={isLoading || !formData.liability_waiver.waiver_agreed || !formData.liability_waiver.signature || !formData.liability_waiver.signatory_name} 
            className="bg-gradient-to-r from-blue-600 to-teal-600"
          >
            {isLoading ? 'Submitting...' : 'Submit Registration'}
          </Button>
        </div>
      </form>
    </div>
  );
}