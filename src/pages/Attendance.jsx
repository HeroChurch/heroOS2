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
                // Use demo user and client instead of authentication
                const demoUser = {
                    id: 'demo-user-123',
                    client_id: 'demo-client-123',
                    permissions: ['log_attendance', 'super_admin'] // Grant all permissions for demo
                };
                setUser(demoUser);
                
                const clientData = await Client.get(demoUser.client_id).catch(() => ({
                    id: demoUser.client_id,
                    name: 'Demo Church Community',
                    campuses: [{ name: 'Main Campus' }]
                }));
                setClient(clientData);
                
                const attendanceData = await AttendanceRecord.filter({ client_id: demoUser.client_id }, '-record_date', 100).catch(() => []);
                setRecords(attendanceData);
            } catch (error) {
                console.error("Error loading data:", error);
                // Set demo data instead of showing error
                setUser({
                    id: 'demo-user-123',
                    client_id: 'demo-client-123',
                    permissions: ['log_attendance', 'super_admin']
                });
                setClient({
                    id: 'demo-client-123',
                    name: 'Demo Church Community',
                    campuses: [{ name: 'Main Campus' }]
                });
                setRecords([]);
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