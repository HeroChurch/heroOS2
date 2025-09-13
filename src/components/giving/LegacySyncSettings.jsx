import React, { useState, useEffect } from 'react';
import { Client } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardContent, CardTitle, CardDescription } from '@/components/ui/card';
import { DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { Save, Loader2 } from 'lucide-react';

export default function GivingPlatformConnect({ client, onUpdate, onClose }) {
    const [isSaving, setIsSaving] = useState(false);
    const [integrationsConfig, setIntegrationsConfig] = useState({
        tithely: { api_key: '' },
        pushpay: { subdomain: '', api_user: '', api_password: '' }
    });

    useEffect(() => {
        if (client?.integrations_config) {
            setIntegrationsConfig(prev => ({
                ...prev,
                tithely: { ...prev.tithely, ...client.integrations_config.tithely },
                pushpay: { ...prev.pushpay, ...client.integrations_config.pushpay },
            }));
        }
    }, [client]);

    const handleInputChange = (provider, field, value) => {
        setIntegrationsConfig(prev => ({
            ...prev,
            [provider]: {
                ...prev[provider],
                [field]: value
            }
        }));
    };

    const handleSave = async () => {
        if (!client) return;
        setIsSaving(true);
        try {
            await Client.update(client.id, {
                integrations_config: {
                    ...client.integrations_config,
                    ...integrationsConfig
                }
            });
            toast.success("Giving platform settings saved successfully!");
            onUpdate(); // Refresh data on the main page
            onClose(); // Close the dialog
        } catch (error) {
            toast.error("Failed to save settings.");
        } finally {
            setIsSaving(false);
        }
    };
    
    return (
        <DialogContent>
            <DialogHeader>
                <DialogTitle>Giving Platform Connect</DialogTitle>
                <DialogDescription>
                    Connect to Tithe.ly or Pushpay/CCB to sync donations manually. HeroGive via Stripe is the recommended primary solution.
                </DialogDescription>
            </DialogHeader>
            <div className="py-4 space-y-6">
                <Card>
                    <CardHeader>
                        <CardTitle>Tithe.ly</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <Label htmlFor="tithely-api">API Key</Label>
                        <Input id="tithely-api" type="password" value={integrationsConfig.tithely?.api_key || ''} onChange={e => handleInputChange('tithely', 'api_key', e.target.value)} />
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Pushpay / Church Community Builder</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="pushpay-subdomain">CCB Subdomain</Label>
                            <Input 
                                id="pushpay-subdomain" 
                                placeholder="yourchurch" 
                                value={integrationsConfig.pushpay?.subdomain || ''} 
                                onChange={e => handleInputChange('pushpay', 'subdomain', e.target.value)} 
                            />
                             <p className="text-xs text-slate-500">Just the subdomain part of your CCB url (e.g., "yourchurch" from yourchurch.ccbchurch.com)</p>
                        </div>
                         <div className="space-y-2">
                            <Label htmlFor="pushpay-user">API User</Label>
                            <Input id="pushpay-user" value={integrationsConfig.pushpay?.api_user || ''} onChange={e => handleInputChange('pushpay', 'api_user', e.target.value)} />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="pushpay-pass">API Password</Label>
                            <Input id="pushpay-pass" type="password" value={integrationsConfig.pushpay?.api_password || ''} onChange={e => handleInputChange('pushpay', 'api_password', e.target.value)} />
                        </div>
                    </CardContent>
                </Card>
            </div>
            <DialogFooter>
                <Button onClick={handleSave} disabled={isSaving}>
                    {isSaving ? <Loader2 className="animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />}
                    Save Settings
                </Button>
            </DialogFooter>
        </DialogContent>
    );
}