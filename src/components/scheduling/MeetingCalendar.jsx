
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Calendar, ChevronLeft, ChevronRight, Clock, User, Video, MapPin } from 'lucide-react';
import { format, addDays, startOfWeek, isSameDay, parseISO, parse, getDaysInMonth, startOfMonth, endOfMonth, getDay, addMonths, subMonths, isSameMonth, endOfWeek } from 'date-fns';

export default function MeetingCalendar({ pastors, meetings, onMeetingClick, onRefresh, viewMode = 'week' }) {
  const [currentDate, setCurrentDate] = useState(new Date());
  
  const goToPrevious = () => {
    setCurrentDate(prev => viewMode === 'week' ? addDays(prev, -7) : subMonths(prev, 1));
  };
  
  const goToNext = () => {
    setCurrentDate(prev => viewMode === 'week' ? addDays(prev, 7) : addMonths(prev, 1));
  };
  
  const goToToday = () => {
    setCurrentDate(new Date());
  };

  const getMeetingsForDay = (date) => {
    return meetings.filter(meeting => 
      isSameDay(new Date(meeting.meeting_date), date) && 
      meeting.status !== 'cancelled'
    );
  };
  
  const getPastorName = (pastorId) => {
    const pastor = pastors.find(p => p.id === pastorId);
    return pastor ? pastor.name : 'Unknown Pastor';
  };
  
  const getStatusColor = (status) => {
    switch (status) {
      case 'scheduled': return 'bg-blue-100 text-blue-800';
      case 'confirmed': return 'bg-green-100 text-green-800';
      case 'completed': return 'bg-slate-100 text-slate-800';
      case 'no_show': return 'bg-red-100 text-red-800';
      default: return 'bg-slate-100 text-slate-800';
    }
  };

  const formatTime = (time24) => {
    if (!time24) return '';
    try {
      const date = parse(time24, 'HH:mm', new Date());
      return format(date, 'h:mm a');
    } catch (e) {
      return time24; // fallback
    }
  };

  const renderWeekView = () => {
    const startDate = startOfWeek(currentDate, { weekStartsOn: 0 });
    const weekDays = Array.from({ length: 7 }, (_, i) => addDays(startDate, i));

    return (
      <>
        <div className="grid grid-cols-7 border-b border-border">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
            <div key={day} className="p-3 text-center font-medium text-muted-foreground border-r last:border-r-0 border-border">
              {day}
            </div>
          ))}
        </div>
        
        <div className="grid grid-cols-7 min-h-[400px]">
          {weekDays.map(date => {
            const dayMeetings = getMeetingsForDay(date);
            const isToday = isSameDay(date, new Date());
            
            return (
              <div key={date.toISOString()} className="border-r last:border-r-0 border-border p-2 min-h-[100px]">
                <div className={`text-sm font-medium mb-2 text-center ${isToday ? 'text-primary' : 'text-foreground'}`}>
                  {format(date, 'd')}
                </div>
                
                <div className="space-y-1">
                  {dayMeetings.slice(0, 3).map(meeting => (
                    <div
                      key={meeting.id}
                      onClick={() => onMeetingClick(meeting)}
                      className="p-2 rounded-md cursor-pointer hover:shadow-md transition-shadow text-xs border border-border bg-background"
                    >
                      <div className="font-medium text-foreground truncate">
                        {meeting.attendee_name}
                      </div>
                      <div className="text-muted-foreground flex items-center gap-1 mt-1">
                        <Clock className="w-3 h-3" />
                        {formatTime(meeting.meeting_time)}
                      </div>
                      <div className="text-muted-foreground truncate">
                        {getPastorName(meeting.pastor_id)}
                      </div>
                    </div>
                  ))}
                  {dayMeetings.length > 3 && (
                     <div className="text-center text-xs text-muted-foreground mt-1">
                       + {dayMeetings.length - 3} more
                     </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </>
    )
  }

  const renderMonthView = () => {
    const monthStart = startOfMonth(currentDate);
    const monthEnd = endOfMonth(currentDate);
    const startDate = startOfWeek(monthStart, { weekStartsOn: 0 });
    const endDate = endOfWeek(monthEnd, { weekStartsOn: 0 });

    const days = [];
    let day = startDate;

    while (day <= endDate) {
      days.push(day);
      day = addDays(day, 1);
    }
    
    return (
      <>
        <div className="grid grid-cols-7 border-b border-border">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
            <div key={day} className="p-3 text-center font-medium text-muted-foreground border-r last:border-r-0 border-border">
              {day}
            </div>
          ))}
        </div>
        
        <div className="grid grid-cols-7 grid-rows-6">
          {days.map(date => {
            const dayMeetings = getMeetingsForDay(date);
            const isToday = isSameDay(date, new Date());
            const isCurrentMonth = isSameMonth(date, currentDate);
            
            return (
              <div key={date.toISOString()} className={`border-r border-b border-border p-2 h-28 ${!isCurrentMonth && 'bg-muted/50'}`}>
                <div className={`text-sm font-medium text-right ${isToday ? 'text-primary' : 'text-foreground'} ${!isCurrentMonth && 'text-muted-foreground'}`}>
                  {format(date, 'd')}
                </div>
                
                <div className="space-y-1 overflow-y-auto max-h-20">
                  {dayMeetings.map(meeting => (
                    <div
                      key={meeting.id}
                      onClick={() => onMeetingClick(meeting)}
                      className="p-1 rounded-md cursor-pointer hover:bg-primary/10 text-xs bg-blue-100 text-blue-800"
                    >
                      <div className="font-medium truncate">{meeting.attendee_name}</div>
                      <div className="truncate">{formatTime(meeting.meeting_time)}</div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </>
    );
  }

  return (
    <Card className="border-0 shadow-lg bg-card text-card-foreground">
      <CardHeader className="border-b border-border">
        <div className="flex justify-between items-center">
          <CardTitle className="flex items-center gap-2">
            <Calendar className="w-5 h-5 text-blue-600" />
            {format(currentDate, 'MMMM yyyy')}
          </CardTitle>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="icon" onClick={goToPrevious}>
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <Button variant="outline" size="sm" onClick={goToToday}>
              Today
            </Button>
            <Button variant="outline" size="icon" onClick={goToNext}>
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        {viewMode === 'week' ? renderWeekView() : renderMonthView()}
      </CardContent>
    </Card>
  );
}
