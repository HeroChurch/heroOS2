import React, { useState, useEffect } from 'react';
import { Client, User } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { Loader2, Plus, Trash2, Megaphone, Copy, Save } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import ColorPicker from '../components/customization/ColorPicker';
import LivePreviewTicker from '../components/customization/LivePreviewTicker';

export default function AnnouncementBarPage() {
    const [client, setClient] = useState(null);
    const [announcements, setAnnouncements] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        loadClient();
    }, []);

    const loadClient = async () => {
        setIsLoading(true);
        try {
            const user = await User.me().catch(() => ({ client_id: "demo_client_123" }));
            if (user.client_id) {
                const clientData = await Client.get(user.client_id).catch(() => ({
                    id: "demo_client_123",
                    name: "Demo Church",
                    announcements: [
                        {
                            id: "ann_demo_1",
                            message: "Welcome to our Sunday service at 10 AM!",
                            link_text: "Learn More",
                            link_url: "https://example.com/service",
                            is_enabled: true,
                            background_color: "#3B82F6",
                            text_color: "#FFFFFF"
                        }
                    ]
                }));
                setClient(clientData);
                setAnnouncements(clientData.announcements || []);
            }
        } catch (error) {
            toast.error("Failed to load settings.");
        } finally {
            setIsLoading(false);
        }
    };

    const handleAnnouncementChange = (id, field, value) => {
        setAnnouncements(prev => prev.map(ann => ann.id === id ? { ...ann, [field]: value } : ann));
    };

    const addAnnouncement = () => {
        setAnnouncements(prev => [...prev, { id: `ann_${Date.now()}`, message: '', link_text: '', link_url: '', is_enabled: true, background_color: '#3B82F6', text_color: '#FFFFFF' }]);
    };
    
    const removeAnnouncement = (id) => {
        setAnnouncements(prev => prev.filter(ann => ann.id !== id));
    };

    const handleSave = async () => {
        try {
            await Client.update(client.id, { announcements });
            toast.success("Announcements saved successfully!");
        } catch (error) {
            toast.error("Failed to save announcements.");
        }
    };

    const embedCode = `<script src="${window.location.origin}/api/functions/announcementBarScript?client_id=${client?.id}" async defer></script>`;

    const copyEmbedCode = () => {
        navigator.clipboard.writeText(embedCode);
        toast.success("Embed code copied!");
    };

    if (isLoading) {
        return <div className="flex justify-center items-center h-full"><Loader2 className="w-8 h-8 animate-spin" /></div>;
    }

    return (
        <div className="p-6 max-w-7xl mx-auto">
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900">Announcement Bar</h1>
                    <p className="text-slate-600 mt-1">Manage the announcements displayed at the top of your public-facing pages.</p>
                </div>
                 <Button onClick={handleSave}>
                    <Save className="w-4 h-4 mr-2" /> Save Changes
                </Button>
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-6">
                    {announcements.map(ann => (
                        <Card key={ann.id}>
                            <CardHeader className="flex flex-row justify-between items-center">
                                <CardTitle className="flex items-center gap-2"><Megaphone /> Announcement</CardTitle>
                                 <div className="flex items-center gap-4">
                                    <Switch
                                        checked={ann.is_enabled}
                                        onCheckedChange={(checked) => handleAnnouncementChange(ann.id, 'is_enabled', checked)}
                                    />
                                    <Button variant="destructive" size="icon" onClick={() => removeAnnouncement(ann.id)}><Trash2 className="w-4 h-4" /></Button>
                                </div>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="space-y-2">
                                    <Label>Message</Label>
                                    <Input value={ann.message} onChange={(e) => handleAnnouncementChange(ann.id, 'message', e.target.value)} />
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label>Link Text (Optional)</Label>
                                        <Input value={ann.link_text} onChange={(e) => handleAnnouncementChange(ann.id, 'link_text', e.target.value)} />
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Link URL (Optional)</Label>
                                        <Input type="url" value={ann.link_url} onChange={(e) => handleAnnouncementChange(ann.id, 'link_url', e.target.value)} />
                                    </div>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label>Background Color</Label>
                                        <ColorPicker color={ann.background_color || '#3B82F6'} onChange={(color) => handleAnnouncementChange(ann.id, 'background_color', color)} />
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Text Color</Label>
                                        <ColorPicker color={ann.text_color || '#FFFFFF'} onChange={(color) => handleAnnouncementChange(ann.id, 'text_color', color)} />
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    ))}

                    <Button variant="outline" onClick={addAnnouncement} className="w-full border-dashed">
                        <Plus className="w-4 h-4 mr-2" /> Add Another Announcement
                    </Button>
                    
                    <Card>
                        <CardHeader>
                            <CardTitle>Embed Code</CardTitle>
                            <CardDescription>
                            Paste this code into the &lt;body&gt; of your website to display the announcement bar.
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="bg-slate-100 p-4 rounded-md">
                                <pre className="text-sm text-slate-800 break-all overflow-x-auto">
                                    <code>{embedCode}</code>
                                </pre>
                            </div>
                            <Button onClick={copyEmbedCode} className="mt-4 gap-2">
                                <Copy className="h-4 w-4" /> Copy Code
                            </Button>
                        </CardContent>
                    </Card>
                </div>
                
                <div className="lg:col-span-1">
                    <div className="sticky top-6">
                        <LivePreviewTicker announcements={announcements} />
                    </div>
                </div>
            </div>
        </div>
    );
}