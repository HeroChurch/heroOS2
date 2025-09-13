import React, { useState } from 'react';
import { DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Clipboard, Check, QrCode, Download } from 'lucide-react';
import { toast } from 'sonner';
import { createPageUrl } from '@/utils';
import QRCodeGenerator from '../common/QRCodeGenerator';

export default function ShareFlowDialog({ flow, client }) {
    const [copied, setCopied] = useState(null);

    if (!flow || !client) return null;

    const publicUrl = `${window.location.origin}${createPageUrl(`PublicFlow?id=${flow.id}`)}`;
    const embedCode = `<iframe src="${publicUrl}" style="border:0; width:100%; height:800px;" allowpaymentrequest></iframe>`;

    const copyToClipboard = (text, type) => {
        navigator.clipboard.writeText(text);
        setCopied(type);
        toast.success(`${type} copied to clipboard!`);
        setTimeout(() => setCopied(null), 2000);
    };

    const handleDownloadQR = () => {
        const canvas = document.getElementById('flow-qr-code')?.querySelector('canvas');
        if (canvas) {
            const pngUrl = canvas.toDataURL("image/png").replace("image/png", "image/octet-stream");
            let downloadLink = document.createElement("a");
            downloadLink.href = pngUrl;
            downloadLink.download = `${flow.name}-qr-code.png`;
            document.body.appendChild(downloadLink);
            downloadLink.click();
            document.body.removeChild(downloadLink);
        }
    };

    return (
        <DialogContent className="sm:max-w-[600px]">
            <DialogHeader>
                <DialogTitle>Share Flow: {flow.name}</DialogTitle>
                <DialogDescription>Share this flow with a direct link, embed it on your website, or use the QR code.</DialogDescription>
            </DialogHeader>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4">
                <div className="md:col-span-2 space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="direct-link">Direct Link</Label>
                        <div className="flex gap-2">
                            <Input id="direct-link" value={publicUrl} readOnly />
                            <Button size="icon" variant="outline" onClick={() => copyToClipboard(publicUrl, 'Link')}>
                                {copied === 'Link' ? <Check className="w-4 h-4 text-green-600" /> : <Clipboard className="w-4 h-4" />}
                            </Button>
                        </div>
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="embed-code">Embed Code</Label>
                        <div className="flex gap-2">
                            <Textarea id="embed-code" value={embedCode} readOnly className="h-24 font-mono text-xs" />
                            <Button size="icon" variant="outline" onClick={() => copyToClipboard(embedCode, 'Embed Code')}>
                                {copied === 'Embed Code' ? <Check className="w-4 h-4 text-green-600" /> : <Clipboard className="w-4 h-4" />}
                            </Button>
                        </div>
                    </div>
                </div>
                <div className="space-y-2 text-center">
                    <Label>QR Code</Label>
                    <div id="flow-qr-code" className="p-2 bg-white rounded-lg border inline-block">
                        <QRCodeGenerator value={publicUrl} size={150} />
                    </div>
                    <Button onClick={handleDownloadQR} variant="outline" size="sm" className="w-full mt-2">
                        <Download className="w-4 h-4 mr-2" /> Download
                    </Button>
                </div>
            </div>
        </DialogContent>
    );
}