import React from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { createPageUrl } from '@/utils';
import { Copy, Download, Code } from 'lucide-react';
import { toast } from 'sonner';

export default function CampShareDialog({ camp }) {
  const publicUrl = `${window.location.origin}${createPageUrl(`CampRegistrationDemo?camp_id=${camp.id}`)}`;
  
  const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(publicUrl)}&ecc=H`;
  
  const embedCode = `<iframe src="${publicUrl}" style="border:0; width:100%; height:800px;" allowpaymentrequest></iframe>`;

  const copyToClipboard = (text, type) => {
    navigator.clipboard.writeText(text);
    toast.success(`${type} copied to clipboard!`);
  };

  return (
    <div className="space-y-6 p-4">
      <div className="text-center">
        <h3 className="font-semibold mb-2">Camp Registration QR Code</h3>
        <p className="text-sm text-slate-500 mb-4">Scan this code to go to the registration page.</p>
        <div className="flex justify-center">
          <img src={qrCodeUrl} alt="Camp Registration QR Code" className="rounded-lg shadow-md" />
        </div>
        <a href={qrCodeUrl} download={`camp-qr-${camp.id}.png`}>
          <Button variant="outline" className="mt-4 gap-2">
            <Download className="w-4 h-4" />
            Download QR Code
          </Button>
        </a>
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