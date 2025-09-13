import React, { useState, useEffect, useCallback } from 'react';
import { Client, User, Flow } from '@/api/entities';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { Loader2, Save, Palette, Link as LinkIcon, Settings } from 'lucide-react';
import ColorPicker from '../components/customization/ColorPicker';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

export default function ChurchBrandingPage() {
    const [client, setClient] = useState(null);
    const [flows, setFlows] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    
    const [branding, setBranding] = useState({ logo_url: '', primary_color: '#3B82F6', accent_color: '#10B981' });
    const [widgetConfig, setWidgetConfig] = useState({ plan_your_visit_flow_id: '' });

    const loadData = useCallback(async () => {
        setIsLoading(true);
        try {
            const user = await User.me();
            if (user.client_id) {
                const [clientData, flowData] = await Promise.all([
                    Client.get(user.client_id),
                    Flow.filter({ client_id: user.client_id })
                ]);
                setClient(clientData);
                setFlows(flowData);
                if (clientData.branding) {
                    setBranding(clientData.branding);
                }
                if (clientData.widget_config) {
                    setWidgetConfig(clientData.widget_config);
                }
            }
        } catch (error) {
            toast.error("Failed to load settings.");
            console.error(error);
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        loadData();
    }, [loadData]);

    const handleBrandingChange = (field, value) => {
        setBranding(prev => ({ ...prev, [field]: value }));
    };
    
    const handleWidgetConfigChange = (field, value) => {
        setWidgetConfig(prev => ({...prev, [field]: value}));
    };

    const handleSave = async () => {
        if (!client) return;
        setIsSaving(true);
        try {
            await Client.update(client.id, { branding: branding, widget_config: widgetConfig });
            toast.success("Settings saved successfully!");
        } catch (error) {
            toast.error("Failed to save settings.");
            console.error(error);
        } finally {
            setIsSaving(false);
        }
    };

    if (isLoading) {
        return <div className="p-6"><Loader2 className="w-8 h-8 animate-spin" /></div>;
    }

    return (
        <div className="p-6 max-w-4xl mx-auto space-y-8">
            <div>
                <h1 className="text-3xl font-bold">Church Branding & Settings</h1>
                <p className="text-slate-600 mt-1">Manage your church's visual identity and core feature settings.</p>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2"><Palette className="w-5 h-5 text-blue-600" /> Branding</CardTitle>
                    <CardDescription>Customize your church's logo and colors.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="space-y-2">
                        <Label htmlFor="logo-url">Logo URL</Label>
                        <Input id="logo-url" value={branding.logo_url} onChange={(e) => handleBrandingChange('logo_url', e.target.value)} placeholder="https://..." />
                        {branding.logo_url && <img src={branding.logo_url} alt="Logo Preview" className="h-16 mt-2 bg-slate-100 p-2 rounded-md border" />}
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <Label>Primary Color</Label>
                            <ColorPicker color={branding.primary_color} onChange={(color) => handleBrandingChange('primary_color', color)} />
                        </div>
                        <div className="space-y-2">
                            <Label>Accent Color</Label>
                            <ColorPicker color={branding.accent_color} onChange={(color) => handleBrandingChange('accent_color', color)} />
                        </div>
                    </div>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2"><LinkIcon className="w-5 h-5 text-green-600" /> Plan Your Visit Settings</CardTitle>
                    <CardDescription>Select which flow to use for your public "Plan Your Visit" page.</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="space-y-2">
                        <Label htmlFor="pyv-flow">Select Flow</Label>
                        <Select value={widgetConfig.plan_your_visit_flow_id || ''} onValueChange={(value) => handleWidgetConfigChange('plan_your_visit_flow_id', value)}>
                            <SelectTrigger id="pyv-flow">
                                <SelectValue placeholder="Select a flow..." />
                            </SelectTrigger>
                            <SelectContent>
                                {flows.length > 0 ? (
                                    flows.map(flow => (
                                        <SelectItem key={flow.id} value={flow.id}>
                                            {flow.meta?.name || flow.name || 'Untitled Flow'}
                                        </SelectItem>
                                    ))
                                ) : (
                                    <div className="p-4 text-center text-sm text-slate-500">No flows created yet.</div>
                                )}
                            </SelectContent>
                        </Select>
                        <p className="text-xs text-slate-500">This flow will be displayed on your public "Plan Your Visit" page.</p>
                    </div>
                </CardContent>
            </Card>

            <div className="flex justify-end">
                <Button onClick={handleSave} disabled={isSaving}>
                    {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                    Save All Settings
                </Button>
            </div>
        </div>
    );
}