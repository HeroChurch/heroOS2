
import React, { useState, useEffect } from 'react';
import { PrayerRequest } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Checkbox } from '@/components/ui/checkbox';
import { Mail, Check, X } from 'lucide-react';
import { toast } from 'sonner';

export default function PrayerRequestsPage() {
    const [requests, setRequests] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [filter, setFilter] = useState('pending');
    const [wantsFollowUpFilter, setWantsFollowUpFilter] = useState(false);
    const [config, setConfig] = useState({ requires_approval: true }); // State for prayer wall settings

    useEffect(() => {
        loadRequests();
        // Potentially load initial config from backend here if needed
    }, []);

    const loadRequests = async () => {
        setIsLoading(true);
        try {
            const allRequests = await PrayerRequest.list('-created_date');
            setRequests(allRequests);
        } catch (error) {
            console.error("Failed to load prayer requests:", error);
        }
        setIsLoading(false);
    };

    const handleStatusChange = async (id, status) => {
        try {
            await PrayerRequest.update(id, { status });
            toast.success(`Request ${status}.`);
            loadRequests();
        } catch (error) {
            console.error(`Failed to ${status} request:`, error);
            toast.error(`Failed to ${status} request.`);
        }
    };

    const handleConfigChange = (key, value) => {
        setConfig(prevConfig => ({
            ...prevConfig,
            [key]: value
        }));
        // In a real application, you would also persist this change to your backend
        toast.success(`Prayer wall setting updated.`);
    };
    
    const filteredRequests = requests.filter(r => {
        const statusMatch = filter === 'all' || r.status === filter;
        const followUpMatch = !wantsFollowUpFilter || r.wants_follow_up === true;
        return statusMatch && followUpMatch;
    });

    return (
        <div className="p-6 max-w-4xl mx-auto space-y-6">
            <CardHeader className="p-0">
                <CardTitle>Prayer Request Management</CardTitle>
                <CardDescription>Review, approve, and manage prayer requests submitted by your community.</CardDescription>
            </CardHeader>

            <Card>
                <CardHeader>
                    <div className="flex justify-between items-center">
                        <CardTitle>Requests</CardTitle>
                        <div className="flex items-center gap-4">
                             <div className="flex items-center space-x-2">
                                <Checkbox 
                                    id="follow-up-filter" 
                                    checked={wantsFollowUpFilter} 
                                    onCheckedChange={setWantsFollowUpFilter}
                                />
                                <Label htmlFor="follow-up-filter" className="text-sm font-medium">
                                    Follow-up Requested
                                </Label>
                            </div>
                            <Tabs value={filter} onValueChange={setFilter}>
                                <TabsList>
                                    <TabsTrigger value="pending">Pending</TabsTrigger>
                                    <TabsTrigger value="approved">Approved</TabsTrigger>
                                    <TabsTrigger value="archived">Archived</TabsTrigger>
                                </TabsList>
                            </Tabs>
                        </div>
                    </div>
                </CardHeader>
                <CardContent>
                    {isLoading ? (
                        <p className="text-center text-slate-500 py-8">Loading requests...</p>
                    ) : filteredRequests.length === 0 ? (
                        <p className="text-center text-slate-500 py-8">No requests match the current filter.</p>
                    ) : (
                        <div className="space-y-4">
                            {filteredRequests.map(req => (
                                <Card key={req.id}>
                                    <CardContent className="p-4 flex justify-between items-start">
                                        <div className="space-y-2 flex-1">
                                            <p className="text-slate-800">{req.request_text}</p>
                                            <div className="flex items-center gap-4 text-xs text-slate-500">
                                                <span>Submitted by: {req.is_anonymous && req.allow_on_wall ? 'Anonymous' : req.submitted_by_name || 'Anonymous'}</span>
                                                <span>{new Date(req.created_date).toLocaleString()}</span>
                                                {req.wants_follow_up && (
                                                    <span className="flex items-center gap-1 text-blue-600 font-semibold">
                                                        <Mail className="w-3 h-3" /> Follow-up Requested
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                        {req.status === 'pending' && (
                                            <div className="flex gap-2 ml-4">
                                                <Button size="icon" variant="outline" className="h-8 w-8 text-green-600" onClick={() => handleStatusChange(req.id, 'approved')}><Check className="w-4 h-4" /></Button>
                                                <Button size="icon" variant="outline" className="h-8 w-8 text-red-600" onClick={() => handleStatusChange(req.id, 'archived')}><X className="w-4 h-4" /></Button>
                                            </div>
                                        )}
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    )}
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Prayer Wall Settings</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="flex items-center justify-between p-4 border rounded-lg">
                        <Label htmlFor="requires-approval">Require approval for Prayer Wall posts</Label>
                        <Switch id="requires-approval" checked={config.requires_approval} onCheckedChange={(val) => handleConfigChange('requires_approval', val)} />
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
