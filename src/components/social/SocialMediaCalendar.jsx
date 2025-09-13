import React, { useState } from 'react';
import { Calendar as BigCalendar, momentLocalizer } from 'react-big-calendar';
import moment from 'moment';
import 'react-big-calendar/lib/css/react-big-calendar.css';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Calendar as CalendarIcon, Ban, Plus } from 'lucide-react';
import { format } from 'date-fns';
import { toast } from 'sonner';
import { SocialMediaBlackoutDate } from '@/api/entities';

const localizer = momentLocalizer(moment);

const statusColors = {
  draft: 'bg-gray-200 text-gray-800',
  scheduled: 'bg-blue-100 text-blue-800',
  published: 'bg-green-100 text-green-800',
  failed: 'bg-red-100 text-red-800',
  cancelled: 'bg-yellow-100 text-yellow-800',
};

const CustomEvent = ({ event }) => {
  if (event.type === 'blackout') {
    return (
      <div className="rbc-event bg-red-500 border-red-600 text-white p-1 rounded-sm text-xs flex items-center gap-1 overflow-hidden">
        <Ban className="w-3 h-3 shrink-0" />
        <span className="truncate">{event.title}</span>
      </div>
    );
  }
  return (
    <div className={`rbc-event border-l-4 ${statusColors[event.status] || 'bg-gray-100'} p-1 rounded-sm text-xs`}>
      <div className="font-bold truncate">{event.title}</div>
      <div className="text-gray-600 truncate">{moment(event.start).format('h:mm A')}</div>
    </div>
  );
};

const BlackoutDateForm = ({ client, onAdd }) => {
    const [date, setDate] = useState(null);
    const [reason, setReason] = useState('');

    const handleSubmit = async () => {
        if (!date) {
            toast.error("Please select a date to block.");
            return;
        }
        try {
            await SocialMediaBlackoutDate.create({
                client_id: client.id,
                date: format(date, 'yyyy-MM-dd'),
                reason
            });
            toast.success("Blackout date added.");
            onAdd();
        } catch (error) {
            toast.error("Failed to add blackout date.");
        }
    };

    return (
        <div className="space-y-4 p-1">
             <BigCalendar.components.calendar
                selected={date}
                onSelect={setDate}
                mode="single"
                className="rounded-md border"
             />
            <Input 
                placeholder="Reason (optional, e.g., Good Friday)"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
            />
            <Button onClick={handleSubmit} className="w-full">Add Blackout Date</Button>
        </div>
    );
}

export default function SocialMediaCalendar({ posts, blackoutDates, onDateSelect, onPostSelect, onAddBlackout, client }) {
  const events = [
    ...posts.map(post => ({
      id: post.id,
      title: post.title,
      start: new Date(post.scheduled_time),
      end: moment(post.scheduled_time).add(1, 'hour').toDate(),
      status: post.status,
      type: 'post',
    })),
    ...blackoutDates.map(bo => ({
        id: `bo-${bo.id}`,
        title: bo.reason || 'Blocked',
        start: new Date(bo.date),
        end: new Date(bo.date),
        allDay: true,
        type: 'blackout',
    }))
  ];

  return (
    <Card>
        <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Content Calendar</CardTitle>
            <Dialog>
                <DialogTrigger asChild>
                    <Button variant="outline"><Ban className="w-4 h-4 mr-2" /> Block Date</Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[425px]">
                    <DialogHeader>
                        <DialogTitle>Block a Posting Date</DialogTitle>
                    </DialogHeader>
                    <BlackoutDateForm client={client} onAdd={onAddBlackout} />
                </DialogContent>
            </Dialog>
        </CardHeader>
      <CardContent className="h-[70vh]">
        <BigCalendar
          localizer={localizer}
          events={events}
          startAccessor="start"
          endAccessor="end"
          selectable
          onSelectSlot={(slotInfo) => onDateSelect(slotInfo.start)}
          onSelectEvent={(event) => {
              if(event.type === 'post') onPostSelect(event.id);
          }}
          components={{
            event: CustomEvent,
          }}
          eventPropGetter={(event) => {
              if (event.type === 'blackout') {
                  return { className: 'rbc-blackout-event' }
              }
              return {};
          }}
        />
        <style>{`
            .rbc-blackout-event {
                background-color: #ef4444 !important;
                border-color: #dc2626 !important;
                pointer-events: none;
            }
        `}</style>
      </CardContent>
    </Card>
  );
}