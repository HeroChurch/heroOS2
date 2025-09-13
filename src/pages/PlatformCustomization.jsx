import React, { useState, useEffect, useMemo } from 'react';
import { Client, User } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Save, Loader2, Settings, LayoutDashboard, Users, HeartHandshake, Route, BookOpen, Heart, UserPlus, Church, Calendar, ClipboardCheck, Ticket, Plane, ClipboardList, Mail, MessageSquare, Hash, QrCode, BarChart3, Link as LinkIcon, Megaphone, Wifi, MessageCircle, ClipboardPen, CalendarClock, DollarSign, FileText, Database, Shield, CreditCard, Edit, LifeBuoy, Bot, Palette, Zap, Image, BookUser, BarChart, Server } from 'lucide-react';

// This should ideally be shared with layout.js or be in a constants file
const ALL_TOOLS = [
  { title: "Dashboard", icon: LayoutDashboard, section: "core" },
  { title: "Team Management", icon: Users, section: "people" },
  { title: "Members Database", icon: BookUser, section: "people" },
  { title: "Volunteer Management", icon: HeartHandshake, section: "people" },
  { title: "User Permissions", icon: Shield, section: "people" },
  { title: "Next Steps Tracker", icon: Route, section: "ministry" },
  { title: "Bible Reading Plans", icon: BookOpen, section: "ministry" },
  { title: "Prayer Requests", icon: Heart, section: "ministry" },
  { title: "Small Groups", icon: UserPlus, section: "ministry" },
  { title: "Baptism Management", icon: Church, section: "ministry" },
  { title: "Ministries", icon: Users, section: "ministry" },
  { title: "Visitor Directory", icon: Calendar, section: "visitors" },
  { title: "Check-in Station", icon: ClipboardCheck, section: "visitors" },
  { title: "Kids Check-in", icon: Users, section: "visitors" },
  { title: "Events & Registration", icon: Ticket, section: "events" },
  { title: "Camps & Missions", icon: Plane, section: "events" },
  { title: "Camp & Mission Registrations", icon: ClipboardList, section: "events" },
  { title: "Visitor Communication", icon: Mail, section: "communications" },
  { title: "Follow-up Campaigns", icon: Mail, section: "communications" },
  { title: "Bulk SMS / MMS", icon: MessageSquare, section: "communications" },
  { title: "Social Media Scheduler", icon: Hash, section: "communications" },
  { title: "Digital Connection Card", icon: QrCode, section: "online" },
  { title: "Website Analyzer", icon: BarChart3, section: "online" },
  { title: "Link Hub (Bio Link)", icon: LinkIcon, section: "online" },
  { title: "Announcement Bar", icon: Megaphone, section: "online" },
  { title: "Guest WiFi Splash Page", icon: Wifi, section: "online" },
  { title: "Live Stream Chat", icon: MessageCircle, section: "online" },
  { title: "Service Planning", icon: ClipboardPen, section: "services" },
  { title: "Attendance Tracker", icon: BarChart, section: "services" },
  { title: "Leadership Scheduling", icon: CalendarClock, section: "services" },
  { title: "Giving & Donations", icon: DollarSign, section: "giving" },
  { title: "Analytics", icon: BarChart3, section: "analytics" },
  { title: "Surveys & Feedback", icon: FileText, section: "analytics" },
  { title: "Automations", icon: Bot, section: "automations" },
  { title: "Church Branding", icon: Palette, section: "settings" },
  { title: "Email Templates", icon: Mail, section: "settings" },
  { title: "Integrations", icon: Zap, section: "settings" },
  { title: "Payment Settings", icon: CreditCard, section: "settings" },
  { title: "Media Library", icon: Image, section: "settings" },
];

const SECTIONS = [
  { key: 'core', label: 'Home' },
  { key: 'people', label: 'People' },
  { key: 'ministry', label: 'Ministry & Discipleship' },
  { key: 'visitors', label: 'Visitors & Check-in' },
  { key: 'events', label: 'Events & Camps' },
  { key: 'communications', label: 'Communications' },
  { key: 'online', label: 'Online Presence' },
  { key: 'services', label: 'Services' },
  { key: 'giving', label: 'Giving' },
  { key: 'analytics', label: 'Analytics & Reports' },
  { key: 'automations', label: 'Automations'},
  { key: 'settings', label: 'Church Settings' },
];

