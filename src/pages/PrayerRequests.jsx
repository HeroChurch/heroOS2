
import React, { useState, useEffect } from 'react';
import { PrayerRequest } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Checkbox } from '@/components/ui/checkbox';
import { Mail, Check, X, Eye, Code, Settings } from 'lucide-react';
import { toast } from 'sonner';

export default function PrayerRequestsPage() {
    const [requests, setRequests] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [filter, setFilter] = useState('pending');
    const [wantsFollowUpFilter, setWantsFollowUpFilter] = useState(false);
    const [config, setConfig] = useState({ 
        requires_approval: true,
        allow_anonymous: true,
        show_prayer_count: true,
        form_title: 'Submit Prayer Request',
        form_description: 'We would love to pray for you! Share your request below.',
        success_message: 'Thank you for your prayer request. Our team will be praying for you.',
        wall_title: 'Prayer Wall',
        wall_subtitle: 'Join us in prayer for our community'
    }); // State for prayer wall settings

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

    // Get approved requests for preview
    const approvedRequests = requests.filter(r => r.status === 'approved' && r.allow_on_wall);

    return (
        <div className="p-6 max-w-6xl mx-auto space-y-6">
            <CardHeader className="p-0">
                <CardTitle>Prayer Request Management</CardTitle>
                <CardDescription>Review, approve, and manage prayer requests submitted by your community.</CardDescription>
            </CardHeader>

            <Tabs defaultValue="requests" className="w-full">
                <TabsList className="grid w-full grid-cols-4">
                    <TabsTrigger value="requests">Requests</TabsTrigger>
                    <TabsTrigger value="preview">Live Preview</TabsTrigger>
                    <TabsTrigger value="forms">Forms</TabsTrigger>
                    <TabsTrigger value="embed">Embed Codes</TabsTrigger>
                </TabsList>
                
                <TabsContent value="requests" className="mt-6">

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

                </TabsContent>

                <TabsContent value="preview" className="mt-6">
                    <Card>
                        <CardHeader>
                            <div className="flex items-center gap-2">
                                <Eye className="w-5 h-5"/>
                                <CardTitle>Prayer Wall Live Preview</CardTitle>
                            </div>
                            <CardDescription>This is how your prayer wall will appear to visitors</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="border rounded-lg p-6 bg-slate-50 min-h-96">
                                <div className="text-center mb-8">
                                    <h2 className="text-2xl font-bold text-slate-800 mb-2">{config.wall_title}</h2>
                                    <p className="text-slate-600">{config.wall_subtitle}</p>
                                </div>
                                
                                {approvedRequests.length === 0 ? (
                                    <div className="text-center py-12">
                                        <p className="text-slate-500">No approved prayer requests to display yet.</p>
                                        <p className="text-sm text-slate-400 mt-2">Approve some requests to see them appear here.</p>
                                    </div>
                                ) : (
                                    <div className="grid gap-4 md:grid-cols-2">
                                        {approvedRequests.slice(0, 6).map(request => (
                                            <div key={request.id} className="bg-white p-4 rounded-lg shadow-sm border">
                                                <p className="text-slate-800 mb-3">{request.request_text}</p>
                                                <div className="flex justify-between items-center text-sm">
                                                    <span className="text-slate-500">
                                                        {request.is_anonymous ? 'Anonymous' : request.submitted_by_name}
                                                    </span>
                                                    {config.show_prayer_count && (
                                                        <div className="flex items-center gap-1 text-red-600">
                                                            <span>❤️</span>
                                                            <span>{request.prayer_count || 0}</span>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="forms" className="mt-6">
                    <Card>
                        <CardHeader>
                            <div className="flex items-center gap-2">
                                <Settings className="w-5 h-5"/>
                                <CardTitle>Prayer Request Form Settings</CardTitle>
                            </div>
                            <CardDescription>Customize your prayer request form and wall appearance</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div className="grid md:grid-cols-2 gap-6">
                                <div className="space-y-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="form-title">Form Title</Label>
                                        <input
                                            id="form-title"
                                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                            value={config.form_title}
                                            onChange={(e) => handleConfigChange('form_title', e.target.value)}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="form-description">Form Description</Label>
                                        <textarea
                                            id="form-description"
                                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                            rows={3}
                                            value={config.form_description}
                                            onChange={(e) => handleConfigChange('form_description', e.target.value)}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="success-message">Success Message</Label>
                                        <textarea
                                            id="success-message"
                                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                            rows={2}
                                            value={config.success_message}
                                            onChange={(e) => handleConfigChange('success_message', e.target.value)}
                                        />
                                    </div>
                                </div>
                                <div className="space-y-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="wall-title">Prayer Wall Title</Label>
                                        <input
                                            id="wall-title"
                                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                            value={config.wall_title}
                                            onChange={(e) => handleConfigChange('wall_title', e.target.value)}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="wall-subtitle">Prayer Wall Subtitle</Label>
                                        <input
                                            id="wall-subtitle"
                                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                            value={config.wall_subtitle}
                                            onChange={(e) => handleConfigChange('wall_subtitle', e.target.value)}
                                        />
                                    </div>
                                    <div className="space-y-4 pt-4">
                                        <div className="flex items-center justify-between p-3 border rounded-lg">
                                            <Label htmlFor="requires-approval">Require approval for posts</Label>
                                            <Switch id="requires-approval" checked={config.requires_approval} onCheckedChange={(val) => handleConfigChange('requires_approval', val)} />
                                        </div>
                                        <div className="flex items-center justify-between p-3 border rounded-lg">
                                            <Label htmlFor="allow-anonymous">Allow anonymous requests</Label>
                                            <Switch id="allow-anonymous" checked={config.allow_anonymous} onCheckedChange={(val) => handleConfigChange('allow_anonymous', val)} />
                                        </div>
                                        <div className="flex items-center justify-between p-3 border rounded-lg">
                                            <Label htmlFor="show-prayer-count">Show prayer count</Label>
                                            <Switch id="show-prayer-count" checked={config.show_prayer_count} onCheckedChange={(val) => handleConfigChange('show_prayer_count', val)} />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="embed" className="mt-6">
                    <Card>
                        <CardHeader>
                            <div className="flex items-center gap-2">
                                <Code className="w-5 h-5"/>
                                <CardTitle>Embed Codes</CardTitle>
                            </div>
                            <CardDescription>Copy these codes to embed the prayer wall and request form on your website</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div className="space-y-4">
                                <div>
                                    <Label className="text-base font-semibold">Prayer Wall Embed Code</Label>
                                    <p className="text-sm text-slate-600 mb-2">Embed the prayer wall on any webpage</p>
                                    <div className="bg-slate-100 p-4 rounded-lg font-mono text-sm">
                                        <code>{`<iframe src="${window.location.origin}/public-prayer-wall?client_id=your_client_id&view=widget" width="100%" height="600" frameborder="0"></iframe>`}</code>
                                    </div>
                                    <Button 
                                        variant="outline" 
                                        size="sm" 
                                        className="mt-2"
                                        onClick={() => {
                                            navigator.clipboard.writeText(`<iframe src="${window.location.origin}/public-prayer-wall?client_id=your_client_id&view=widget" width="100%" height="600" frameborder="0"></iframe>`);
                                            toast.success('Embed code copied to clipboard!');
                                        }}
                                    >
                                        Copy Code
                                    </Button>
                                </div>
                                
                                <div>
                                    <Label className="text-base font-semibold">Prayer Request Form Link</Label>
                                    <p className="text-sm text-slate-600 mb-2">Direct link to the prayer request submission form</p>
                                    <div className="bg-slate-100 p-4 rounded-lg font-mono text-sm">
                                        <code>{`${window.location.origin}/prayer-request-form?client_id=your_client_id`}</code>
                                    </div>
                                    <Button 
                                        variant="outline" 
                                        size="sm" 
                                        className="mt-2"
                                        onClick={() => {
                                            navigator.clipboard.writeText(`${window.location.origin}/prayer-request-form?client_id=your_client_id`);
                                            toast.success('Link copied to clipboard!');
                                        }}
                                    >
                                        Copy Link
                                    </Button>
                                </div>

                                <div>
                                    <Label className="text-base font-semibold">JavaScript Widget</Label>
                                    <p className="text-sm text-slate-600 mb-2">Advanced embed with floating button</p>
                                    <div className="bg-slate-100 p-4 rounded-lg font-mono text-sm">
                                        <code>{`<script>
(function() {
  var script = document.createElement('script');
  script.src = '${window.location.origin}/widget.js';
  script.setAttribute('data-client-id', 'your_client_id');
  script.setAttribute('data-type', 'prayer-requests');
  document.head.appendChild(script);
})();
</script>`}</code>
                                    </div>
                                    <Button 
                                        variant="outline" 
                                        size="sm" 
                                        className="mt-2"
                                        onClick={() => {
                                            navigator.clipboard.writeText(`<script>\n(function() {\n  var script = document.createElement('script');\n  script.src = '${window.location.origin}/widget.js';\n  script.setAttribute('data-client-id', 'your_client_id');\n  script.setAttribute('data-type', 'prayer-requests');\n  document.head.appendChild(script);\n})();\n</script>`);
                                            toast.success('Widget code copied to clipboard!');
                                        }}
                                    >
                                        Copy Code
                                    </Button>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>
        </div>
    );
}
