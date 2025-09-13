
import React, { useState, useEffect } from 'react';
import { KidsCheckIn, Client } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { 
  Baby, 
  Plus, 
  Trash2, 
  CheckCircle, 
  User, 
  Phone, 
  AlertTriangle,
  Clock,
  MapPin,
  Upload,
  Camera,
  Loader2
} from 'lucide-react';
import { format } from 'date-fns';

export default function KidsCheckInPage() {
  const [client, setClient] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [securityCode, setSecurityCode] = useState('');
  
  const [formData, setFormData] = useState({
    parent_name: '',
    parent_phone: '',
    parent_email: '',
    parent_picture: '',
    parent_id_picture: '',
    emergency_contact_name: '',
    emergency_contact_phone: '',
    campus: '',
    notes: '',
    children: [
      {
        name: '',
        age: '',
        birthday: '',
        grade: '',
        medical_notes: '',
        room_assignment: ''
      }
    ]
  });

  const [isCheckingPhone, setIsCheckingPhone] = useState(false);

  const urlParams = new URLSearchParams(window.location.search);
  const clientId = urlParams.get('client_id');

  useEffect(() => {
    if (!clientId) {
      setIsLoading(false);
      return;
    }

    const loadClient = async () => {
      try {
        const clientData = await Client.get(clientId);
        setClient(clientData);
        
        // Set default campus if only one exists
        if (clientData.campuses && clientData.campuses.length === 1) {
          setFormData(prev => ({ ...prev, campus: clientData.campuses[0].name }));
        }
      } catch (error) {
        console.error('Failed to load client data:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadClient();
  }, [clientId]);

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    
    // Check for existing parent data when phone number is entered
    if (field === 'parent_phone' && value.length >= 10) {
      checkExistingParent(value);
    }
  };

  const checkExistingParent = async (phoneNumber) => {
    if (!clientId) return;
    
    setIsCheckingPhone(true);
    try {
      // Look for previous check-ins with this phone number
      const existingCheckIns = await KidsCheckIn.filter({ 
        client_id: clientId, 
        parent_phone: phoneNumber 
      }, '-check_in_date', 1);
      
      if (existingCheckIns.length > 0) {
        const lastCheckIn = existingCheckIns[0];
        // Auto-populate parent information
        setFormData(prev => ({
          ...prev,
          parent_name: lastCheckIn.parent_name || prev.parent_name,
          parent_email: lastCheckIn.parent_email || prev.parent_email,
          parent_picture: lastCheckIn.parent_picture || prev.parent_picture,
          parent_id_picture: lastCheckIn.parent_id_picture || prev.parent_id_picture,
          emergency_contact_name: lastCheckIn.emergency_contact_name || prev.emergency_contact_name,
          emergency_contact_phone: lastCheckIn.emergency_contact_phone || prev.emergency_contact_phone,
          campus: lastCheckIn.campus || prev.campus
        }));
      }
    } catch (error) {
      console.error('Failed to check existing parent data:', error);
    } finally {
      setIsCheckingPhone(false);
    }
  };

  const handleChildChange = (index, field, value) => {
    setFormData(prev => ({
      ...prev,
      children: prev.children.map((child, i) => 
        i === index ? { ...child, [field]: value } : child
      )
    }));
  };

  const addChild = () => {
    setFormData(prev => ({
      ...prev,
      children: [...prev.children, {
        name: '',
        age: '',
        birthday: '',
        grade: '',
        medical_notes: '',
        room_assignment: ''
      }]
    }));
  };

  const removeChild = (index) => {
    if (formData.children.length > 1) {
      setFormData(prev => ({
        ...prev,
        children: prev.children.filter((_, i) => i !== index)
      }));
    }
  };

  const generateSecurityCode = () => {
    return Math.floor(1000 + Math.random() * 9000).toString();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      const code = generateSecurityCode();
      
      // Auto-assign rooms if enabled
      const childrenWithRooms = formData.children.map(child => {
        let room_assignment = child.room_assignment;
        
        // Auto-assign room based on age if not manually set
        if (!room_assignment && client.kids_checkin_config?.available_rooms) {
          const rooms = client.kids_checkin_config.available_rooms;
          const childAge = parseInt(child.age) || 0;
          
          // Simple age-based assignment logic
          const nursery = rooms.find(r => r.name.toLowerCase().includes('nursery'));
          const preschool = rooms.find(r => r.name.toLowerCase().includes('preschool'));
          const elementary = rooms.find(r => r.name.toLowerCase().includes('elementary'));
          
          if (childAge >= 0 && childAge <= 2 && nursery) {
            room_assignment = nursery.name;
          } else if (childAge >= 3 && childAge <= 5 && preschool) {
            room_assignment = preschool.name;
          } else if (childAge >= 6 && childAge <= 12 && elementary) {
            room_assignment = elementary.name;
          } else if (rooms.length > 0) {
            room_assignment = rooms[0].name; // Default to first room if no specific age match
          }
        }
        
        return {
          ...child,
          age: parseInt(child.age) || 0,
          checked_out: false,
          room_assignment
        };
      });
      
      const checkInData = {
        client_id: clientId,
        check_in_date: format(new Date(), 'yyyy-MM-dd'),
        campus: formData.campus,
        security_code: code,
        parent_name: formData.parent_name,
        parent_phone: formData.parent_phone,
        parent_email: formData.parent_email,
        parent_picture: formData.parent_picture,
        parent_id_picture: formData.parent_id_picture,
        emergency_contact_name: formData.emergency_contact_name,
        emergency_contact_phone: formData.emergency_contact_phone,
        children: childrenWithRooms,
        notes: formData.notes,
        status: 'active'
      };

      const newCheckIn = await KidsCheckIn.create(checkInData);
      
      // Send confirmation email if enabled
      if (config.send_confirmation_email && formData.parent_email) {
        try {
          const { sendCheckInNotification } = await import('@/api/functions');
          await sendCheckInNotification({
            checkInId: newCheckIn.id,
            notificationType: 'check_in_confirmation'
          });
        } catch (emailError) {
          console.error('Failed to send confirmation email:', emailError);
          // Don't fail the whole process if email fails
        }
      }
      
      setSecurityCode(code);
      setIsSuccess(true);
    } catch (error) {
      console.error('Failed to check in:', error);
      alert('Failed to check in. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const config = client?.kids_checkin_config || {};

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-slate-600">Loading check-in form...</p>
        </div>
      </div>
    );
  }

  if (!client) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-red-50 to-pink-100">
        <Card className="w-full max-w-md">
          <CardContent className="p-8 text-center">
            <AlertTriangle className="w-12 h-12 text-red-500 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-red-800 mb-2">Invalid Link</h2>
            <p className="text-red-600">This check-in link is not valid. Please contact your church for the correct link.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (isSuccess) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-100 flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-8 h-8 text-green-600" />
            </div>
            <CardTitle className="text-2xl text-green-800">Check-in Complete!</CardTitle>
          </CardHeader>
          <CardContent className="text-center space-y-4">
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <p className="text-green-800 font-medium mb-2">Your Security Code:</p>
              <div className="text-4xl font-bold text-green-900 tracking-widest">
                {securityCode}
              </div>
              <p className="text-sm text-green-700 mt-2">
                Please keep this code safe. You'll need it to pick up your children.
              </p>
            </div>
            
            <div className="space-y-2 text-sm text-slate-600">
              <p><strong>Parent:</strong> {formData.parent_name}</p>
              <p><strong>Campus:</strong> {formData.campus}</p>
              <p><strong>Children:</strong> {formData.children.map(child => child.name).join(', ')}</p>
              <p><strong>Check-in Time:</strong> {format(new Date(), 'h:mm a')}</p>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <p className="text-blue-800 text-sm">
                {config.success_message || 'Your children are now checked in! Have a great service!'}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <Card className="mb-6">
          <CardHeader className="text-center">
            {config.logo_url && (
              <img src={config.logo_url} alt="Church Logo" className="h-16 mx-auto mb-4" />
            )}
            <CardTitle className="text-2xl text-slate-800">
              {config.title || 'Kids Ministry Check-in'}
            </CardTitle>
            <p className="text-slate-600 mt-2">
              {config.description || 'Welcome! Please check in your children for a safe and fun experience.'}
            </p>
          </CardHeader>
        </Card>

        {/* Form */}
        <Card>
          <CardContent className="p-6">
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Parent Information */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
                  <User className="w-5 h-5" />
                  Parent/Guardian Information
                </h3>
                
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="parent_name">Full Name *</Label>
                    <Input
                      id="parent_name"
                      required
                      value={formData.parent_name}
                      onChange={(e) => handleInputChange('parent_name', e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="parent_phone">Phone Number *</Label>
                    <div className="relative">
                      <Input
                        id="parent_phone"
                        type="tel"
                        required
                        value={formData.parent_phone}
                        onChange={(e) => handleInputChange('parent_phone', e.target.value)}
                      />
                      {isCheckingPhone && (
                        <Loader2 className="absolute right-3 top-3 h-4 w-4 animate-spin text-blue-500" />
                      )}
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="parent_email">Email Address</Label>
                  <Input
                    id="parent_email"
                    type="email"
                    value={formData.parent_email}
                    onChange={(e) => handleInputChange('parent_email', e.target.value)}
                  />
                </div>

                {/* Parent Picture Upload */}
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="parent_picture">Parent Picture</Label>
                    <div className="flex items-center gap-2">
                      <Input
                        id="parent_picture"
                        type="file"
                        accept="image/*"
                        onChange={(e) => {
                          const file = e.target.files[0];
                          if (file) {
                            // In a real app, you'd upload this file and get a URL back
                            handleInputChange('parent_picture', URL.createObjectURL(file));
                          }
                        }}
                        className="hidden"
                      />
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => document.getElementById('parent_picture').click()}
                        className="w-full gap-2"
                      >
                        <Camera className="w-4 h-4" />
                        Upload Parent Photo
                      </Button>
                    </div>
                    {formData.parent_picture && (
                      <img src={formData.parent_picture} alt="Parent" className="w-20 h-20 object-cover rounded-lg border" />
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="parent_id_picture">Parent ID Picture</Label>
                    <div className="flex items-center gap-2">
                      <Input
                        id="parent_id_picture"
                        type="file"
                        accept="image/*"
                        onChange={(e) => {
                          const file = e.target.files[0];
                          if (file) {
                            // In a real app, you'd upload this file and get a URL back
                            handleInputChange('parent_id_picture', URL.createObjectURL(file));
                          }
                        }}
                        className="hidden"
                      />
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => document.getElementById('parent_id_picture').click()}
                        className="w-full gap-2"
                      >
                        <Upload className="w-4 h-4" />
                        Upload ID Photo
                      </Button>
                    </div>
                    {formData.parent_id_picture && (
                      <img src={formData.parent_id_picture} alt="Parent ID" className="w-20 h-20 object-cover rounded-lg border" />
                    )}
                  </div>
                </div>

                {/* Campus Selection */}
                {client.campuses && client.campuses.length > 1 && (
                  <div className="space-y-2">
                    <Label htmlFor="campus">Campus *</Label>
                    <Select value={formData.campus} onValueChange={(value) => handleInputChange('campus', value)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select campus" />
                      </SelectTrigger>
                      <SelectContent>
                        {client.campuses.map((campus, index) => (
                          <SelectItem key={index} value={campus.name}>
                            <div className="flex items-center gap-2">
                              <MapPin className="w-4 h-4" />
                              {campus.name}
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}
              </div>

              {/* Emergency Contact */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
                  <Phone className="w-5 h-5" />
                  Emergency Contact
                </h3>
                
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="emergency_name">Emergency Contact Name *</Label>
                    <Input
                      id="emergency_name"
                      required
                      value={formData.emergency_contact_name}
                      onChange={(e) => handleInputChange('emergency_contact_name', e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="emergency_phone">Emergency Contact Phone *</Label>
                    <Input
                      id="emergency_phone"
                      type="tel"
                      required
                      value={formData.emergency_contact_phone}
                      onChange={(e) => handleInputChange('emergency_contact_phone', e.target.value)}
                    />
                  </div>
                </div>
              </div>

              {/* Children */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-slate-800 flex items-center gap-2">
                    <Baby className="w-5 h-5" />
                    Children
                  </h3>
                  <Button type="button" onClick={addChild} variant="outline" size="sm" className="gap-2">
                    <Plus className="w-4 h-4" />
                    Add Child
                  </Button>
                </div>

                {formData.children.map((child, index) => (
                  <Card key={index} className="bg-slate-50 border-slate-200">
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between mb-3">
                        <Badge variant="secondary">Child {index + 1}</Badge>
                        {formData.children.length > 1 && (
                          <Button
                            type="button"
                            onClick={() => removeChild(index)}
                            variant="ghost"
                            size="sm"
                            className="text-red-600 hover:text-red-700"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        )}
                      </div>

                      <div className="grid md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label>Child's Name *</Label>
                          <Input
                            required
                            value={child.name}
                            onChange={(e) => handleChildChange(index, 'name', e.target.value)}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Age *</Label>
                          <Input
                            type="number"
                            required
                            min="0"
                            max="18"
                            value={child.age}
                            onChange={(e) => handleChildChange(index, 'age', e.target.value)}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Birthday</Label>
                          <Input
                            type="date"
                            value={child.birthday}
                            onChange={(e) => handleChildChange(index, 'birthday', e.target.value)}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Grade/Class</Label>
                          <Input
                            value={child.grade}
                            onChange={(e) => handleChildChange(index, 'grade', e.target.value)}
                            placeholder="e.g., Kindergarten, 3rd Grade"
                          />
                        </div>
                      </div>

                      <div className="mt-4 space-y-2">
                        <Label>Medical Notes / Allergies</Label>
                        <Textarea
                          value={child.medical_notes}
                          onChange={(e) => handleChildChange(index, 'medical_notes', e.target.value)}
                          placeholder="Any allergies, medical conditions, or special instructions..."
                          rows={2}
                        />
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {/* Additional Notes */}
              <div className="space-y-2">
                <Label htmlFor="notes">Additional Notes</Label>
                <Textarea
                  id="notes"
                  value={formData.notes}
                  onChange={(e) => handleInputChange('notes', e.target.value)}
                  placeholder="Any additional information or special instructions..."
                  rows={3}
                />
              </div>

              {/* Submit */}
              <Button
                type="submit"
                disabled={isSubmitting}
                className="w-full h-12 text-lg bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
              >
                {isSubmitting ? (
                  <div className="flex items-center gap-2">
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                    Checking In...
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-5 h-5" />
                    Complete Check-in
                  </div>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
