import React from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { createPageUrl } from '@/utils';
import { Copy, Download } from 'lucide-react';

export default function EventShareDialog({ event }) {
  const publicUrl = `${window.location.origin}${createPageUrl(`PublicEventRegistration?event_id=${event.id}`)}`;
  
  const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(publicUrl)}&ecc=H`;

  const copyToClipboard = () => {
    navigator.clipboard.writeText(publicUrl);
    alert('Link copied to clipboard!');
  };

  return (
    <div className="space-y-6 p-4">
      <div className="text-center">
        <h3 className="font-semibold mb-2">Event QR Code</h3>
        <p className="text-sm text-slate-500 mb-4">Scan this code to go to the registration page.</p>
        <div className="flex justify-center">
          <img src={qrCodeUrl} alt="Event Registration QR Code" className="rounded-lg shadow-md" />
        </div>
        <a href={qrCodeUrl} download={`event-qr-${event.id}.png`}>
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
          <Button variant="outline" size="icon" onClick={copyToClipboard}>
            <Copy className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}