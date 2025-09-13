import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2, Trash2 } from 'lucide-react';
import { toast } from 'sonner';

export default function IntegrationSettingsModal({ integration, isOpen, onOpenChange, onSave, onDisconnect }) {
    const [config, setConfig] = useState({});
    const [isSaving, setIsSaving] = useState(false);
    const [isDisconnecting, setIsDisconnecting] = useState(false);
    const [client, setClient] = useState(null) // Not passed as prop, should be fetched or passed

    useEffect(() => {
        if (client && integration) {
            setConfig(client.integrations_config?.[integration.id] || {});
        }
    }, [client, integration, isOpen]);

    const handleSave = async () => {
        setIsSaving(true);
        try {
            // This is a simplified save. A real implementation might have more complex logic.
            const dataToSave = integration.fields?.length > 0 ? config : { connected: true };
            await onSave(integration.name.toLowerCase().replace(/[\.\s]/g, '_'), dataToSave);
            toast.success(`${integration.name} settings saved.`);
            onOpenChange(false);
        } catch (error) {
            toast.error(`Failed to save ${integration.name} settings.`);
        } finally {
            setIsSaving(false);
        }
    };

    const handleDisconnect = async () => {
        if (!confirm(`Are you sure you want to disconnect ${integration.name}? This will remove all saved credentials.`)) {
            return;
        }
        setIsDisconnecting(true);
        try {
            await onSave(integration.name.toLowerCase().replace(/[\.\s]/g, '_'), {});
            toast.success(`${integration.name} has been disconnected.`);
            onOpenChange(false);
        } catch (error) {
            toast.error(`Failed to disconnect ${integration.name}.`);
        } finally {
            setIsDisconnecting(false);
        }
    }

    if (!integration) return null;

    // Define fields here as they are not on the integration object from the list
    const fields = {
        'Planning Center': [{name: 'app_id', label: 'Application ID'}, {name: 'secret', label: 'Secret'}],
        'Breeze ChMS': [{name: 'subdomain', label: 'Subdomain'}, {name: 'api_key', label: 'API Key'}],
        'Mailchimp': [{name: 'api_key', label: 'API Key'}, {name: 'server_prefix', label: 'Server Prefix (e.g. us17)'}],
        'Stripe': [{name: 'api_key', label: 'Secret Key'}],
        'default': []
    }[integration.name] || [];

    return (
        <Dialog open={isOpen} onOpenChange={onOpenChange}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>{integration.name} Settings</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 py-4">
                    {fields.length > 0 ? (
                        fields.map(field => (
                            <div key={field.name}>
                                <Label htmlFor={field.name}>{field.label}</Label>
                                <Input
                                    id={field.name}
                                    value={config[field.name] || ''}
                                    onChange={(e) => setConfig(prev => ({ ...prev, [field.name]: e.target.value }))}
                                    type={field.name.includes('secret') || field.name.includes('key') ? 'password' : 'text'}
                                    placeholder={`Enter your ${field.label}`}
                                />
                            </div>
                        ))
                    ) : (
                        <p className="text-sm text-slate-500">This integration doesn't require any specific API keys to enable. Additional configuration may be available within its specific tool page.</p>
                    )}
                </div>
                <DialogFooter className="sm:justify-between">
                    <div>
                        <Button variant="destructive" onClick={handleDisconnect} disabled={isDisconnecting} className="gap-2">
                            {isDisconnecting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                            Disconnect
                        </Button>
                    </div>
                    <div className="flex gap-2">
                        <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
                        <Button onClick={handleSave} disabled={isSaving}>
                            {isSaving && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
                            Save Changes
                        </Button>
                    </div>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}