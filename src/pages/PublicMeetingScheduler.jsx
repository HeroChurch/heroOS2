import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  Calendar, 
  Clock, 
  MapPin, 
  Video, 
  User, 
  Mail, 
  Phone, 
  ChevronLeft, 
  ChevronRight,
  CheckCircle,
  ArrowLeft,
  CalendarPlus,
  Copy,
  ExternalLink
} from 'lucide-react';
import { format, addDays, startOfWeek, isSameDay, addMinutes, parse, isAfter, isBefore, isSameMonth } from 'date-fns';
import { toast } from 'sonner';

const STEP_SELECT_PASTOR = 'select-pastor';
const STEP_SELECT_DATE = 'select-date';
const STEP_SELECT_TIME = 'select-time';
const STEP_MEETING_DETAILS = 'meeting-details';
const STEP_CONFIRMATION = 'confirmation';

export default function PublicMeetingScheduler() {
  const [isLoading, setIsLoading] = useState(true);
  const [currentStep, setCurrentStep] = useState(STEP_SELECT_PASTOR);
  const [selectedPastor, setSelectedPastor] = useState(null);
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedTime, setSelectedTime] = useState(null);
  const [availableSlots, setAvailableSlots] = useState([]);
  const [currentWeek, setCurrentWeek] = useState(new Date());
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [pastors, setPastors] = useState([]);
  const [formData, setFormData] = useState({
    attendee_name: '',
    attendee_email: '',
    attendee_phone: '',
    meeting_type: 'general',
    format: 'in_person',
    notes: ''
  });
  const [confirmedMeeting, setConfirmedMeeting] = useState(null);

  // Demo church configuration
  const churchConfig = {
    name: 'Grace Community Church',
    primary_color: '#3B82F6',
    logo_url: '', // Optional logo
    title: 'Schedule a Meeting',
    description: 'Book a meeting with one of our pastors. We\'re here to support you in your spiritual journey.'
  };

  // Demo pastors data
  useEffect(() => {
    const loadData = async () => {
      try {
        // Simulate loading
        await new Promise(resolve => setTimeout(resolve, 1200));
        
        const demoPastors = [
          {
            id: 'pastor_1',
            name: 'Pastor John Smith',
            position: 'Senior Pastor',
            email: 'john.smith@gracechurch.com',
            phone: '(555) 123-4567',
            bio: 'Pastor John has been serving at Grace Community for over 15 years, bringing wisdom and compassion to pastoral care.',
            photo_url: '', // Optional photo
            specialties: ['Marriage Counseling', 'Leadership', 'Biblical Teaching', 'Crisis Support'],
            meeting_settings: {
              meeting_duration: 60,
              buffer_time: 15,
              office_location: 'Church Office - Room 101',
              available_days: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'],
              available_times: {
                monday: { start: '09:00', end: '17:00' },
                tuesday: { start: '09:00', end: '17:00' },
                wednesday: { start: '10:00', end: '16:00' },
                thursday: { start: '09:00', end: '17:00' },
                friday: { start: '09:00', end: '15:00' }
              }
            }
          },
          {
            id: 'pastor_2',
            name: 'Pastor Sarah Johnson',
            position: 'Associate Pastor',
            email: 'sarah.johnson@gracechurch.com',
            phone: '(555) 234-5678',
            bio: 'Pastor Sarah specializes in family ministry and has a heart for helping people through life transitions.',
            photo_url: '',
            specialties: ['Family Counseling', 'Youth Ministry', 'Women\'s Ministry', 'Grief Support'],
            meeting_settings: {
              meeting_duration: 45,
              buffer_time: 15,
              office_location: 'Church Office - Room 102',
              available_days: ['monday', 'tuesday', 'wednesday', 'thursday', 'saturday'],
              available_times: {
                monday: { start: '08:00', end: '16:00' },
                tuesday: { start: '08:00', end: '16:00' },
                wednesday: { start: '09:00', end: '17:00' },
                thursday: { start: '08:00', end: '16:00' },
                saturday: { start: '09:00', end: '13:00' }
              }
            }
          },
          {
            id: 'pastor_3',
            name: 'Pastor Michael Davis',
            position: 'Youth Pastor',
            email: 'michael.davis@gracechurch.com',
            phone: '(555) 345-6789',
            bio: 'Pastor Michael is passionate about connecting with young people and helping them discover their purpose.',
            photo_url: '',
            specialties: ['Youth Counseling', 'Career Guidance', 'College Ministry', 'Sports Ministry'],
            meeting_settings: {
              meeting_duration: 45,
              buffer_time: 15,
              office_location: 'Youth Center - Main Office',
              available_days: ['tuesday', 'wednesday', 'thursday', 'friday', 'saturday'],
              available_times: {
                tuesday: { start: '10:00', end: '18:00' },
                wednesday: { start: '09:00', end: '17:00' },
                thursday: { start: '10:00', end: '18:00' },
                friday: { start: '09:00', end: '15:00' },
                saturday: { start: '09:00', end: '15:00' }
              }
            }
          }
        ];
        
        setPastors(demoPastors);
      } catch (error) {
        console.error('Failed to load data:', error);
        toast.error('Failed to load pastors');
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
  }, []);

  useEffect(() => {
    if (selectedPastor && selectedDate) {
      generateAvailableSlots();
    }
  }, [selectedPastor, selectedDate]);

  const generateAvailableSlots = async () => {
    if (!selectedPastor || !selectedDate) return;

    const dayOfWeek = format(selectedDate, 'EEEE').toLowerCase();
    const settings = selectedPastor.meeting_settings;
    
    if (!settings.available_days?.includes(dayOfWeek)) {
      setAvailableSlots([]);
      return;
    }

    const dayTimes = settings.available_times?.[dayOfWeek];
    if (!dayTimes?.start || !dayTimes?.end) {
      setAvailableSlots([]);
      return;
    }

    try {
      // Simulate existing meetings (demo data)
      const existingMeetings = [
        { 
          meeting_time: '10:00', 
          duration: 60,
          meeting_date: format(selectedDate, 'yyyy-MM-dd'),
          pastor_id: selectedPastor.id
        },
        { 
          meeting_time: '14:00', 
          duration: 45,
          meeting_date: format(selectedDate, 'yyyy-MM-dd'),
          pastor_id: selectedPastor.id
        }
      ];

      const slots = [];
      const startTime = parse(dayTimes.start, 'HH:mm', selectedDate);
      const endTime = parse(dayTimes.end, 'HH:mm', selectedDate);
      const duration = settings.meeting_duration || 30;
      const buffer = settings.buffer_time || 15;

      let currentSlot = startTime;
      while (isBefore(addMinutes(currentSlot, duration), endTime)) {
        const slotTime = format(currentSlot, 'HH:mm');
        const slotEnd = addMinutes(currentSlot, duration);
        
        // Check if slot conflicts with existing meetings
        const hasConflict = existingMeetings.some(meeting => {
          if (meeting.meeting_date !== format(selectedDate, 'yyyy-MM-dd') || meeting.pastor_id !== selectedPastor.id) {
            return false;
          }
          const meetingStart = parse(meeting.meeting_time, 'HH:mm', selectedDate);
          const meetingEnd = addMinutes(meetingStart, meeting.duration || 30);
          return (
            (isAfter(currentSlot, meetingStart) && isBefore(currentSlot, meetingEnd)) ||
            (isAfter(slotEnd, meetingStart) && isBefore(slotEnd, meetingEnd)) ||
            (isBefore(currentSlot, meetingStart) && isAfter(slotEnd, meetingEnd))
          );
        });

        if (!hasConflict) {
          slots.push({
            time: slotTime,
            display: format(currentSlot, 'h:mm a')
          });
        }

        currentSlot = addMinutes(currentSlot, duration + buffer);
      }

      setAvailableSlots(slots);
    } catch (error) {
      console.error('Error generating slots:', error);
      setAvailableSlots([]);
    }
  };

  const generateCalendarLinks = (meeting) => {
    const startDate = new Date(`${meeting.meeting_date}T${meeting.meeting_time}`);
    const endDate = addMinutes(startDate, meeting.duration || 30);
    
    const formatDateTime = (date) => date.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
    
    const title = encodeURIComponent(`Meeting with ${selectedPastor.name}`);
    const description = encodeURIComponent(
      `Meeting Type: ${meeting.meeting_type.replace('_', ' ')}\n` +
      `Format: ${meeting.format === 'online' ? 'Online Meeting' : 'In Person'}\n` +
      (meeting.format === 'in_person' ? `Location: ${selectedPastor.meeting_settings?.office_location || 'TBD'}\n` : '') +
      (meeting.notes ? `Notes: ${meeting.notes}\n` : '') +
      `\nScheduled via ${churchConfig.name}`
    );
    
    const location = encodeURIComponent(
      meeting.format === 'online' 
        ? 'Online Meeting (link will be provided)' 
        : selectedPastor.meeting_settings?.office_location || 'TBD'
    );

    const googleUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&dates=${formatDateTime(startDate)}/${formatDateTime(endDate)}&details=${description}&location=${location}`;
    
    const appleUrl = `data:text/calendar;charset=utf8,BEGIN:VCALENDAR
VERSION:2.0
BEGIN:VEVENT
URL:${window.location.href}
DTSTART:${formatDateTime(startDate)}
DTEND:${formatDateTime(endDate)}
SUMMARY:${decodeURIComponent(title)}
DESCRIPTION:${decodeURIComponent(description)}
LOCATION:${decodeURIComponent(location)}
END:VEVENT
END:VCALENDAR`;

    return { googleUrl, appleUrl };
  };

  const handleSubmit = async () => {
    if (!formData.attendee_name || !formData.attendee_email || !selectedPastor || !selectedDate || !selectedTime) {
      toast.error('Please fill in all required fields');
      return;
    }

    setIsSubmitting(true);
    try {
      // Simulate meeting creation
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      const meetingData = {
        id: `meeting_${Date.now()}`,
        pastor_id: selectedPastor.id,
        pastor_name: selectedPastor.name,
        attendee_name: formData.attendee_name,
        attendee_email: formData.attendee_email,
        attendee_phone: formData.attendee_phone,
        meeting_type: formData.meeting_type,
        meeting_date: format(selectedDate, 'yyyy-MM-dd'),
        meeting_time: selectedTime,
        duration: selectedPastor.meeting_settings?.meeting_duration || 30,
        format: formData.format,
        location: formData.format === 'in_person' ? selectedPastor.meeting_settings?.office_location : null,
        notes: formData.notes,
        status: 'scheduled',
        created_at: new Date().toISOString()
      };

      setConfirmedMeeting(meetingData);
      setCurrentStep(STEP_CONFIRMATION);
      toast.success('Meeting scheduled successfully!');
    } catch (error) {
      console.error('Failed to create meeting:', error);
      toast.error('Failed to schedule meeting. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const getWeekDays = () => {
    const start = startOfWeek(currentWeek, { weekStartsOn: 0 });
    return Array.from({ length: 7 }, (_, i) => addDays(start, i));
  };

  const goToPreviousWeek = () => {
    setCurrentWeek(prev => addDays(prev, -7));
  };

  const goToNextWeek = () => {
    setCurrentWeek(prev => addDays(prev, 7));
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    toast.success('Copied to clipboard');
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-slate-600">Loading scheduling system...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="max-w-6xl mx-auto p-6">
        <div className="grid lg:grid-cols-2 gap-8">
          {/* Left Panel - Church Info */}
          <div className="space-y-6">
            <div>
              {churchConfig.logo_url && (
                <img 
                  src={churchConfig.logo_url} 
                  alt={`${churchConfig.name} Logo`} 
                  className="h-16 mb-6 object-contain"
                />
              )}
              <h1 className="text-4xl font-bold mb-4" style={{ color: churchConfig.primary_color }}>
                {churchConfig.title}
              </h1>
              <p className="text-xl text-slate-600 mb-6">
                {churchConfig.description}
              </p>
            </div>

            {selectedPastor && (
              <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg">
                <CardContent className="p-6">
                  <div className="flex items-start gap-4">
                    {selectedPastor.photo_url ? (
                      <img 
                        src={selectedPastor.photo_url} 
                        alt={selectedPastor.name}
                        className="w-20 h-20 rounded-full object-cover"
                      />
                    ) : (
                      <div className="w-20 h-20 rounded-full flex items-center justify-center" style={{ background: `linear-gradient(135deg, ${churchConfig.primary_color}, #10B981)` }}>
                        <User className="w-10 h-10 text-white" />
                      </div>
                    )}
                    <div className="flex-1">
                      <h3 className="text-2xl font-semibold text-slate-900 mb-1">
                        {selectedPastor.name}
                      </h3>
                      <p className="text-slate-600 mb-3">{selectedPastor.position}</p>
                      {selectedPastor.bio && (
                        <p className="text-slate-500 text-sm mb-3">{selectedPastor.bio}</p>
                      )}
                      {selectedPastor.specialties && selectedPastor.specialties.length > 0 && (
                        <div className="flex gap-2 flex-wrap">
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
              <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg">
                <CardContent className="p-6">
                  <h3 className="font-semibold text-slate-900 mb-4 flex items-center gap-2">
                    <Calendar className="w-5 h-5" />
                    Meeting Summary
                  </h3>
                  <div className="space-y-3">
                    <div className="flex items-center gap-3 text-slate-700">
                      <Calendar className="w-4 h-4 text-slate-500" />
                      <span>{format(selectedDate, 'EEEE, MMMM d, yyyy')}</span>
                    </div>
                    <div className="flex items-center gap-3 text-slate-700">
                      <Clock className="w-4 h-4 text-slate-500" />
                      <span>{format(parse(selectedTime, 'HH:mm', new Date()), 'h:mm a')}</span>
                      <span className="text-slate-500">({selectedPastor?.meeting_settings?.meeting_duration || 30} minutes)</span>
                    </div>
                    <div className="flex items-center gap-3 text-slate-700">
                      {formData.format === 'online' ? (
                        <>
                          <Video className="w-4 h-4 text-slate-500" />
                          <span>Online Meeting</span>
                        </>
                      ) : (
                        <>
                          <MapPin className="w-4 h-4 text-slate-500" />
                          <span>{selectedPastor?.meeting_settings?.office_location || 'In Person'}</span>
                        </>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Right Panel - Scheduling Interface */}
          <div>
            <Card className="bg-white shadow-2xl border-0">
              <CardContent className="p-0">
                {/* Step 1: Select Pastor */}
                {currentStep === STEP_SELECT_PASTOR && (
                  <div className="p-8">
                    <h2 className="text-2xl font-semibold text-slate-900 mb-6">
                      Choose a Pastor
                    </h2>
                    {pastors.length > 0 ? (
                      <div className="space-y-4">
                        {pastors.map(pastor => (
                          <button
                            key={pastor.id}
                            onClick={() => {
                              setSelectedPastor(pastor);
                              setCurrentStep(STEP_SELECT_DATE);
                            }}
                            className="w-full p-4 text-left border-2 border-slate-200 rounded-xl hover:border-blue-300 hover:bg-blue-50 transition-all duration-200"
                          >
                            <div className="flex items-center gap-4">
                              {pastor.photo_url ? (
                                <img 
                                  src={pastor.photo_url} 
                                  alt={pastor.name}
                                  className="w-16 h-16 rounded-full object-cover"
                                />
                              ) : (
                                <div className="w-16 h-16 rounded-full flex items-center justify-center" style={{ background: `linear-gradient(135deg, ${churchConfig.primary_color}, #10B981)` }}>
                                  <User className="w-8 h-8 text-white" />
                                </div>
                              )}
                              <div className="flex-1">
                                <h3 className="font-semibold text-slate-900 text-lg">{pastor.name}</h3>
                                <p className="text-slate-600">{pastor.position}</p>
                                {pastor.specialties && pastor.specialties.length > 0 && (
                                  <div className="flex gap-2 mt-2 flex-wrap">
                                    {pastor.specialties.slice(0, 3).map((specialty, index) => (
                                      <Badge key={index} variant="outline" className="text-xs">
                                        {specialty}
                                      </Badge>
                                    ))}
                                    {pastor.specialties.length > 3 && (
                                      <Badge variant="outline" className="text-xs">
                                        +{pastor.specialties.length - 3} more
                                      </Badge>
                                    )}
                                  </div>
                                )}
                              </div>
                            </div>
                          </button>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-12">
                        <User className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                        <h3 className="text-lg font-medium text-slate-900 mb-2">No Pastors Available</h3>
                        <p className="text-slate-500">
                          There are currently no pastors available for scheduling.
                        </p>
                      </div>
                    )}
                  </div>
                )}

                {/* Step 2: Select Date */}
                {currentStep === STEP_SELECT_DATE && (
                  <div className="p-8">
                    <div className="flex items-center justify-between mb-6">
                      <Button 
                        variant="ghost" 
                        onClick={() => setCurrentStep(STEP_SELECT_PASTOR)}
                        className="gap-2"
                      >
                        <ArrowLeft className="w-4 h-4" />
                        Back
                      </Button>
                      <h2 className="text-2xl font-semibold text-slate-900">
                        Select Date
                      </h2>
                      <div></div>
                    </div>

                    <div className="mb-6">
                      <div className="flex items-center justify-between mb-4">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={goToPreviousWeek}
                        >
                          <ChevronLeft className="w-4 h-4" />
                        </Button>
                        <h3 className="font-semibold text-lg">
                          {format(currentWeek, 'MMMM yyyy')}
                        </h3>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={goToNextWeek}
                        >
                          <ChevronRight className="w-4 h-4" />
                        </Button>
                      </div>

                      <div className="grid grid-cols-7 gap-2">
                        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                          <div key={day} className="text-center text-sm font-medium text-slate-600 py-2">
                            {day}
                          </div>
                        ))}
                        {getWeekDays().map(date => {
                          const isToday = isSameDay(date, new Date());
                          const isPast = date < new Date().setHours(0, 0, 0, 0);
                          const dayOfWeek = format(date, 'EEEE').toLowerCase();
                          const isAvailable = selectedPastor?.meeting_settings?.available_days?.includes(dayOfWeek);
                          const isSelected = selectedDate && isSameDay(date, selectedDate);

                          return (
                            <button
                              key={date.toISOString()}
                              onClick={() => {
                                if (!isPast && isAvailable) {
                                  setSelectedDate(date);
                                  setCurrentStep(STEP_SELECT_TIME);
                                }
                              }}
                              disabled={isPast || !isAvailable}
                              className={`
                                p-3 text-sm rounded-lg border-2 transition-all duration-200
                                ${isSelected 
                                  ? 'border-blue-500 bg-blue-50 text-blue-900 font-semibold' 
                                  : isPast || !isAvailable
                                  ? 'border-slate-200 text-slate-400 cursor-not-allowed'
                                  : 'border-slate-200 hover:border-blue-300 hover:bg-blue-50'
                                }
                                ${isToday && !isSelected ? 'ring-2 ring-blue-200' : ''}
                              `}
                            >
                              <div className="font-medium">{format(date, 'd')}</div>
                              {isAvailable && !isPast && (
                                <div className="text-xs text-green-600 mt-1">Available</div>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}

                {/* Step 3: Select Time */}
                {currentStep === STEP_SELECT_TIME && (
                  <div className="p-8">
                    <div className="flex items-center justify-between mb-6">
                      <Button 
                        variant="ghost" 
                        onClick={() => setCurrentStep(STEP_SELECT_DATE)}
                        className="gap-2"
                      >
                        <ArrowLeft className="w-4 h-4" />
                        Back
                      </Button>
                      <h2 className="text-2xl font-semibold text-slate-900">
                        Select Time
                      </h2>
                      <div></div>
                    </div>

                    <div className="mb-4">
                      <p className="text-center text-slate-600">
                        {format(selectedDate, 'EEEE, MMMM d, yyyy')}
                      </p>
                    </div>

                    {availableSlots.length > 0 ? (
                      <div className="grid grid-cols-3 gap-3 max-h-96 overflow-y-auto">
                        {availableSlots.map(slot => (
                          <button
                            key={slot.time}
                            onClick={() => {
                              setSelectedTime(slot.time);
                              setCurrentStep(STEP_MEETING_DETAILS);
                            }}
                            className="p-3 text-center border-2 border-slate-200 rounded-lg hover:border-blue-300 hover:bg-blue-50 transition-all duration-200"
                          >
                            <div className="font-medium text-slate-900">{slot.display}</div>
                          </button>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-12">
                        <Clock className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                        <h3 className="text-lg font-medium text-slate-900 mb-2">No Times Available</h3>
                        <p className="text-slate-500">
                          There are no available time slots for this date. Please select a different date.
                        </p>
                      </div>
                    )}
                  </div>
                )}

                {/* Step 4: Meeting Details */}
                {currentStep === STEP_MEETING_DETAILS && (
                  <div className="p-8">
                    <div className="flex items-center justify-between mb-6">
                      <Button 
                        variant="ghost" 
                        onClick={() => setCurrentStep(STEP_SELECT_TIME)}
                        className="gap-2"
                      >
                        <ArrowLeft className="w-4 h-4" />
                        Back
                      </Button>
                      <h2 className="text-2xl font-semibold text-slate-900">
                        Your Details
                      </h2>
                      <div></div>
                    </div>

                    <div className="space-y-6">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="name">Full Name *</Label>
                          <Input
                            id="name"
                            value={formData.attendee_name}
                            onChange={(e) => setFormData(prev => ({ ...prev, attendee_name: e.target.value }))}
                            placeholder="Your full name"
                            required
                          />
                        </div>
                        <div>
                          <Label htmlFor="email">Email Address *</Label>
                          <Input
                            id="email"
                            type="email"
                            value={formData.attendee_email}
                            onChange={(e) => setFormData(prev => ({ ...prev, attendee_email: e.target.value }))}
                            placeholder="your.email@example.com"
                            required
                          />
                        </div>
                      </div>

                      <div>
                        <Label htmlFor="phone">Phone Number (Optional)</Label>
                        <Input
                          id="phone"
                          value={formData.attendee_phone}
                          onChange={(e) => setFormData(prev => ({ ...prev, attendee_phone: e.target.value }))}
                          placeholder="(555) 123-4567"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="type">Meeting Type</Label>
                          <Select 
                            value={formData.meeting_type} 
                            onValueChange={(value) => setFormData(prev => ({ ...prev, meeting_type: value }))}
                          >
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="general">General Meeting</SelectItem>
                              <SelectItem value="counseling">Counseling</SelectItem>
                              <SelectItem value="prayer">Prayer Request</SelectItem>
                              <SelectItem value="baptism">Baptism Discussion</SelectItem>
                              <SelectItem value="membership">Membership</SelectItem>
                              <SelectItem value="other">Other</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div>
                          <Label htmlFor="format">Meeting Format</Label>
                          <Select 
                            value={formData.format} 
                            onValueChange={(value) => setFormData(prev => ({ ...prev, format: value }))}
                          >
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="in_person">In Person</SelectItem>
                              <SelectItem value="online">Online (Video Call)</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>

                      <div>
                        <Label htmlFor="notes">Additional Notes (Optional)</Label>
                        <Textarea
                          id="notes"
                          value={formData.notes}
                          onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
                          placeholder="Please share anything that would help us prepare for our meeting..."
                          rows={4}
                        />
                      </div>

                      <Button 
                        onClick={handleSubmit}
                        disabled={isSubmitting || !formData.attendee_name || !formData.attendee_email}
                        className="w-full"
                        size="lg"
                      >
                        {isSubmitting ? (
                          <>
                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                            Scheduling...
                          </>
                        ) : (
                          <>
                            <CalendarPlus className="w-4 h-4 mr-2" />
                            Schedule Meeting
                          </>
                        )}
                      </Button>
                    </div>
                  </div>
                )}

                {/* Step 5: Confirmation */}
                {currentStep === STEP_CONFIRMATION && confirmedMeeting && (
                  <div className="p-8 text-center">
                    <div className="mb-6">
                      <CheckCircle className="w-16 h-16 text-green-600 mx-auto mb-4" />
                      <h2 className="text-2xl font-semibold text-slate-900 mb-2">
                        Meeting Scheduled!
                      </h2>
                      <p className="text-slate-600">
                        Your meeting has been confirmed. You'll receive a confirmation email shortly.
                      </p>
                    </div>

                    <Card className="bg-slate-50 border-0 mb-6">
                      <CardContent className="p-6">
                        <div className="space-y-3 text-left">
                          <div className="flex items-center gap-3">
                            <User className="w-4 h-4 text-slate-500" />
                            <span className="font-medium">{selectedPastor.name}</span>
                          </div>
                          <div className="flex items-center gap-3">
                            <Calendar className="w-4 h-4 text-slate-500" />
                            <span>{format(selectedDate, 'EEEE, MMMM d, yyyy')}</span>
                          </div>
                          <div className="flex items-center gap-3">
                            <Clock className="w-4 h-4 text-slate-500" />
                            <span>{format(parse(selectedTime, 'HH:mm', new Date()), 'h:mm a')} ({confirmedMeeting.duration} minutes)</span>
                          </div>
                          <div className="flex items-center gap-3">
                            {confirmedMeeting.format === 'online' ? (
                              <>
                                <Video className="w-4 h-4 text-slate-500" />
                                <span>Online Meeting</span>
                              </>
                            ) : (
                              <>
                                <MapPin className="w-4 h-4 text-slate-500" />
                                <span>{confirmedMeeting.location}</span>
                              </>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    <div className="space-y-3">
                      <p className="text-sm text-slate-600 mb-4">Add to your calendar:</p>
                      <div className="flex gap-3 justify-center">
                        <Button
                          variant="outline"
                          onClick={() => {
                            const links = generateCalendarLinks(confirmedMeeting);
                            window.open(links.googleUrl, '_blank');
                          }}
                          className="gap-2"
                        >
                          <ExternalLink className="w-4 h-4" />
                          Google Calendar
                        </Button>
                        <Button
                          variant="outline"
                          onClick={() => {
                            const links = generateCalendarLinks(confirmedMeeting);
                            const link = document.createElement('a');
                            link.href = links.appleUrl;
                            link.download = 'meeting.ics';
                            link.click();
                          }}
                          className="gap-2"
                        >
                          <Calendar className="w-4 h-4" />
                          Apple Calendar
                        </Button>
                      </div>
                      
                      <div className="pt-4">
                        <Button
                          variant="ghost"
                          onClick={() => {
                            // Reset all state to start over
                            setCurrentStep(STEP_SELECT_PASTOR);
                            setSelectedPastor(null);
                            setSelectedDate(null);
                            setSelectedTime(null);
                            setConfirmedMeeting(null);
                            setFormData({
                              attendee_name: '',
                              attendee_email: '',
                              attendee_phone: '',
                              meeting_type: 'general',
                              format: 'in_person',
                              notes: ''
                            });
                          }}
                          className="gap-2"
                        >
                          <CalendarPlus className="w-4 h-4" />
                          Schedule Another Meeting
                        </Button>
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}