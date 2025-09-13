import React, { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { createPageUrl } from '@/utils';
import { Copy, Download, Code, Settings } from 'lucide-react';
import { toast } from 'sonner';
import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/dialog';
import QRCodeGenerator from '../common/QRCodeGenerator';

export default function CampShareDialog({ camp }) {
  const [showQRGenerator, setShowQRGenerator] = useState(false);
  const publicUrl = `${window.location.origin}${createPageUrl(`CampRegistrationDemo?camp_id=${camp.id}`)}`;
  
  const embedCode = `<iframe src="${publicUrl}" style="border:0; width:100%; height:800px;" allowpaymentrequest></iframe>`;

  const copyToClipboard = (text, type) => {
    navigator.clipboard.writeText(text);
    toast.success(`${type} copied to clipboard!`);
  };

  // Simple QR code preview using the same service for preview only
  const qrCodePreviewUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(publicUrl)}&ecc=H`;

  return (
    <div className="space-y-6 p-4">
      <div className="text-center">
        <h3 className="font-semibold mb-2">Camp Registration QR Code</h3>
        <p className="text-sm text-slate-500 mb-4">Scan this code to go to the registration page.</p>
        <div className="flex justify-center mb-4">
          <img src={qrCodePreviewUrl} alt="Camp Registration QR Code" className="rounded-lg shadow-md" />
        </div>
        <Dialog open={showQRGenerator} onOpenChange={setShowQRGenerator}>
          <DialogTrigger asChild>
            <Button variant="outline" className="gap-2">
              <Settings className="w-4 h-4" />
              Customize & Download QR Code
            </Button>
          </DialogTrigger>
          <QRCodeGenerator 
            url={publicUrl}
            pageId={`camp-${camp.id}`}
            initialLogoUrl={null}
          />
        </Dialog>
      </div>

      <div className="space-y-2">
        <Label>Public Registration Link</Label>
        <div className="flex gap-2">
          <Input value={publicUrl} readOnly />
          <Button variant="outline" size="icon" onClick={() => copyToClipboard(publicUrl, 'Link')}>
            <Copy className="w-4 h-4" />
          </Button>
        </div>
      </div>

      <div className="space-y-2">
        <Label>Embed Code</Label>
        <p className="text-sm text-slate-600">Add this to your website to embed the camp registration form.</p>
        <div className="flex gap-2">
          <Textarea value={embedCode} readOnly className="font-mono text-xs" rows={3} />
          <Button variant="outline" size="icon" onClick={() => copyToClipboard(embedCode, 'Embed Code')}>
            <Code className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}