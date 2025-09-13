import React, { useState, useEffect } from 'react';
import { Client, User, AttendanceRecord } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardContent, CardTitle, CardDescription } from '@/components/ui/card';
import { Loader2, ShieldAlert } from 'lucide-react';
import AttendanceForm from '../components/attendance/AttendanceForm';
import { toast } from 'sonner';

export default function AttendancePage() {
    const [client, setClient] = useState(null);
    const [user, setUser] = useState(null);
    const [records, setRecords] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const loadInitialData = async () => {
            setIsLoading(true);
            try {
                const currentUser = await User.me();
                setUser(currentUser);
                if (currentUser.client_id) {
                    const clientData = await Client.get(currentUser.client_id);
                    setClient(clientData);
                    const attendanceData = await AttendanceRecord.filter({ client_id: currentUser.client_id }, '-record_date', 100);
                    setRecords(attendanceData);
                }
            } catch (error) {
                toast.error("Failed to load attendance data.");
                console.error("Error loading data:", error);
            } finally {
                setIsLoading(false);
            }
        };
        loadInitialData();
    }, []);

    const handleRecordAdded = (newRecord) => {
        setRecords(prev => [newRecord, ...prev]);
    };
    
    const hasPermission = user?.permissions?.includes('log_attendance');

    if (isLoading) {
        return <div className="flex h-full items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-muted-foreground" /></div>;
    }

    if (!hasPermission) {
        return (
            <div className="p-6 max-w-2xl mx-auto text-center">
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center justify-center gap-2">
                           <ShieldAlert className="w-6 h-6 text-red-500" /> Access Denied
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p>You do not have permission to log attendance. Please contact your church administrator if you believe this is an error.</p>
                    </CardContent>
                </Card>
            </div>
        );
    }

    return (
        <div className="p-6 max-w-4xl mx-auto space-y-6">
            <h1 className="text-3xl font-bold">Attendance Tracker</h1>
            
            <Card>
                <CardHeader>
                    <CardTitle>Log New Attendance</CardTitle>
                    <CardDescription>Enter the attendance count for a specific service or event.</CardDescription>
                </CardHeader>
                <CardContent>
                    <AttendanceForm client={client} onRecordAdded={handleRecordAdded} />
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Recent Records</CardTitle>
                </CardHeader>
                <CardContent>
                    {/* A list or table of recent records would go here */}
                    <p>Recent attendance records will be displayed here.</p>
                </CardContent>
            </Card>
        </div>
    );
}