
import React, { useState, useEffect } from 'react';
import { Visit, Event, User } from '@/api/entities';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import {
    Card,
    CardContent,
    CardDescription, // Added CardDescription
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Loader2, Users, Calendar, Plus, QrCode, ClipboardCheck } from 'lucide-react';
import { format, isToday, isTomorrow, parseISO } from 'date-fns';

// New QuickLinkCard component as per outline
const QuickLinkCard = ({ title, description, href, icon: Icon }) => (
    <Card className="shadow-md flex flex-col justify-between hover:bg-slate-50 transition-colors duration-200">
        <Link to={href} className="flex flex-col h-full p-4">
            <CardHeader className="p-0 pb-2">
                <CardTitle className="flex items-center text-lg text-slate-800">
                    {Icon && <Icon className="w-5 h-5 mr-2 text-blue-600" />}
                    {title}
                </CardTitle>
                <CardDescription className="text-sm text-slate-500">
                    {description}
                </CardDescription>
            </CardHeader>
            <CardContent className="p-0 pt-2 flex-grow">
                {/* Additional content could go here if needed, or remove CardContent if not used */}
            </CardContent>
        </Link>
    </Card>
);

export default function StaffMobile() {
    const [data, setData] = useState({ visits: [], events: [] });
    const [user, setUser] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const loadData = async () => {
            setIsLoading(true);
            try {
                const currentUser = await User.me();
                setUser(currentUser);
                if (currentUser && currentUser.client_id) { // Ensure currentUser exists before accessing client_id
                    const [visitData, eventData] = await Promise.all([
                        Visit.filter({ client_id: currentUser.client_id, status: 'confirmed' }, '-visit_date'),
                        Event.filter({ client_id: currentUser.client_id, is_active: true }, 'start_date')
                    ]);
                    setData({ visits: visitData, events: eventData });
                }
            } catch (error) {
                console.error("Failed to load mobile data", error);
                // Handle error state if user can't be loaded
                setUser(null); // Explicitly set user to null if loading fails
            } finally {
                setIsLoading(false);
            }
        };
        loadData();
    }, []);

    const upcomingVisits = data.visits.filter(v => new Date(v.visit_date) >= new Date());
    const upcomingEvents = data.events.filter(e => new Date(e.start_date) >= new Date());

    if (isLoading) {
        return <div className="min-h-screen bg-slate-100 flex items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-blue-600"/></div>;
    }

    // New check for user existence after loading
    if (!user) {
        return <div className="min-h-screen bg-slate-100 flex items-center justify-center text-slate-500">User information not available. Please log in again.</div>;
    }

    const quickLinks = [
        {
            title: "Live Check-in",
            description: "Manage and monitor live check-ins for services and events.",
            href: createPageUrl('CheckIn'),
            icon: ClipboardCheck
        },
        {
            title: "Kids Check-in",
            description: "Oversee child check-ins and manage security.",
            href: createPageUrl('KidsCheckInManagement'),
            icon: Users
        },
        {
            title: "Visitor Directory",
            description: "View and manage recent visitor information.",
            href: createPageUrl('Visits'),
            icon: Calendar
        },
        {
            title: "Connection Card Scanner",
            description: "Scan physical cards to quickly add new visitors.",
            href: createPageUrl(`ConnectionCardScanner?client_id=${user.client_id}`), // user.client_id is safe here because of `if (!user)` check
            icon: QrCode
        },
    ];

    return (
        <div className="min-h-screen bg-slate-100 p-4 font-sans">
            <header className="mb-6">
                <h1 className="text-2xl font-bold text-slate-800">Welcome, {user?.first_name}</h1>
                <p className="text-slate-500">Your on-the-go staff dashboard.</p>
            </header>

            <main className="space-y-6">
                <Card className="shadow-md">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-lg"><Users className="w-5 h-5 text-blue-600" /> Upcoming Visits</CardTitle>
                    </CardHeader>
                    <CardContent>
                        {upcomingVisits.length > 0 ? (
                            <ul className="space-y-3">
                                {upcomingVisits.slice(0, 3).map(visit => (
                                    <li key={visit.id} className="flex justify-between items-center p-2 rounded-lg bg-slate-50">
                                        <div>
                                            <p className="font-semibold">{visit.visitor_name}</p>
                                            <p className="text-sm text-slate-500">
                                                {isToday(parseISO(visit.visit_date)) ? 'Today' : isTomorrow(parseISO(visit.visit_date)) ? 'Tomorrow' : format(parseISO(visit.visit_date), 'EEE, MMM d')} at {visit.service_time}
                                            </p>
                                        </div>
                                        <Button variant="ghost" size="sm" asChild><Link to={createPageUrl(`Visits`)}>View</Link></Button>
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <p className="text-slate-500 text-center py-4">No upcoming confirmed visits.</p>
                        )}
                         {upcomingVisits.length > 3 && <Button variant="link" className="mt-2 w-full" asChild><Link to={createPageUrl('Visits')}>View All {upcomingVisits.length} Visits</Link></Button>}
                    </CardContent>
                </Card>

                <Card className="shadow-md">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-lg"><Calendar className="w-5 h-5 text-purple-600" /> Upcoming Events</CardTitle>
                    </CardHeader>
                    <CardContent>
                        {upcomingEvents.length > 0 ? (
                             <ul className="space-y-3">
                                {upcomingEvents.slice(0, 3).map(event => (
                                    <li key={event.id} className="flex justify-between items-center p-2 rounded-lg bg-slate-50">
                                        <div>
                                            <p className="font-semibold">{event.name}</p>
                                            <p className="text-sm text-slate-500">{format(parseISO(event.start_date), 'EEE, MMM d, yyyy')}</p>
                                        </div>
                                         <Button variant="ghost" size="sm" asChild><Link to={createPageUrl(`Events`)}>Details</Link></Button>
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <p className="text-slate-500 text-center py-4">No upcoming events.</p>
                        )}
                        {upcomingEvents.length > 3 && <Button variant="link" className="mt-2 w-full" asChild><Link to={createPageUrl('Events')}>View All {upcomingEvents.length} Events</Link></Button>}
                    </CardContent>
                </Card>

                {/* Replaced old quick action buttons with new QuickLinkCard components */}
                <div className="grid grid-cols-2 gap-4">
                    {quickLinks.map((link) => (
                        <QuickLinkCard key={link.title} {...link} />
                    ))}
                </div>
            </main>
        </div>
    );
}