export default function PlatformCustomizationPage() {
    const [client, setClient] = useState(null);
    const [enabledTools, setEnabledTools] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        const loadClientData = async () => {
            setIsLoading(true);
            try {
                const currentUser = await User.me();
                if (currentUser.client_id) {
                    const clientData = await Client.get(currentUser.client_id);
                    setClient(clientData);
                    setEnabledTools(clientData.enabled_tools || ALL_TOOLS.map(t => t.title));
                }
            } catch (error) {
                console.error("Failed to load client data:", error);
            }
            setIsLoading(false);
        };
        loadClientData();
    }, []);

    const handleToggleTool = (toolTitle) => {
        setEnabledTools(prev =>
            prev.includes(toolTitle)
                ? prev.filter(t => t !== toolTitle)
                : [...prev, toolTitle]
        );
    };
    
    const handleToggleSection = (sectionKey, isEnabled) => {
        const sectionTools = ALL_TOOLS.filter(t => t.section === sectionKey).map(t => t.title);
        if (isEnabled) {
            setEnabledTools(prev => [...new Set([...prev, ...sectionTools])]);
        } else {
            setEnabledTools(prev => prev.filter(t => !sectionTools.includes(t)));
        }
    };

    const handleSave = async () => {
        if (!client) return;
        setIsSaving(true);
        try {
            await Client.update(client.id, { enabled_tools: enabledTools });
            alert('Customizations saved successfully!');
        } catch (error) {
            console.error("Failed to save customizations:", error);
            alert('An error occurred while saving. Please try again.');
        }
        setIsSaving(false);
    };

    if (isLoading) {
        return <div className="flex justify-center items-center h-64"><Loader2 className="w-8 h-8 animate-spin" /></div>;
    }

    if (!client) {
        return <p>No client data found. Please associate your user with a client.</p>;
    }

    return (
        <div className="p-6 max-w-4xl mx-auto space-y-8">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-foreground flex items-center gap-3">
                        <Server className="w-8 h-8 text-primary"/>
                        Platform Customization
                    </h1>
                    <p className="text-muted-foreground mt-1">
                        Enable or disable tools to tailor the sidebar for your team.
                    </p>
                </div>
                <Button onClick={handleSave} disabled={isSaving}>
                    {isSaving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
                    Save Changes
                </Button>
            </div>

            <div className="space-y-6">
                {SECTIONS.map(section => {
                    const sectionTools = ALL_TOOLS.filter(tool => tool.section === section.key);
                    if (sectionTools.length === 0) return null;
                    
                    const allInSectionEnabled = sectionTools.every(tool => enabledTools.includes(tool.title));

                    return (
                        <Card key={section.key}>
                            <CardHeader>
                                <div className="flex items-center justify-between">
                                     <CardTitle>{section.label}</CardTitle>
                                     <div className="flex items-center space-x-2">
                                        <Label htmlFor={`section-${section.key}`}>{allInSectionEnabled ? 'Disable All' : 'Enable All'}</Label>
                                        <Switch
                                            id={`section-${section.key}`}
                                            checked={allInSectionEnabled}
                                            onCheckedChange={(checked) => handleToggleSection(section.key, checked)}
                                        />
                                    </div>
                                </div>
                            </CardHeader>
                            <CardContent className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                {sectionTools.map(tool => (
                                    <div key={tool.title} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                                        <div className="flex items-center gap-3">
                                            <tool.icon className="w-5 h-5 text-muted-foreground" />
                                            <Label htmlFor={tool.title}>{tool.title}</Label>
                                        </div>
                                        <Switch
                                            id={tool.title}
                                            checked={enabledTools.includes(tool.title)}
                                            onCheckedChange={() => handleToggleTool(tool.title)}
                                        />
                                    </div>
                                ))}
                            </CardContent>
                        </Card>
                    )
                })}
            </div>
        </div>
    );
}