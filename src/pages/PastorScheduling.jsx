import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Switch } from '@/components/ui/switch';
import { toast } from 'sonner';
import { 
    Plus, 
    Calendar, 
    Clock, 
    Users, 
    MapPin, 
    Phone,
    Mail,
    Edit,
    Trash2,
    Copy,
    CheckCircle,
    AlertCircle,
    User,
    CalendarDays,
    Settings,
    Filter,
    Download,
    RefreshCw,
    ChevronLeft,
    ChevronRight,
    MoreVertical,
    UserCheck,
    UserX,
    MessageSquare
} from 'lucide-react';

export default function PastorSchedulingPage() {
    const [appointments, setAppointments] = useState([]);
    const [staff, setStaff] = useState([]);
    const [selectedDate, setSelectedDate] = useState(new Date());
    const [selectedStaff, setSelectedStaff] = useState('all');
    const [viewMode, setViewMode] = useState('week'); // day, week, month
    const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(true);

    // Demo data
    useEffect(() => {
        const loadData = async () => {
            try {
                // Simulate API loading
                await new Promise(resolve => setTimeout(resolve, 1500));
                
                const demoStaff = [
                    {
                        id: 'staff_1',
                        name: 'Pastor John Smith',
                        role: 'Senior Pastor',
                        email: 'john.smith@church.com',
                        phone: '(555) 123-4567',
                        availability: {
                            monday: { start: '09:00', end: '17:00', available: true },
                            tuesday: { start: '09:00', end: '17:00', available: true },
                            wednesday: { start: '10:00', end: '16:00', available: true },
                            thursday: { start: '09:00', end: '17:00', available: true },
                            friday: { start: '09:00', end: '15:00', available: true },
                            saturday: { start: '10:00', end: '14:00', available: true },
                            sunday: { start: '07:00', end: '13:00', available: true }
                        },
                        preferences: {
                            meeting_buffer: 15, // minutes between meetings
                            max_daily_appointments: 8,
                            preferred_meeting_length: 60
                        }
                    },
                    {
                        id: 'staff_2',
                        name: 'Pastor Sarah Johnson',
                        role: 'Associate Pastor',
                        email: 'sarah.johnson@church.com',
                        phone: '(555) 234-5678',
                        availability: {
                            monday: { start: '08:00', end: '16:00', available: true },
                            tuesday: { start: '08:00', end: '16:00', available: true },
                            wednesday: { start: '09:00', end: '17:00', available: true },
                            thursday: { start: '08:00', end: '16:00', available: true },
                            friday: { start: '08:00', end: '14:00', available: true },
                            saturday: { start: '09:00', end: '12:00', available: true },
                            sunday: { start: '08:00', end: '14:00', available: true }
                        },
                        preferences: {
                            meeting_buffer: 10,
                            max_daily_appointments: 10,
                            preferred_meeting_length: 45
                        }
                    },
                    {
                        id: 'staff_3',
                        name: 'Pastor Michael Davis',
                        role: 'Youth Pastor',
                        email: 'michael.davis@church.com',
                        phone: '(555) 345-6789',
                        availability: {
                            monday: { start: '10:00', end: '18:00', available: true },
                            tuesday: { start: '10:00', end: '18:00', available: true },
                            wednesday: { start: '09:00', end: '17:00', available: true },
                            thursday: { start: '10:00', end: '18:00', available: true },
                            friday: { start: '09:00', end: '15:00', available: true },
                            saturday: { start: '09:00', end: '15:00', available: true },
                            sunday: { start: '09:00', end: '15:00', available: true }
                        },
                        preferences: {
                            meeting_buffer: 20,
                            max_daily_appointments: 6,
                            preferred_meeting_length: 45
                        }
                    }
                ];

                const demoAppointments = [
                    {
                        id: 'apt_1',
                        title: 'Marriage Counseling - Smith Family',
                        staff_id: 'staff_1',
                        staff_name: 'Pastor John Smith',
                        date: '2025-01-13',
                        start_time: '10:00',
                        end_time: '11:00',
                        type: 'Counseling',
                        attendee_name: 'Robert & Mary Smith',
                        attendee_email: 'robert.smith@email.com',
                        attendee_phone: '(555) 987-6543',
                        location: 'Pastor\'s Office',
                        notes: 'Follow-up session for marriage counseling. Discuss communication strategies.',
                        status: 'confirmed',
                        reminder_sent: true,
                        created_date: '2025-01-10'
                    },
                    {
                        id: 'apt_2',
                        title: 'Youth Ministry Planning',
                        staff_id: 'staff_3',
                        staff_name: 'Pastor Michael Davis',
                        date: '2025-01-13',
                        start_time: '14:00',
                        end_time: '15:30',
                        type: 'Ministry',
                        attendee_name: 'Youth Leadership Team',
                        attendee_email: 'youth@church.com',
                        attendee_phone: '(555) 456-7890',
                        location: 'Youth Room',
                        notes: 'Plan upcoming youth retreat activities and discuss budget requirements.',
                        status: 'confirmed',
                        reminder_sent: false,
                        created_date: '2025-01-08'
                    },
                    {
                        id: 'apt_3',
                        title: 'Grief Counseling - Johnson',
                        staff_id: 'staff_2',
                        staff_name: 'Pastor Sarah Johnson',
                        date: '2025-01-14',
                        start_time: '09:00',
                        end_time: '10:00',
                        type: 'Counseling',
                        attendee_name: 'Patricia Johnson',
                        attendee_email: 'patricia.j@email.com',
                        attendee_phone: '(555) 678-9012',
                        location: 'Counseling Room A',
                        notes: 'Ongoing grief counseling after loss of spouse. Provide emotional support.',
                        status: 'confirmed',
                        reminder_sent: true,
                        created_date: '2025-01-09'
                    },
                    {
                        id: 'apt_4',
                        title: 'New Member Orientation',
                        staff_id: 'staff_1',
                        staff_name: 'Pastor John Smith',
                        date: '2025-01-15',
                        start_time: '19:00',
                        end_time: '20:30',
                        type: 'Orientation',
                        attendee_name: 'New Members Group',
                        attendee_email: 'newmembers@church.com',
                        attendee_phone: '(555) 234-5678',
                        location: 'Fellowship Hall',
                        notes: 'Monthly new member orientation covering church history, beliefs, and involvement opportunities.',
                        status: 'pending',
                        reminder_sent: false,
                        created_date: '2025-01-11'
                    },
                    {
                        id: 'apt_5',
                        title: 'Baptism Preparation',
                        staff_id: 'staff_2',
                        staff_name: 'Pastor Sarah Johnson',
                        date: '2025-01-16',
                        start_time: '16:00',
                        end_time: '17:00',
                        type: 'Preparation',
                        attendee_name: 'Emma Wilson',
                        attendee_email: 'emma.wilson@email.com',
                        attendee_phone: '(555) 345-6789',
                        location: 'Pastor\'s Office',
                        notes: 'Pre-baptism counseling session. Discuss meaning of baptism and personal testimony.',
                        status: 'confirmed',
                        reminder_sent: false,
                        created_date: '2025-01-12'
                    }
                ];
                
                setStaff(demoStaff);
                setAppointments(demoAppointments);
            } catch (error) {
                console.error('Failed to load scheduling data:', error);
                toast.error('Failed to load data');
            } finally {
                setIsLoading(false);
            }
        };

        loadData();
    }, []);

    const handleCreateAppointment = (appointmentData) => {
        const newAppointment = {
            id: `apt_${Date.now()}`,
            ...appointmentData,
            status: 'pending',
            reminder_sent: false,
            created_date: new Date().toISOString().split('T')[0]
        };
        
        setAppointments(prev => [...prev, newAppointment]);
        toast.success('Appointment scheduled successfully');
        setIsCreateDialogOpen(false);
    };

    const handleStatusChange = (appointmentId, newStatus) => {
        setAppointments(prev => 
            prev.map(apt => 
                apt.id === appointmentId 
                    ? { ...apt, status: newStatus }
                    : apt
            )
        );
        toast.success(`Appointment ${newStatus}`);
    };

    const handleDeleteAppointment = (appointmentId) => {
        setAppointments(prev => prev.filter(apt => apt.id !== appointmentId));
        toast.success('Appointment deleted successfully');
    };

    const handleSendReminder = (appointmentId) => {
        setAppointments(prev => 
            prev.map(apt => 
                apt.id === appointmentId 
                    ? { ...apt, reminder_sent: true }
                    : apt
            )
        );
        toast.success('Reminder sent successfully');
    };

    const getWeekDates = (date) => {
        const week = [];
        const startOfWeek = new Date(date);
        startOfWeek.setDate(date.getDate() - date.getDay());
        
        for (let i = 0; i < 7; i++) {
            const day = new Date(startOfWeek);
            day.setDate(startOfWeek.getDate() + i);
            week.push(day);
        }
        return week;
    };

    const filterAppointments = () => {
        let filtered = appointments;
        
        if (selectedStaff !== 'all') {
            filtered = filtered.filter(apt => apt.staff_id === selectedStaff);
        }
        
        // Filter by current view date range
        if (viewMode === 'week') {
            const weekDates = getWeekDates(selectedDate);
            const startDate = weekDates[0].toISOString().split('T')[0];
            const endDate = weekDates[6].toISOString().split('T')[0];
            filtered = filtered.filter(apt => apt.date >= startDate && apt.date <= endDate);
        } else if (viewMode === 'day') {
            const dateStr = selectedDate.toISOString().split('T')[0];
            filtered = filtered.filter(apt => apt.date === dateStr);
        }
        
        return filtered.sort((a, b) => {
            if (a.date !== b.date) return new Date(a.date) - new Date(b.date);
            return a.start_time.localeCompare(b.start_time);
        });
    };

    const getStatusBadge = (status) => {
        const statusConfig = {
            confirmed: { color: 'bg-green-100 text-green-800', icon: CheckCircle },
            pending: { color: 'bg-yellow-100 text-yellow-800', icon: Clock },
            cancelled: { color: 'bg-red-100 text-red-800', icon: AlertCircle },
            completed: { color: 'bg-blue-100 text-blue-800', icon: CheckCircle }
        };
        
        const config = statusConfig[status] || statusConfig.pending;
        const Icon = config.icon;
        
        return (
            <Badge className={config.color}>
                <Icon className="w-3 h-3 mr-1" />
                {status.charAt(0).toUpperCase() + status.slice(1)}
            </Badge>
        );
    };

    const appointmentTypes = [
        { id: 'counseling', name: 'Counseling', color: 'bg-blue-500' },
        { id: 'ministry', name: 'Ministry Meeting', color: 'bg-green-500' },
        { id: 'orientation', name: 'New Member', color: 'bg-purple-500' },
        { id: 'preparation', name: 'Preparation', color: 'bg-orange-500' },
        { id: 'administrative', name: 'Administrative', color: 'bg-gray-500' },
        { id: 'emergency', name: 'Emergency', color: 'bg-red-500' }
    ];

    if (isLoading) {
        return (
            <div className="p-6">
                <div className="animate-pulse space-y-4">
                    <div className="h-8 bg-gray-200 rounded w-1/4"></div>
                    <div className="grid gap-4 md:grid-cols-3">
                        {[...Array(6)].map((_, i) => (
                            <div key={i} className="h-32 bg-gray-200 rounded"></div>
                        ))}
                    </div>
                    <div className="h-64 bg-gray-200 rounded"></div>
                </div>
            </div>
        );
    }

    return (
        <div className="p-6 max-w-7xl mx-auto">
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900">Pastor Scheduling</h1>
                    <p className="text-slate-600 mt-1">Manage pastoral appointments, counseling sessions, and ministry meetings.</p>
                </div>
                <div className="flex gap-2">
                    <Button variant="outline" onClick={() => window.location.reload()}>
                        <RefreshCw className="w-4 h-4 mr-2" />
                        Refresh
                    </Button>
                    <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
                        <DialogTrigger asChild>
                            <Button>
                                <Plus className="w-4 h-4 mr-2" />
                                New Appointment
                            </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-2xl">
                            <DialogHeader>
                                <DialogTitle>Schedule New Appointment</DialogTitle>
                            </DialogHeader>
                            <CreateAppointmentForm 
                                staff={staff} 
                                appointmentTypes={appointmentTypes}
                                onSubmit={handleCreateAppointment}
                                onCancel={() => setIsCreateDialogOpen(false)}
                            />
                        </DialogContent>
                    </Dialog>
                </div>
            </div>

            <Tabs defaultValue="calendar" className="w-full">
                <TabsList className="grid w-full grid-cols-4">
                    <TabsTrigger value="calendar">Calendar View</TabsTrigger>
                    <TabsTrigger value="appointments">All Appointments</TabsTrigger>
                    <TabsTrigger value="staff">Staff Management</TabsTrigger>
                    <TabsTrigger value="analytics">Analytics</TabsTrigger>
                </TabsList>
                
                <TabsContent value="calendar" className="mt-6">
                    <div className="mb-6 flex flex-wrap items-center gap-4">
                        <div className="flex items-center gap-2">
                            <Button 
                                variant="outline" 
                                size="sm"
                                onClick={() => {
                                    const newDate = new Date(selectedDate);
                                    newDate.setDate(newDate.getDate() - (viewMode === 'day' ? 1 : 7));
                                    setSelectedDate(newDate);
                                }}
                            >
                                <ChevronLeft className="w-4 h-4" />
                            </Button>
                            <h3 className="text-lg font-semibold min-w-[200px] text-center">
                                {viewMode === 'week' 
                                    ? `Week of ${selectedDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`
                                    : selectedDate.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })
                                }
                            </h3>
                            <Button 
                                variant="outline" 
                                size="sm"
                                onClick={() => {
                                    const newDate = new Date(selectedDate);
                                    newDate.setDate(newDate.getDate() + (viewMode === 'day' ? 1 : 7));
                                    setSelectedDate(newDate);
                                }}
                            >
                                <ChevronRight className="w-4 h-4" />
                            </Button>
                        </div>
                        
                        <div className="flex items-center gap-2">
                            <Label>View:</Label>
                            <Select value={viewMode} onValueChange={setViewMode}>
                                <SelectTrigger className="w-32">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="day">Day</SelectItem>
                                    <SelectItem value="week">Week</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        
                        <div className="flex items-center gap-2">
                            <Label>Staff:</Label>
                            <Select value={selectedStaff} onValueChange={setSelectedStaff}>
                                <SelectTrigger className="w-48">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All Staff</SelectItem>
                                    {staff.map(member => (
                                        <SelectItem key={member.id} value={member.id}>
                                            {member.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        
                        <Button variant="outline" size="sm" onClick={() => setSelectedDate(new Date())}>
                            Today
                        </Button>
                    </div>
                    
                    {viewMode === 'week' ? (
                        <WeekView 
                            selectedDate={selectedDate}
                            appointments={filterAppointments()}
                            staff={staff}
                            appointmentTypes={appointmentTypes}
                            onStatusChange={handleStatusChange}
                            onDelete={handleDeleteAppointment}
                            onSendReminder={handleSendReminder}
                            getStatusBadge={getStatusBadge}
                        />
                    ) : (
                        <DayView 
                            selectedDate={selectedDate}
                            appointments={filterAppointments()}
                            staff={staff}
                            appointmentTypes={appointmentTypes}
                            onStatusChange={handleStatusChange}
                            onDelete={handleDeleteAppointment}
                            onSendReminder={handleSendReminder}
                            getStatusBadge={getStatusBadge}
                        />
                    )}
                </TabsContent>
                
                <TabsContent value="appointments" className="mt-6">
                    <AppointmentsList 
                        appointments={filterAppointments()}
                        staff={staff}
                        appointmentTypes={appointmentTypes}
                        onStatusChange={handleStatusChange}
                        onDelete={handleDeleteAppointment}
                        onSendReminder={handleSendReminder}
                        getStatusBadge={getStatusBadge}
                    />
                </TabsContent>
                
                <TabsContent value="staff" className="mt-6">
                    <StaffManagement 
                        staff={staff}
                        appointments={appointments}
                    />
                </TabsContent>
                
                <TabsContent value="analytics" className="mt-6">
                    <SchedulingAnalytics 
                        appointments={appointments}
                        staff={staff}
                        appointmentTypes={appointmentTypes}
                    />
                </TabsContent>
            </Tabs>
        </div>
    );
}

// Create Appointment Form Component
function CreateAppointmentForm({ staff, appointmentTypes, onSubmit, onCancel }) {
    const [formData, setFormData] = useState({
        title: '',
        staff_id: '',
        staff_name: '',
        date: '',
        start_time: '',
        end_time: '',
        type: '',
        attendee_name: '',
        attendee_email: '',
        attendee_phone: '',
        location: '',
        notes: ''
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!formData.title || !formData.staff_id || !formData.date || !formData.start_time) {
            toast.error('Please fill in all required fields');
            return;
        }
        
        const selectedStaff = staff.find(s => s.id === formData.staff_id);
        onSubmit({
            ...formData,
            staff_name: selectedStaff.name
        });
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                    <Label htmlFor="title">Appointment Title *</Label>
                    <Input
                        id="title"
                        value={formData.title}
                        onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                        placeholder="e.g., Marriage Counseling - Smith Family"
                        required
                    />
                </div>
                
                <div>
                    <Label htmlFor="staff">Assign to Pastor *</Label>
                    <Select 
                        value={formData.staff_id} 
                        onValueChange={(value) => setFormData(prev => ({ ...prev, staff_id: value }))}
                    >
                        <SelectTrigger>
                            <SelectValue placeholder="Select pastor" />
                        </SelectTrigger>
                        <SelectContent>
                            {staff.map(member => (
                                <SelectItem key={member.id} value={member.id}>
                                    {member.name} - {member.role}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
                
                <div>
                    <Label htmlFor="type">Appointment Type</Label>
                    <Select 
                        value={formData.type} 
                        onValueChange={(value) => setFormData(prev => ({ ...prev, type: value }))}
                    >
                        <SelectTrigger>
                            <SelectValue placeholder="Select type" />
                        </SelectTrigger>
                        <SelectContent>
                            {appointmentTypes.map(type => (
                                <SelectItem key={type.id} value={type.name}>
                                    {type.name}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
                
                <div>
                    <Label htmlFor="date">Date *</Label>
                    <Input
                        id="date"
                        type="date"
                        value={formData.date}
                        onChange={(e) => setFormData(prev => ({ ...prev, date: e.target.value }))}
                        required
                    />
                </div>
                
                <div>
                    <Label htmlFor="start_time">Start Time *</Label>
                    <Input
                        id="start_time"
                        type="time"
                        value={formData.start_time}
                        onChange={(e) => setFormData(prev => ({ ...prev, start_time: e.target.value }))}
                        required
                    />
                </div>
                
                <div>
                    <Label htmlFor="end_time">End Time</Label>
                    <Input
                        id="end_time"
                        type="time"
                        value={formData.end_time}
                        onChange={(e) => setFormData(prev => ({ ...prev, end_time: e.target.value }))}
                    />
                </div>
                
                <div>
                    <Label htmlFor="attendee_name">Attendee Name</Label>
                    <Input
                        id="attendee_name"
                        value={formData.attendee_name}
                        onChange={(e) => setFormData(prev => ({ ...prev, attendee_name: e.target.value }))}
                        placeholder="Full name"
                    />
                </div>
                
                <div>
                    <Label htmlFor="attendee_email">Attendee Email</Label>
                    <Input
                        id="attendee_email"
                        type="email"
                        value={formData.attendee_email}
                        onChange={(e) => setFormData(prev => ({ ...prev, attendee_email: e.target.value }))}
                        placeholder="email@example.com"
                    />
                </div>
                
                <div>
                    <Label htmlFor="attendee_phone">Attendee Phone</Label>
                    <Input
                        id="attendee_phone"
                        value={formData.attendee_phone}
                        onChange={(e) => setFormData(prev => ({ ...prev, attendee_phone: e.target.value }))}
                        placeholder="(555) 123-4567"
                    />
                </div>
                
                <div>
                    <Label htmlFor="location">Location</Label>
                    <Input
                        id="location"
                        value={formData.location}
                        onChange={(e) => setFormData(prev => ({ ...prev, location: e.target.value }))}
                        placeholder="Pastor's Office"
                    />
                </div>
                
                <div className="col-span-2">
                    <Label htmlFor="notes">Notes</Label>
                    <Textarea
                        id="notes"
                        value={formData.notes}
                        onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
                        placeholder="Additional notes about the appointment..."
                        rows={3}
                    />
                </div>
            </div>
            
            <div className="flex gap-2 pt-4">
                <Button type="submit" className="flex-1">
                    Schedule Appointment
                </Button>
                <Button type="button" variant="outline" onClick={onCancel}>
                    Cancel
                </Button>
            </div>
        </form>
    );
}

// Week View Component
function WeekView({ selectedDate, appointments, staff, appointmentTypes, onStatusChange, onDelete, onSendReminder, getStatusBadge }) {
    const weekDates = [];
    const startOfWeek = new Date(selectedDate);
    startOfWeek.setDate(selectedDate.getDate() - selectedDate.getDay());
    
    for (let i = 0; i < 7; i++) {
        const day = new Date(startOfWeek);
        day.setDate(startOfWeek.getDate() + i);
        weekDates.push(day);
    }

    const getAppointmentsForDate = (date) => {
        const dateStr = date.toISOString().split('T')[0];
        return appointments.filter(apt => apt.date === dateStr);
    };

    return (
        <div className="grid grid-cols-7 gap-2">
            {weekDates.map((date, index) => {
                const dayAppointments = getAppointmentsForDate(date);
                const isToday = date.toDateString() === new Date().toDateString();
                
                return (
                    <div key={index} className="min-h-[400px]">
                        <div className={`p-3 text-center border-b ${isToday ? 'bg-blue-50' : ''}`}>
                            <div className="font-semibold">
                                {date.toLocaleDateString('en-US', { weekday: 'short' })}
                            </div>
                            <div className={`text-lg ${isToday ? 'font-bold text-blue-600' : ''}`}>
                                {date.getDate()}
                            </div>
                        </div>
                        <div className="p-2 space-y-2">
                            {dayAppointments.map(appointment => (
                                <AppointmentCard 
                                    key={appointment.id}
                                    appointment={appointment}
                                    staff={staff}
                                    appointmentTypes={appointmentTypes}
                                    onStatusChange={onStatusChange}
                                    onDelete={onDelete}
                                    onSendReminder={onSendReminder}
                                    getStatusBadge={getStatusBadge}
                                    compact={true}
                                />
                            ))}
                        </div>
                    </div>
                );
            })}
        </div>
    );
}

// Day View Component  
function DayView({ selectedDate, appointments, staff, appointmentTypes, onStatusChange, onDelete, onSendReminder, getStatusBadge }) {
    const dayAppointments = appointments.filter(apt => 
        apt.date === selectedDate.toISOString().split('T')[0]
    );

    return (
        <div className="space-y-4">
            <div className="text-center p-4 bg-slate-50 rounded-lg">
                <h3 className="text-xl font-semibold">
                    {selectedDate.toLocaleDateString('en-US', { 
                        weekday: 'long', 
                        year: 'numeric', 
                        month: 'long', 
                        day: 'numeric' 
                    })}
                </h3>
                <p className="text-slate-600">{dayAppointments.length} appointments scheduled</p>
            </div>
            
            {dayAppointments.length === 0 ? (
                <div className="text-center py-12">
                    <Calendar className="w-12 h-12 mx-auto text-gray-400 mb-4" />
                    <h3 className="text-lg font-medium text-gray-600">No appointments scheduled</h3>
                    <p className="text-gray-500">This day is completely free.</p>
                </div>
            ) : (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {dayAppointments.map(appointment => (
                        <AppointmentCard 
                            key={appointment.id}
                            appointment={appointment}
                            staff={staff}
                            appointmentTypes={appointmentTypes}
                            onStatusChange={onStatusChange}
                            onDelete={onDelete}
                            onSendReminder={onSendReminder}
                            getStatusBadge={getStatusBadge}
                            compact={false}
                        />
                    ))}
                </div>
            )}
        </div>
    );
}

// Appointment Card Component
function AppointmentCard({ appointment, staff, appointmentTypes, onStatusChange, onDelete, onSendReminder, getStatusBadge, compact = false }) {
    const getTypeColor = (type) => {
        const typeConfig = appointmentTypes.find(t => t.name === type);
        return typeConfig ? typeConfig.color : 'bg-gray-500';
    };

    if (compact) {
        return (
            <Card className="p-2 hover:shadow-md transition-shadow cursor-pointer">
                <div className={`w-full h-1 ${getTypeColor(appointment.type)} rounded-t-md mb-2`}></div>
                <div className="space-y-1">
                    <div className="text-xs font-medium truncate" title={appointment.title}>
                        {appointment.title}
                    </div>
                    <div className="text-xs text-slate-600">
                        {appointment.start_time} - {appointment.end_time}
                    </div>
                    <div className="text-xs">
                        {getStatusBadge(appointment.status)}
                    </div>
                </div>
            </Card>
        );
    }

    return (
        <Card className="hover:shadow-lg transition-shadow">
            <CardHeader className="pb-3">
                <div className="flex justify-between items-start">
                    <div className={`w-3 h-3 ${getTypeColor(appointment.type)} rounded-full mt-1`}></div>
                    {getStatusBadge(appointment.status)}
                </div>
                <CardTitle className="text-lg leading-tight">{appointment.title}</CardTitle>
                <CardDescription>{appointment.staff_name}</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="space-y-3">
                    <div className="flex items-center gap-2 text-sm">
                        <Clock className="w-4 h-4 text-slate-600" />
                        <span>{appointment.start_time} - {appointment.end_time}</span>
                    </div>
                    
                    {appointment.attendee_name && (
                        <div className="flex items-center gap-2 text-sm">
                            <User className="w-4 h-4 text-slate-600" />
                            <span>{appointment.attendee_name}</span>
                        </div>
                    )}
                    
                    {appointment.location && (
                        <div className="flex items-center gap-2 text-sm">
                            <MapPin className="w-4 h-4 text-slate-600" />
                            <span>{appointment.location}</span>
                        </div>
                    )}
                    
                    {appointment.notes && (
                        <div className="text-sm text-slate-600 bg-slate-50 p-2 rounded">
                            {appointment.notes}
                        </div>
                    )}
                </div>
                
                <div className="flex gap-2 mt-4">
                    <Select 
                        value={appointment.status} 
                        onValueChange={(value) => onStatusChange(appointment.id, value)}
                    >
                        <SelectTrigger className="flex-1">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="pending">Pending</SelectItem>
                            <SelectItem value="confirmed">Confirmed</SelectItem>
                            <SelectItem value="completed">Completed</SelectItem>
                            <SelectItem value="cancelled">Cancelled</SelectItem>
                        </SelectContent>
                    </Select>
                    
                    {!appointment.reminder_sent && appointment.attendee_email && (
                        <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => onSendReminder(appointment.id)}
                        >
                            <MessageSquare className="w-4 h-4" />
                        </Button>
                    )}
                    
                    <Button 
                        variant="outline" 
                        size="sm" 
                        onClick={() => onDelete(appointment.id)}
                    >
                        <Trash2 className="w-4 h-4" />
                    </Button>
                </div>
            </CardContent>
        </Card>
    );
}

// Appointments List Component
function AppointmentsList({ appointments, staff, appointmentTypes, onStatusChange, onDelete, onSendReminder, getStatusBadge }) {
    return (
        <div className="space-y-4">
            <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold">All Appointments</h3>
                <Badge variant="outline">{appointments.length} total</Badge>
            </div>
            
            {appointments.length === 0 ? (
                <div className="text-center py-12">
                    <Calendar className="w-12 h-12 mx-auto text-gray-400 mb-4" />
                    <h3 className="text-lg font-medium text-gray-600">No appointments found</h3>
                    <p className="text-gray-500">No appointments match your current filters.</p>
                </div>
            ) : (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {appointments.map(appointment => (
                        <AppointmentCard 
                            key={appointment.id}
                            appointment={appointment}
                            staff={staff}
                            appointmentTypes={appointmentTypes}
                            onStatusChange={onStatusChange}
                            onDelete={onDelete}
                            onSendReminder={onSendReminder}
                            getStatusBadge={getStatusBadge}
                            compact={false}
                        />
                    ))}
                </div>
            )}
        </div>
    );
}

// Staff Management Component
function StaffManagement({ staff, appointments }) {
    const getStaffStats = (staffId) => {
        const staffAppointments = appointments.filter(apt => apt.staff_id === staffId);
        const today = new Date().toISOString().split('T')[0];
        const todayAppointments = staffAppointments.filter(apt => apt.date === today);
        
        return {
            total: staffAppointments.length,
            today: todayAppointments.length,
            upcoming: staffAppointments.filter(apt => apt.date > today).length,
            confirmed: staffAppointments.filter(apt => apt.status === 'confirmed').length
        };
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold">Staff Management</h3>
                <Button variant="outline">
                    <Plus className="w-4 h-4 mr-2" />
                    Add Staff Member
                </Button>
            </div>
            
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {staff.map(member => {
                    const stats = getStaffStats(member.id);
                    
                    return (
                        <Card key={member.id} className="hover:shadow-lg transition-shadow">
                            <CardHeader>
                                <div className="flex items-center gap-3">
                                    <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                                        <User className="w-6 h-6 text-blue-600" />
                                    </div>
                                    <div>
                                        <CardTitle className="text-lg">{member.name}</CardTitle>
                                        <CardDescription>{member.role}</CardDescription>
                                    </div>
                                </div>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-4">
                                    <div className="grid grid-cols-2 gap-4 text-center">
                                        <div>
                                            <div className="text-2xl font-bold text-blue-600">{stats.today}</div>
                                            <div className="text-sm text-slate-600">Today</div>
                                        </div>
                                        <div>
                                            <div className="text-2xl font-bold text-green-600">{stats.upcoming}</div>
                                            <div className="text-sm text-slate-600">Upcoming</div>
                                        </div>
                                    </div>
                                    
                                    <div className="space-y-2">
                                        <div className="flex items-center gap-2 text-sm">
                                            <Mail className="w-4 h-4 text-slate-600" />
                                            <span>{member.email}</span>
                                        </div>
                                        <div className="flex items-center gap-2 text-sm">
                                            <Phone className="w-4 h-4 text-slate-600" />
                                            <span>{member.phone}</span>
                                        </div>
                                    </div>
                                    
                                    <div className="pt-2">
                                        <div className="flex justify-between text-sm mb-1">
                                            <span>Weekly Capacity</span>
                                            <span>{stats.total}/40</span>
                                        </div>
                                        <Progress value={(stats.total / 40) * 100} className="h-2" />
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    );
                })}
            </div>
        </div>
    );
}

// Scheduling Analytics Component
function SchedulingAnalytics({ appointments, staff, appointmentTypes }) {
    const totalAppointments = appointments.length;
    const confirmedAppointments = appointments.filter(apt => apt.status === 'confirmed').length;
    const completedAppointments = appointments.filter(apt => apt.status === 'completed').length;
    const todayAppointments = appointments.filter(apt => 
        apt.date === new Date().toISOString().split('T')[0]
    ).length;

    const typeStats = appointmentTypes.map(type => ({
        name: type.name,
        count: appointments.filter(apt => apt.type === type.name).length,
        color: type.color
    }));

    const staffStats = staff.map(member => ({
        name: member.name,
        appointments: appointments.filter(apt => apt.staff_id === member.id).length
    }));

    return (
        <div className="space-y-6">
            <h3 className="text-lg font-semibold">Scheduling Analytics</h3>
            
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                <Card>
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-slate-600">Total Appointments</p>
                                <p className="text-3xl font-bold text-blue-600">{totalAppointments}</p>
                            </div>
                            <Calendar className="w-8 h-8 text-blue-600" />
                        </div>
                    </CardContent>
                </Card>
                
                <Card>
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-slate-600">Confirmed</p>
                                <p className="text-3xl font-bold text-green-600">{confirmedAppointments}</p>
                            </div>
                            <CheckCircle className="w-8 h-8 text-green-600" />
                        </div>
                    </CardContent>
                </Card>
                
                <Card>
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-slate-600">Completed</p>
                                <p className="text-3xl font-bold text-purple-600">{completedAppointments}</p>
                            </div>
                            <UserCheck className="w-8 h-8 text-purple-600" />
                        </div>
                    </CardContent>
                </Card>
                
                <Card>
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-slate-600">Today</p>
                                <p className="text-3xl font-bold text-orange-600">{todayAppointments}</p>
                            </div>
                            <Clock className="w-8 h-8 text-orange-600" />
                        </div>
                    </CardContent>
                </Card>
            </div>
            
            <div className="grid gap-6 lg:grid-cols-2">
                <Card>
                    <CardHeader>
                        <CardTitle>Appointments by Type</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-3">
                            {typeStats.map((type, index) => (
                                <div key={index} className="flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className={`w-4 h-4 ${type.color} rounded`}></div>
                                        <span className="font-medium">{type.name}</span>
                                    </div>
                                    <Badge variant="outline">{type.count}</Badge>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>
                
                <Card>
                    <CardHeader>
                        <CardTitle>Appointments by Staff</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-3">
                            {staffStats.map((staff, index) => (
                                <div key={index} className="flex items-center justify-between">
                                    <span className="font-medium">{staff.name}</span>
                                    <div className="flex items-center gap-2">
                                        <Progress 
                                            value={(staff.appointments / totalAppointments) * 100} 
                                            className="w-20 h-2" 
                                        />
                                        <Badge variant="outline">{staff.appointments}</Badge>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}