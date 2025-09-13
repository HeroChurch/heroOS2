import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Client, Event } from '@/api/entities';
import { Loader2, ChevronLeft, ChevronRight } from 'lucide-react';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, getDay, isSameMonth, isToday, addMonths, subMonths, isSameDay } from 'date-fns';

function useQuery() {
    return new URLSearchParams(useLocation().search);
}

const CalendarHeader = ({ currentMonth, onPrevMonth, onNextMonth }) => (
    <div className="flex items-center justify-between pb-4">
        <h2 className="text-xl font-bold">{format(currentMonth, 'MMMM yyyy')}</h2>
        <div className="flex items-center gap-2">
            <button onClick={onPrevMonth} className="p-2 rounded-full hover:bg-slate-100"><ChevronLeft className="w-5 h-5"/></button>
            <button onClick={onNextMonth} className="p-2 rounded-full hover:bg-slate-100"><ChevronRight className="w-5 h-5"/></button>
        </div>
    </div>
);

const CalendarGrid = ({ currentMonth, events }) => {
    const monthStart = startOfMonth(currentMonth);
    const monthEnd = endOfMonth(currentMonth);
    const days = eachDayOfInterval({ start: monthStart, end: monthEnd });
    const startingDay = getDay(monthStart); // 0 = Sunday

    return (
        <div className="grid grid-cols-7 gap-1">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                <div key={day} className="text-center text-xs font-semibold text-slate-500 pb-2">{day}</div>
            ))}
            {Array.from({ length: startingDay }).map((_, i) => <div key={`empty-${i}`} />)}
            {days.map(day => {
                const dayEvents = events.filter(e => isSameDay(new Date(e.start_date), day));
                return (
                    <div key={day.toString()} className={`p-2 border rounded-lg min-h-[100px] ${!isSameMonth(day, currentMonth) ? 'bg-slate-50 text-slate-400' : 'bg-white'}`}>
                        <div className={`text-sm font-semibold ${isToday(day) ? 'bg-blue-600 text-white rounded-full w-6 h-6 flex items-center justify-center' : ''}`}>
                            {format(day, 'd')}
                        </div>
                        <div className="mt-1 space-y-1">
                            {dayEvents.map(event => (
                                <div key={event.id} className="bg-blue-100 text-blue-800 text-xs p-1 rounded truncate">{event.name}</div>
                            ))}
                        </div>
                    </div>
                );
            })}
        </div>
    );
};

export default function PublicCalendar() {
    const query = useQuery();
    const clientId = query.get('client_id');
    const [events, setEvents] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [currentMonth, setCurrentMonth] = useState(new Date());

    useEffect(() => {
        if (clientId) {
            const fetchEvents = async () => {
                setIsLoading(true);
                try {
                    const fetchedEvents = await Event.filter({ client_id: clientId, is_active: true });
                    setEvents(fetchedEvents);
                } catch (error) {
                    console.error("Failed to load events", error);
                }
                setIsLoading(false);
            };
            fetchEvents();
        } else {
            setIsLoading(false);
        }
    }, [clientId]);

    if (isLoading) {
        return <div className="w-full h-screen flex items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-slate-500" /></div>;
    }

    if (!clientId) {
        return <div className="w-full h-screen flex items-center justify-center"><p>Calendar not available. Invalid client ID.</p></div>;
    }

    return (
        <div className="p-4 sm:p-6 bg-slate-50 min-h-screen">
            <div className="max-w-4xl mx-auto">
                <CalendarHeader 
                    currentMonth={currentMonth} 
                    onPrevMonth={() => setCurrentMonth(subMonths(currentMonth, 1))}
                    onNextMonth={() => setCurrentMonth(addMonths(currentMonth, 1))}
                />
                <CalendarGrid currentMonth={currentMonth} events={events} />
            </div>
        </div>
    );
}