
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Calendar,
  Clock,
  MapPin,
  Video,
  User,
  ChevronLeft,
  ChevronRight,
  CheckCircle,
  ArrowLeft
} from 'lucide-react';
import { format, addDays, startOfWeek, isSameDay } from 'date-fns';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

export default function PublicSchedulerPreview({ client, pastors, previewConfig }) {
  const [currentStep, setCurrentStep] = useState('select-leader');
  const [selectedPastor, setSelectedPastor] = useState(null);
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedTime, setSelectedTime] = useState('10:00');
  const [currentWeek, setCurrentWeek] = useState(new Date());
  const [formData, setFormData] = useState({
    attendee_name: '',
    attendee_email: '',
    attendee_phone: '',
    meeting_type: 'general',
    format: 'in_person', // Add format selection
    notes: ''
  });

  const config = {
    primary_color: '#3B82F6',
    logo_url: '',
    title: 'Schedule a Meeting',
    description: `Book a meeting with one of our leaders at ${client?.name || 'Church'}.`,
    ...previewConfig
  };

  const mockPastors = pastors.length > 0 ? pastors : [
    {
      id: '1',
      name: 'Pastor John Smith',
      position: 'Senior Pastor',
      bio: 'Leading our church family with over 15 years of ministry experience.',
      photo_url: '',
      specialties: ['Baptism Prep', 'Marriage Counseling', 'Leadership'],
      meeting_settings: {
        meeting_duration: 30,
        available_days: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'],
        office_location: 'Main Office, Room 101',
        allow_in_person: true,
        allow_online: true
      }
    },
    {
      id: '2',
      name: 'Elder Sarah Johnson',
      position: 'Elder',
      bio: 'Passionate about connecting with young people and families.',
      photo_url: '',
      specialties: ['Youth Ministry', 'Family Counseling'],
      meeting_settings: {
        meeting_duration: 30,
        available_days: ['tuesday', 'wednesday', 'thursday', 'saturday'],
        office_location: 'Youth Center',
        allow_in_person: true,
        allow_online: true
      }
    }
  ];

  const getWeekDays = () => {
    const start = startOfWeek(currentWeek, { weekStartsOn: 0 });
    return Array.from({ length: 7 }, (_, i) => addDays(start, i));
  };

  const mockTimeSlots = [
    '9:00 AM', '9:30 AM', '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM',
    '2:00 PM', '2:30 PM', '3:00 PM', '3:30 PM', '4:00 PM', '4:30 PM'
  ];

  return (
    <div className="w-full max-w-6xl mx-auto bg-gradient-to-br from-slate-50 to-slate-100 rounded-lg overflow-hidden" style={{ minHeight: '600px' }}>
      <div className="grid lg:grid-cols-2 gap-8 p-8">
        {/* Left Panel - Info */}
        <div className="space-y-6">
          <div>
            {config.logo_url && (
              <img
                src={config.logo_url}
                alt="Church Logo"
                className="h-12 mb-4 object-contain"
              />
            )}
            <h1 className="text-3xl font-bold text-slate-900 mb-2" style={{ color: config.primary_color }}>
              {config.title}
            </h1>
            <p className="text-slate-600">
              {config.description}
            </p>
          </div>

          {selectedPastor && (
            <Card className="bg-white/80 backdrop-blur-sm">
              <CardContent className="p-6">
                <div className="flex items-start gap-4">
                  {selectedPastor.photo_url ? (
                    <img
                      src={selectedPastor.photo_url}
                      alt={selectedPastor.name}
                      className="w-16 h-16 rounded-full object-cover"
                    />
                  ) : (
                    <div className="w-16 h-16 rounded-full flex items-center justify-center" style={{ background: `linear-gradient(135deg, ${config.primary_color}, #10B981)` }}>
                      <User className="w-8 h-8 text-white" />
                    </div>
                  )}
                  <div className="flex-1">
                    <h3 className="text-xl font-semibold text-slate-900">
                      {selectedPastor.name}
                    </h3>
                    <p className="text-slate-600 mb-2">{selectedPastor.position}</p>
                    {selectedPastor.bio && (
                      <p className="text-sm text-slate-500">{selectedPastor.bio}</p>
                    )}
                    {selectedPastor.specialties && selectedPastor.specialties.length > 0 && (
                      <div className="flex gap-2 mt-3 flex-wrap">
                        {selectedPastor.specialties.map((specialty, index) => (
                          <Badge key={index} variant="secondary" className="text-xs">
                            {specialty}
                          </Badge>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {selectedDate && selectedTime && (
            <Card className="bg-white/80 backdrop-blur-sm">
              <CardContent className="p-6">
                <h3 className="font-semibold text-slate-900 mb-3">Meeting Details</h3>
                <div className="space-y-2">
                  <div className="flex items-center gap-3 text-slate-600">
                    <Calendar className="w-4 h-4" />
                    <span>{format(selectedDate, 'EEEE, MMMM d, yyyy')}</span>
                  </div>
                  <div className="flex items-center gap-3 text-slate-600">
                    <Clock className="w-4 h-4" />
                    <span>{selectedTime}</span>
                    <span className="text-slate-400">(30 minutes)</span>
                  </div>
                  <div className="flex items-center gap-3 text-slate-600">
                    {formData.format === 'in_person' ? <MapPin className="w-4 h-4" /> : <Video className="w-4 h-4" />}
                    <span>
                      {formData.format === 'in_person'
                        ? selectedPastor?.meeting_settings?.office_location || 'In Person'
                        : 'Online Meeting'
                      }
                    </span>
                  </div>
                  {formData.meeting_type !== 'general' && (
                    <div className="flex items-center gap-3 text-slate-600">
                        <User className="w-4 h-4" />
                        <span>Type: {formData.meeting_type.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')}</span>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Right Panel - Scheduling Interface */}
        <div>
          <Card className="bg-white shadow-xl">
            <CardContent className="p-0">
              {currentStep === 'select-leader' && (
                <div className="p-6">
                  <h2 className="text-xl font-semibold text-slate-900 mb-4">
                    Choose a Leader
                  </h2>
                  <div className="space-y-3">
                    {mockPastors.map(pastor => (
                      <button
                        key={pastor.id}
                        onClick={() => {
                          setSelectedPastor(pastor);
                          setCurrentStep('select-date');
                          // Reset format to default or first available based on pastor settings
                          setFormData(prev => ({
                            ...prev,
                            format: pastor?.meeting_settings?.allow_in_person !== false ? 'in_person' : (pastor?.meeting_settings?.allow_online !== false ? 'online' : 'in_person')
                          }));
                        }}
                        className="w-full p-4 text-left border border-slate-200 rounded-lg hover:border-blue-300 hover:bg-blue-50 transition-colors"
                      >
                        <div className="flex items-center gap-3">
                          {pastor.photo_url ? (
                            <img
                              src={pastor.photo_url}
                              alt={pastor.name}
                              className="w-12 h-12 rounded-full object-cover"
                            />
                          ) : (
                            <div className="w-12 h-12 rounded-full flex items-center justify-center" style={{ background: `linear-gradient(135deg, ${config.primary_color}, #10B981)` }}>
                              <User className="w-6 h-6 text-white" />
                            </div>
                          )}
                          <div className="flex-1">
                            <h3 className="font-semibold text-slate-900">{pastor.name}</h3>
                            <p className="text-sm text-slate-600">{pastor.position}</p>
                            {pastor.specialties && pastor.specialties.length > 0 && (
                              <div className="flex gap-1 mt-1 flex-wrap">
                                {pastor.specialties.slice(0, 2).map((specialty, index) => (
                                  <Badge key={index} variant="outline" className="text-xs">
                                    {specialty}
                                  </Badge>
                                ))}
                                {pastor.specialties.length > 2 && (
                                  <Badge variant="outline" className="text-xs">
                                    +{pastor.specialties.length - 2} more
                                  </Badge>
                                )}
                              </div>
                            )}
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {currentStep === 'select-date' && (
                <div className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <Button
                      variant="ghost"
                      onClick={() => setCurrentStep('select-leader')}
                      className="gap-2"
                    >
                      <ArrowLeft className="w-4 h-4" />
                      Back
                    </Button>
                    <h2 className="text-xl font-semibold text-slate-900">
                      Select Date
                    </h2>
                    <div></div>
                  </div>

                  <div className="flex items-center justify-between mb-4">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentWeek(addDays(currentWeek, -7))}
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </Button>
                    <span className="font-medium">
                      {format(getWeekDays()[0], 'MMM d')} - {format(getWeekDays()[6], 'MMM d, yyyy')}
                    </span>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentWeek(addDays(currentWeek, 7))}
                    >
                      <ChevronRight className="w-4 h-4" />
                    </Button>
                  </div>

                  <div className="grid grid-cols-7 gap-2">
                    {getWeekDays().map((date, index) => {
                      const isToday = isSameDay(date, new Date());
                      // Mock availability: check if day of week is available for selectedPastor
                      const dayOfWeek = format(date, 'EEEE').toLowerCase();
                      const isAvailable = selectedPastor?.meeting_settings?.available_days?.includes(dayOfWeek);

                      return (
                        <button
                          key={date.toISOString()}
                          onClick={() => {
                            if (isAvailable) {
                              setSelectedDate(date);
                              setCurrentStep('select-time');
                            }
                          }}
                          disabled={!isAvailable}
                          className={`
                            p-3 text-center rounded-lg border transition-colors
                            ${isAvailable
                              ? 'border-slate-200 hover:border-blue-300 hover:bg-blue-50 cursor-pointer'
                              : 'border-slate-100 bg-slate-50 text-slate-400 cursor-not-allowed'
                            }
                            ${isToday ? 'ring-2 ring-blue-200' : ''}
                            ${isSameDay(date, selectedDate || new Date(0)) ? 'bg-blue-100 border-blue-400' : ''}
                          `}
                        >
                          <div className="text-xs font-medium text-slate-600">
                            {format(date, 'EEE')}
                          </div>
                          <div className="text-lg font-semibold">
                            {format(date, 'd')}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {currentStep === 'select-time' && (
                <div className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <Button
                      variant="ghost"
                      onClick={() => setCurrentStep('select-date')}
                      className="gap-2"
                    >
                      <ArrowLeft className="w-4 h-4" />
                      Back
                    </Button>
                    <h2 className="text-xl font-semibold text-slate-900">
                      Select Time
                    </h2>
                    <div></div>
                  </div>

                  <div className="mb-4 text-center">
                    <p className="text-slate-600">
                      {selectedDate && format(selectedDate, 'EEEE, MMMM d, yyyy')}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-2 max-h-64 overflow-y-auto">
                    {mockTimeSlots.map(time => (
                      <Button
                        key={time}
                        variant="outline"
                        onClick={() => {
                          setSelectedTime(time);
                          setCurrentStep('details');
                        }}
                        className="justify-center"
                      >
                        {time}
                      </Button>
                    ))}
                  </div>
                </div>
              )}

              {currentStep === 'details' && (
                <div className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <Button
                      variant="ghost"
                      onClick={() => setCurrentStep('select-time')}
                      className="gap-2"
                    >
                      <ArrowLeft className="w-4 h-4" />
                      Back
                    </Button>
                    <h2 className="text-xl font-semibold text-slate-900">
                      Your Details
                    </h2>
                    <div></div>
                  </div>

                  <form className="space-y-4">
                    <div>
                      <label htmlFor="attendee_name" className="text-sm font-medium text-slate-700">Full Name *</label>
                      <Input
                        id="attendee_name"
                        placeholder="Enter your name"
                        className="mt-1"
                        value={formData.attendee_name}
                        onChange={(e) => setFormData(prev => ({ ...prev, attendee_name: e.target.value }))}
                      />
                    </div>

                    <div>
                      <label htmlFor="attendee_email" className="text-sm font-medium text-slate-700">Email Address *</label>
                      <Input
                        id="attendee_email"
                        type="email"
                        placeholder="your.email@example.com"
                        className="mt-1"
                        value={formData.attendee_email}
                        onChange={(e) => setFormData(prev => ({ ...prev, attendee_email: e.target.value }))}
                      />
                    </div>

                    <div>
                      <label htmlFor="attendee_phone" className="text-sm font-medium text-slate-700">Phone Number</label>
                      <Input
                        id="attendee_phone"
                        type="tel"
                        placeholder="(555) 123-4567"
                        className="mt-1"
                        value={formData.attendee_phone}
                        onChange={(e) => setFormData(prev => ({ ...prev, attendee_phone: e.target.value }))}
                      />
                    </div>

                    <div>
                      <label htmlFor="meeting_type" className="text-sm font-medium text-slate-700">Meeting Type</label>
                      <Select value={formData.meeting_type} onValueChange={(value) => setFormData(prev => ({ ...prev, meeting_type: value }))}>
                        <SelectTrigger id="meeting_type" className="mt-1">
                          <SelectValue placeholder="Select meeting type" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="general">General Meeting</SelectItem>
                          <SelectItem value="baptism_prep">Baptism Preparation</SelectItem>
                          <SelectItem value="counseling">Counseling</SelectItem>
                          <SelectItem value="membership">Membership</SelectItem>
                          <SelectItem value="prayer">Prayer Request</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <label htmlFor="meeting_format" className="text-sm font-medium text-slate-700">Meeting Format *</label>
                      <Select value={formData.format} onValueChange={(value) => setFormData(prev => ({ ...prev, format: value }))}>
                        <SelectTrigger id="meeting_format" className="mt-1">
                          <SelectValue placeholder="Select format" />
                        </SelectTrigger>
                        <SelectContent>
                          {selectedPastor?.meeting_settings?.allow_in_person !== false && (
                            <SelectItem value="in_person">
                              <div className="flex items-center gap-2">
                                <MapPin className="w-4 h-4" />
                                In Person
                              </div>
                            </SelectItem>
                          )}
                          {selectedPastor?.meeting_settings?.allow_online !== false && (
                            <SelectItem value="online">
                              <div className="flex items-center gap-2">
                                <Video className="w-4 h-4" />
                                Online Meeting
                              </div>
                            </SelectItem>
                          )}
                        </SelectContent>
                      </Select>
                    </div>

                    {formData.format === 'in_person' && (
                      <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
                        <div className="flex items-center gap-2 text-blue-800 text-sm">
                          <MapPin className="w-4 h-4" />
                          <span className="font-medium">Meeting Location:</span>
                        </div>
                        <p className="text-blue-700 text-sm mt-1">
                          {selectedPastor?.meeting_settings?.office_location || 'Office location will be provided in confirmation email'}
                        </p>
                      </div>
                    )}

                    {formData.format === 'online' && (
                      <div className="p-3 bg-green-50 rounded-lg border border-green-200">
                        <div className="flex items-center gap-2 text-green-800 text-sm">
                          <Video className="w-4 h-4" />
                          <span className="font-medium">Online Meeting:</span>
                        </div>
                        <p className="text-green-700 text-sm mt-1">
                          Meeting link will be provided in your confirmation email
                        </p>
                      </div>
                    )}

                    <div>
                      <label htmlFor="additional_notes" className="text-sm font-medium text-slate-700">Additional Notes (Optional)</label>
                      <Input
                        id="additional_notes"
                        placeholder="Anything you'd like the leader to know beforehand?"
                        className="mt-1"
                        value={formData.notes}
                        onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
                      />
                    </div>

                    <Button
                      className="w-full"
                      style={{ backgroundColor: config.primary_color }}
                      onClick={() => setCurrentStep('confirmation')}
                    >
                      Schedule Meeting
                    </Button>
                  </form>
                </div>
              )}

              {currentStep === 'confirmation' && (
                <div className="p-8 text-center">
                  <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
                  <h2 className="text-2xl font-bold text-slate-900 mb-2">
                    Meeting Scheduled!
                  </h2>
                  <p className="text-slate-600 mb-4">
                    Your {formData.format === 'online' ? 'online' : 'in-person'} meeting has been scheduled with {selectedPastor?.name} on{' '}
                    {selectedDate && format(selectedDate, 'EEEE, MMMM d')} at {selectedTime}.
                  </p>
                  <div className="space-y-3 mb-6">
                    <div className="p-3 bg-blue-50 rounded-lg text-sm text-blue-800">
                      📧 Confirmation email sent to {formData.attendee_email}
                    </div>
                    <div className="p-3 bg-green-50 rounded-lg text-sm text-green-800">
                      📅 Calendar invite will be sent shortly
                    </div>
                  </div>
                  <Button
                    onClick={() => {
                      setCurrentStep('select-leader');
                      setSelectedPastor(null);
                      setSelectedDate(null);
                      setSelectedTime('10:00');
                      setFormData({
                        attendee_name: '',
                        attendee_email: '',
                        attendee_phone: '',
                        meeting_type: 'general',
                        format: 'in_person',
                        notes: ''
                      });
                    }}
                    variant="outline"
                  >
                    Schedule Another Meeting
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
