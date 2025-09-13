import React, { useState, useEffect } from 'react';
import { Client, Pastor, Meeting, PastorAvailability } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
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
  CalendarPlus
} from 'lucide-react';
import { format, addDays, startOfWeek, isSameDay, addMinutes, parse, isAfter, isBefore } from 'date-fns';
import { SendEmail } from '@/api/integrations';

const STEP_SELECT_PASTOR = 'select-pastor';
const STEP_SELECT_DATE = 'select-date';
const STEP_SELECT_TIME = 'select-time';
const STEP_MEETING_DETAILS = 'meeting-details';
const STEP_CONFIRMATION = 'confirmation';

export default function PublicMeetingScheduler() {
  const [client, setClient] = useState(null);
  const [pastors, setPastors] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentStep, setCurrentStep] = useState(STEP_SELECT_PASTOR);
  const [selectedPastor, setSelectedPastor] = useState(null);
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedTime, setSelectedTime] = useState(null);
  const [availableSlots, setAvailableSlots] = useState([]);
  const [currentWeek, setCurrentWeek] = useState(new Date());
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    attendee_name: '',
    attendee_email: '',
    attendee_phone: '',
    meeting_type: 'general',
    format: 'in_person',
    notes: ''
  });

  useEffect(() => {
    const loadData = async () => {
      const urlParams = new URLSearchParams(window.location.search);
      const clientId = urlParams.get('client_id');
      
      if (!clientId) {
        console.error('No client_id provided');
        setIsLoading(false);
        return;
      }

      try {
        const [clientData, pastorData] = await Promise.all([
          Client.get(clientId),
          Pastor.filter({ client_id: clientId, is_active: true })
        ]);
        
        setClient(clientData);
        setPastors(pastorData);
      } catch (error) {
        console.error('Failed to load data:', error);
      }
      setIsLoading(false);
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
    const settings = selectedPastor.meeting_settings || {};
    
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
      // Get existing meetings for this pastor on this date
      const existingMeetings = await Meeting.filter({
        pastor_id: selectedPastor.id,
        meeting_date: format(selectedDate, 'yyyy-MM-dd'),
        status: ['scheduled', 'confirmed']
      });

      // Get blocked times
      const blockedTimes = await PastorAvailability.filter({
        pastor_id: selectedPastor.id,
        date: format(selectedDate, 'yyyy-MM-dd'),
        is_available: false
      });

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
          const meetingStart = parse(meeting.meeting_time, 'HH:mm', selectedDate);
          const meetingEnd = addMinutes(meetingStart, meeting.duration || 30);
          return (
            (isAfter(currentSlot, meetingStart) && isBefore(currentSlot, meetingEnd)) ||
            (isAfter(slotEnd, meetingStart) && isBefore(slotEnd, meetingEnd)) ||
            (isBefore(currentSlot, meetingStart) && isAfter(slotEnd, meetingEnd))
          );
        });

        // Check if slot is blocked
        const isBlocked = blockedTimes.some(blocked => {
          const blockedStart = parse(blocked.start_time, 'HH:mm', selectedDate);
          const blockedEnd = parse(blocked.end_time, 'HH:mm', selectedDate);
          return (
            (isAfter(currentSlot, blockedStart) && isBefore(currentSlot, blockedEnd)) ||
            (isAfter(slotEnd, blockedStart) && isBefore(slotEnd, blockedEnd))
          );
        });

        if (!hasConflict && !isBlocked) {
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
      `\nScheduled via ${client.name}`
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

  const sendConfirmationEmails = async (meeting) => {
    const calendarLinks = generateCalendarLinks(meeting);
    
    // Email to attendee
    const attendeeEmail = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: ${client.meeting_scheduler_config?.primary_color || '#3B82F6'};">Meeting Confirmed!</h2>
        
        <p>Hi ${meeting.attendee_name},</p>
        
        <p>Your meeting has been confirmed with the following details:</p>
        
        <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <p><strong>Pastor:</strong> ${selectedPastor.name}</p>
          <p><strong>Date:</strong> ${format(new Date(meeting.meeting_date), 'EEEE, MMMM d, yyyy')}</p>
          <p><strong>Time:</strong> ${format(parse(meeting.meeting_time, 'HH:mm', new Date()), 'h:mm a')}</p>
          <p><strong>Duration:</strong> ${meeting.duration || 30} minutes</p>
          <p><strong>Format:</strong> ${meeting.format === 'online' ? 'Online Meeting' : 'In Person'}</p>
          ${meeting.format === 'in_person' ? `<p><strong>Location:</strong> ${selectedPastor.meeting_settings?.office_location || 'Will be provided separately'}</p>` : ''}
          ${meeting.format === 'online' ? '<p><strong>Meeting Link:</strong> Will be sent 15 minutes before the meeting</p>' : ''}
        </div>
        
        <p><strong>Add to Calendar:</strong></p>
        <div style="margin: 10px 0;">
          <a href="${calendarLinks.googleUrl}" target="_blank" style="display: inline-block; background: #4285f4; color: white; padding: 10px 15px; text-decoration: none; border-radius: 5px; margin-right: 10px;">Google Calendar</a>
          <a href="${calendarLinks.appleUrl}" download="meeting.ics" style="display: inline-block; background: #007aff; color: white; padding: 10px 15px; text-decoration: none; border-radius: 5px;">Apple Calendar</a>
        </div>
        
        ${meeting.notes ? `<p><strong>Your Notes:</strong> ${meeting.notes}</p>` : ''}
        
        <p>We look forward to meeting with you!</p>
        
        <p>Best regards,<br>${client.name}</p>
      </div>
    `;

    // Email to pastor
    const pastorEmail = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: ${client.meeting_scheduler_config?.primary_color || '#3B82F6'};">New Meeting Scheduled</h2>
        
        <p>Hi ${selectedPastor.name},</p>
        
        <p>A new meeting has been scheduled with you:</p>
        
        <div style="background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <p><strong>Attendee:</strong> ${meeting.attendee_name}</p>
          <p><strong>Email:</strong> ${meeting.attendee_email}</p>
          ${meeting.attendee_phone ? `<p><strong>Phone:</strong> ${meeting.attendee_phone}</p>` : ''}
          <p><strong>Date:</strong> ${format(new Date(meeting.meeting_date), 'EEEE, MMMM d, yyyy')}</p>
          <p><strong>Time:</strong> ${format(parse(meeting.meeting_time, 'HH:mm', new Date()), 'h:mm a')}</p>
          <p><strong>Duration:</strong> ${meeting.duration || 30} minutes</p>
          <p><strong>Type:</strong> ${meeting.meeting_type.replace('_', ' ')}</p>
          <p><strong>Format:</strong> ${meeting.format === 'online' ? 'Online Meeting' : 'In Person'}</p>
        </div>
        
        <p><strong>Add to Calendar:</strong></p>
        <div style="margin: 10px 0;">
          <a href="${calendarLinks.googleUrl}" target="_blank" style="display: inline-block; background: #4285f4; color: white; padding: 10px 15px; text-decoration: none; border-radius: 5px; margin-right: 10px;">Google Calendar</a>
          <a href="${calendarLinks.appleUrl}" download="meeting.ics" style="display: inline-block; background: #007aff; color: white; padding: 10px 15px; text-decoration: none; border-radius: 5px;">Apple Calendar</a>
        </div>
        
        ${meeting.notes ? `<p><strong>Attendee Notes:</strong> ${meeting.notes}</p>` : ''}
        
        <p>Best regards,<br>${client.name} Meeting System</p>
      </div>
    `;

    try {
      // Send confirmation to attendee
      await SendEmail({
        to: meeting.attendee_email,
        subject: `Meeting Confirmed with ${selectedPastor.name}`,
        body: attendeeEmail
      });

      // Send notification to pastor
      await SendEmail({
        to: selectedPastor.email,
        subject: `New Meeting Scheduled: ${meeting.attendee_name}`,
        body: pastorEmail
      });

      return true;
    } catch (error) {
      console.error('Failed to send emails:', error);
      return false;
    }
  };

  const handleSubmit = async () => {
    if (!formData.attendee_name || !formData.attendee_email || !selectedPastor || !selectedDate || !selectedTime) {
      alert('Please fill in all required fields');
      return;
    }

    setIsSubmitting(true);
    try {
      const meetingData = {
        client_id: client.id,
        pastor_id: selectedPastor.id,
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
        created_by: 'public'
      };

      const meeting = await Meeting.create(meetingData);
      await sendConfirmationEmails(meeting);
      
      setCurrentStep(STEP_CONFIRMATION);
    } catch (error) {
      console.error('Failed to create meeting:', error);
      alert('Failed to schedule meeting. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const config = {
    primary_color: client?.meeting_scheduler_config?.primary_color || client?.branding?.primary_color || '#3B82F6',
    logo_url: client?.meeting_scheduler_config?.logo_url || client?.branding?.logo_url || '',
    title: client?.meeting_scheduler_config?.title || 'Schedule a Meeting',
    description: client?.meeting_scheduler_config?.description || `Book a meeting with one of our pastors at ${client?.name || 'Church'}.`
  };

  const getWeekDays = () => {
    const start = startOfWeek(currentWeek, { weekStartsOn: 0 });
    return Array.from({ length: 7 }, (_, i) => addDays(start, i));
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-slate-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!client) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-slate-900 mb-2">Church Not Found</h1>
          <p className="text-slate-600">The church you're looking for could not be found.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <div className="max-w-6xl mx-auto p-6">
        <div className="grid lg:grid-cols-2 gap-8">
          {/* Left Panel - Church Info */}
          <div className="space-y-6">
            <div>
              {config.logo_url && (
                <img 
                  src={config.logo_url} 
                  alt={`${client.name} Logo`} 
                  className="h-16 mb-6 object-contain"
                />
              )}
              <h1 className="text-4xl font-bold mb-4" style={{ color: config.primary_color }}>
                {config.title}
              </h1>
              <p className="text-xl text-slate-600 mb-6">
                {config.description}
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
                      <div className="w-20 h-20 rounded-full flex items-center justify-center" style={{ background: `linear-gradient(135deg, ${config.primary_color}, #10B981)` }}>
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
                                <div className="w-16 h-16 rounded-full flex items-center justify-center" style={{ background: `linear-gradient(135deg, ${config.primary_color}, #10B981)` }}>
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

                    <div className="flex items-center justify-between mb-6">
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => setCurrentWeek(addDays(currentWeek, -7))}
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </Button>
                      <span className="font-medium text-lg">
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
                        const dayOfWeek = format(date, 'EEEE').toLowerCase();
                        const isAvailable = selectedPastor?.meeting_settings?.available_days?.includes(dayOfWeek);
                        const isPast = date < new Date().setHours(0, 0, 0, 0);

                        return (
                          <button
                            key={date.toISOString()}
                            onClick={() => {
                              if (isAvailable && !isPast) {
                                setSelectedDate(date);
                                setCurrentStep(STEP_SELECT_TIME);
                              }
                            }}
                            disabled={!isAvailable || isPast}
                            className={`
                              p-4 text-center rounded-xl border-2 transition-all duration-200
                              ${isAvailable && !isPast
                                ? 'border-slate-200 hover:border-blue-300 hover:bg-blue-50 cursor-pointer'
                                : 'border-slate-100 bg-slate-50 text-slate-400 cursor-not-allowed'
                              }
                              ${isToday ? 'ring-2 ring-blue-200' : ''}
                            `}
                          >
                            <div className="text-sm font-medium text-slate-600 mb-1">
                              {format(date, 'EEE')}
                            </div>
                            <div className="text-xl font-semibold">
                              {format(date, 'd')}
                            </div>
                          </button>
                        );
                      })}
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

                    <div className="mb-6 text-center">
                      <p className="text-slate-600 text-lg">
                        {selectedDate && format(selectedDate, 'EEEE, MMMM d, yyyy')}
                      </p>
                    </div>

                    {availableSlots.length > 0 ? (
                      <div className="grid grid-cols-2 gap-3 max-h-80 overflow-y-auto">
                        {availableSlots.map(slot => (
                          <Button
                            key={slot.time}
                            variant="outline"
                            size="lg"
                            onClick={() => {
                              setSelectedTime(slot.time);
                              setCurrentStep(STEP_MEETING_DETAILS);
                            }}
                            className="h-12 text-base font-medium"
                          >
                            {slot.display}
                          </Button>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-12">
                        <Clock className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                        <h3 className="text-lg font-medium text-slate-900 mb-2">No Available Times</h3>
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

                    <form className="space-y-6">
                      <div>
                        <Label htmlFor="attendee_name" className="text-base font-medium">Full Name *</Label>
                        <Input
                          id="attendee_name"
                          placeholder="Enter your full name"
                          className="mt-2 h-12"
                          value={formData.attendee_name}
                          onChange={(e) => setFormData(prev => ({ ...prev, attendee_name: e.target.value }))}
                          required
                        />
                      </div>

                      <div>
                        <Label htmlFor="attendee_email" className="text-base font-medium">Email Address *</Label>
                        <Input
                          id="attendee_email"
                          type="email"
                          placeholder="your.email@example.com"
                          className="mt-2 h-12"
                          value={formData.attendee_email}
                          onChange={(e) => setFormData(prev => ({ ...prev, attendee_email: e.target.value }))}
                          required
                        />
                      </div>

                      <div>
                        <Label htmlFor="attendee_phone" className="text-base font-medium">Phone Number</Label>
                        <Input
                          id="attendee_phone"
                          type="tel"
                          placeholder="(555) 123-4567"
                          className="mt-2 h-12"
                          value={formData.attendee_phone}
                          onChange={(e) => setFormData(prev => ({ ...prev, attendee_phone: e.target.value }))}
                        />
                      </div>

                      <div>
                        <Label htmlFor="meeting_type" className="text-base font-medium">Meeting Type</Label>
                        <Select value={formData.meeting_type} onValueChange={(value) => setFormData(prev => ({ ...prev, meeting_type: value }))}>
                          <SelectTrigger className="mt-2 h-12">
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
                        <Label htmlFor="format" className="text-base font-medium">Meeting Format *</Label>
                        <Select value={formData.format} onValueChange={(value) => setFormData(prev => ({ ...prev, format: value }))}>
                          <SelectTrigger className="mt-2 h-12">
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
                        <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                          <div className="flex items-center gap-2 text-blue-800 text-sm font-medium mb-1">
                            <MapPin className="w-4 h-4" />
                            Meeting Location
                          </div>
                          <p className="text-blue-700 text-sm">
                            {selectedPastor?.meeting_settings?.office_location || 'Location details will be provided in your confirmation email'}
                          </p>
                        </div>
                      )}

                      {formData.format === 'online' && (
                        <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                          <div className="flex items-center gap-2 text-green-800 text-sm font-medium mb-1">
                            <Video className="w-4 h-4" />
                            Online Meeting
                          </div>
                          <p className="text-green-700 text-sm">
                            Meeting link will be provided in your confirmation email and sent again 15 minutes before the meeting
                          </p>
                        </div>
                      )}

                      <div>
                        <Label htmlFor="notes" className="text-base font-medium">Additional Notes (Optional)</Label>
                        <Input
                          id="notes"
                          placeholder="Anything you'd like the pastor to know beforehand?"
                          className="mt-2 h-12"
                          value={formData.notes}
                          onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
                        />
                      </div>

                      <Button 
                        className="w-full h-12 text-base font-semibold"
                        style={{ backgroundColor: config.primary_color }}
                        onClick={handleSubmit}
                        disabled={isSubmitting}
                      >
                        {isSubmitting ? 'Scheduling...' : 'Schedule Meeting'}
                      </Button>
                    </form>
                  </div>
                )}

                {/* Step 5: Confirmation */}
                {currentStep === STEP_CONFIRMATION && (
                  <div className="p-8 text-center">
                    <CheckCircle className="w-20 h-20 text-green-500 mx-auto mb-6" />
                    <h2 className="text-3xl font-bold text-slate-900 mb-4">
                      Meeting Scheduled!
                    </h2>
                    <p className="text-slate-600 mb-6 text-lg">
                      Your {formData.format === 'online' ? 'online' : 'in-person'} meeting has been scheduled with {selectedPastor?.name} on{' '}
                      {selectedDate && format(selectedDate, 'EEEE, MMMM d')} at {selectedTime && format(parse(selectedTime, 'HH:mm', new Date()), 'h:mm a')}.
                    </p>
                    
                    <div className="space-y-4 mb-8">
                      <div className="p-4 bg-blue-50 rounded-lg text-blue-800 flex items-center gap-3">
                        <Mail className="w-5 h-5" />
                        <span>Confirmation email sent to {formData.attendee_email}</span>
                      </div>
                      <div className="p-4 bg-green-50 rounded-lg text-green-800 flex items-center gap-3">
                        <CalendarPlus className="w-5 h-5" />
                        <span>Calendar invites have been sent to both you and the pastor</span>
                      </div>
                    </div>
                    
                    <div className="flex gap-4 justify-center">
                      <Button 
                        onClick={() => {
                          setCurrentStep(STEP_SELECT_PASTOR);
                          setSelectedPastor(null);
                          setSelectedDate(null);
                          setSelectedTime(null);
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
                        className="gap-2"
                      >
                        <Plus className="w-4 h-4" />
                        Schedule Another
                      </Button>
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