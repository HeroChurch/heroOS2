import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardContent, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { QrCode, Settings, Loader2 } from 'lucide-react';
import { Client, User } from '@/api/entities';
import { createPageUrl } from '@/utils';
import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/dialog';
import QRCodeGenerator from '../common/QRCodeGenerator';
import { toast } from 'sonner';

export default function GivingQRCodeCard() {
    const [client, setClient] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [customUrl, setCustomUrl] = useState('');
    const [qrConfig, setQrConfig] = useState({});

    useEffect(() => {
        const loadClient = async () => {
            setIsLoading(true);
            try {
                const user = await User.me();
                if (user.client_id) {
                    const clientData = await Client.get(user.client_id);
                    setClient(clientData);
                    setCustomUrl(clientData.giving_config?.public_giving_url || '');
                    setQrConfig(clientData.giving_config?.qr_config || {});
                }
            } catch (error) {
                toast.error("Failed to load QR code settings.");
            } finally {
                setIsLoading(false);
            }
        };
        loadClient();
    }, []);

    const handleSaveUrl = async (newUrl) => {
        if (!client) return;
        try {
            const updatedConfig = { ...client.giving_config, public_giving_url: newUrl };
            await Client.update(client.id, { giving_config: updatedConfig });
            setCustomUrl(newUrl);
            toast.success("Custom URL saved!");
        } catch (error) {
            toast.error("Failed to save custom URL.");
        }
    };
    
    const handleSaveQrSettings = async (settings) => {
        if (!client) return;
        try {
            const updatedConfig = { ...client.giving_config, qr_config: settings };
            await Client.update(client.id, { giving_config: updatedConfig });
            setQrConfig(settings);
            toast.success("QR settings saved!");
        } catch (error) {
            toast.error("Failed to save QR settings.");
        }
    };

    const defaultGivingUrl = client ? `${new URL(window.location.origin).origin.replace('//', '//heroos.')}${createPageUrl(`PublicGiving?client_id=${client.id}`)}` : '';
    const finalUrl = customUrl || defaultGivingUrl;

    const qrCodePreviewUrl = finalUrl
        ? `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(finalUrl)}&color=${(qrConfig.color || '#000000').substring(1)}&bgcolor=${(qrConfig.bg_color || '#FFFFFF').substring(1)}`
        : null;

    if (isLoading) {
        return <Card><CardContent className="p-6 text-center"><Loader2 className="w-6 h-6 animate-spin mx-auto" /></CardContent></Card>;
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>Giving QR Code</CardTitle>
                <CardDescription>Customize and share a QR code for your giving page.</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col items-center gap-4">
                <div className="p-4 bg-white rounded-lg border w-full flex justify-center">
                    {qrCodePreviewUrl ? (
                        <img src={qrCodePreviewUrl} alt="Giving QR Code" width="200" height="200" className={qrConfig.shape === 'rounded' ? 'rounded-xl' : ''}/>
                    ) : (
                        <div className="w-[200px] h-[200px] bg-slate-100 flex items-center justify-center text-sm text-slate-500">
                            QR Code will appear here.
                        </div>
                    )}
                </div>
                <div className="w-full space-y-2">
                    <Label htmlFor="custom-url">Custom URL (Optional)</Label>
                    <div className="flex gap-2">
                        <Input 
                            id="custom-url"
                            placeholder={defaultGivingUrl}
                            value={customUrl}
                            onChange={(e) => setCustomUrl(e.target.value)}
                        />
                        <Button onClick={() => handleSaveUrl(customUrl)} variant="secondary">Save URL</Button>
                    </div>
                     <p className="text-xs text-slate-500">Leave blank to use the default HeroGive page.</p>
                </div>
                <Dialog>
                    <DialogTrigger asChild>
                         <Button variant="outline" className="w-full" disabled={!finalUrl}>
                            <Settings className="w-4 h-4 mr-2" /> Customize & Download
                        </Button>
                    </DialogTrigger>
                    <QRCodeGenerator 
                        url={finalUrl}
                        initialSettings={qrConfig}
                        pageId={`giving-${client.id}`}
                        onSaveSettings={handleSaveQrSettings}
                        initialLogoUrl={client.branding?.logo_url || client.giving_config?.qr_config?.logo_url}
                    />
                </Dialog>
            </CardContent>
        </Card>
    );
}