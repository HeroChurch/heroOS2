import React, { useState } from 'react';
import { DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Clipboard, Check, QrCode, Download, Code, ExternalLink, Settings, Smartphone } from 'lucide-react';
import { toast } from 'sonner';
import { createPageUrl } from '@/utils';
import QRCode from 'react-qr-code';
import QRCodeGenerator from '../common/QRCodeGenerator';

export default function ShareFlowDialog({ flow, client }) {
    const [copied, setCopied] = useState(null);
    const [embedSize, setEmbedSize] = useState('800x600');
    const [qrSettings, setQrSettings] = useState({
        foreground_color: '#000000',
        background_color: '#FFFFFF',
        size: 256
    });
    const [showAdvancedQR, setShowAdvancedQR] = useState(false);

    if (!flow || !client) return null;

    const baseUrl = window.location.origin;
    const publicUrl = `${baseUrl}${createPageUrl(`PublicFlow?id=${flow.id}`)}`;
    const planVisitUrl = `${baseUrl}${createPageUrl(`PublicPlanYourVisit?client_id=${client.id}&flow_id=${flow.id}`)}`;
    
    // Generate different embed codes based on size
    const embedSizes = {
        '400x500': { width: '400px', height: '500px' },
        '600x700': { width: '600px', height: '700px' },
        '800x600': { width: '800px', height: '600px' },
        '100%x600': { width: '100%', height: '600px' },
        '100%x800': { width: '100%', height: '800px' },
        'responsive': { width: '100%', height: '600px', responsive: true }
    };

    const selectedSize = embedSizes[embedSize];
    const embedCode = selectedSize.responsive 
        ? `<div style="position: relative; width: 100%; height: 0; padding-bottom: 75%;"><iframe src="${publicUrl}" style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; border: 0;" allowpaymentrequest></iframe></div>`
        : `<iframe src="${publicUrl}" style="border:0; width:${selectedSize.width}; height:${selectedSize.height};" allowpaymentrequest></iframe>`;

    // WordPress/General CMS shortcode
    const wordpressShortcode = `[heroflow id="${flow.id}" width="${selectedSize.width}" height="${selectedSize.height}"]`;
    
    // Direct JavaScript embed
    const jsEmbedCode = `<script>
(function() {
    var iframe = document.createElement('iframe');
    iframe.src = '${publicUrl}';
    iframe.style.border = '0';
    iframe.style.width = '${selectedSize.width}';
    iframe.style.height = '${selectedSize.height}';
    iframe.allowPaymentRequest = true;
    document.getElementById('heroflow-container').appendChild(iframe);
})();
</script>
<div id="heroflow-container"></div>`;

    const copyToClipboard = (text, type) => {
        navigator.clipboard.writeText(text);
        setCopied(type);
        toast.success(`${type} copied to clipboard!`);
        setTimeout(() => setCopied(null), 2000);
    };

    const handleQrDownload = () => {
        // Use the react-qr-code to generate a clean SVG and convert to PNG
        const svg = document.querySelector('#simple-qr-code svg');
        if (svg) {
            const svgData = new XMLSerializer().serializeToString(svg);
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            const img = new Image();
            
            canvas.width = qrSettings.size;
            canvas.height = qrSettings.size;
            
            img.onload = function() {
                ctx.fillStyle = qrSettings.background_color;
                ctx.fillRect(0, 0, canvas.width, canvas.height);
                ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
                
                const pngUrl = canvas.toDataURL('image/png');
                const downloadLink = document.createElement('a');
                downloadLink.href = pngUrl;
                downloadLink.download = `${flow.name.replace(/[^a-zA-Z0-9]/g, '_')}_qr_code.png`;
                document.body.appendChild(downloadLink);
                downloadLink.click();
                document.body.removeChild(downloadLink);
            };
            
            img.src = 'data:image/svg+xml;base64,' + btoa(svgData);
        }
    };

    const shareOptions = [
        {
            title: 'WhatsApp',
            url: `https://wa.me/?text=${encodeURIComponent(`Check out this form: ${publicUrl}`)}`,
            icon: '📱'
        },
        {
            title: 'Email',
            url: `mailto:?subject=${encodeURIComponent(flow.name)}&body=${encodeURIComponent(`Please fill out this form: ${publicUrl}`)}`,
            icon: '📧'
        },
        {
            title: 'Facebook',
            url: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(publicUrl)}`,
            icon: '📘'
        },
        {
            title: 'Twitter',
            url: `https://twitter.com/intent/tweet?url=${encodeURIComponent(publicUrl)}&text=${encodeURIComponent(flow.name)}`,
            icon: '🐦'
        }
    ];

    return (
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                    <ExternalLink className="w-5 h-5" />
                    Share Flow: {flow.name}
                </DialogTitle>
                <DialogDescription>
                    Share this conversational flow with a direct link, embed it on your website, or use QR codes for mobile access.
                </DialogDescription>
            </DialogHeader>
            
            <Tabs defaultValue="links" className="w-full">
                <TabsList className="grid w-full grid-cols-4">
                    <TabsTrigger value="links">Direct Links</TabsTrigger>
                    <TabsTrigger value="embed">Embed Codes</TabsTrigger>
                    <TabsTrigger value="qr">QR Codes</TabsTrigger>
                    <TabsTrigger value="social">Social Share</TabsTrigger>
                </TabsList>

                <TabsContent value="links" className="space-y-4">
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-lg">Direct Access Links</CardTitle>
                            <CardDescription>Direct URLs for sharing via email, messaging, or social media</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="flow-url">Flow URL</Label>
                                <div className="flex gap-2">
                                    <Input id="flow-url" value={publicUrl} readOnly />
                                    <Button size="icon" variant="outline" onClick={() => copyToClipboard(publicUrl, 'Flow URL')}>
                                        {copied === 'Flow URL' ? <Check className="w-4 h-4 text-green-600" /> : <Clipboard className="w-4 h-4" />}
                                    </Button>
                                </div>
                            </div>
                            
                            <div className="space-y-2">
                                <Label htmlFor="visit-url">Plan Your Visit URL</Label>
                                <div className="flex gap-2">
                                    <Input id="visit-url" value={planVisitUrl} readOnly />
                                    <Button size="icon" variant="outline" onClick={() => copyToClipboard(planVisitUrl, 'Visit URL')}>
                                        {copied === 'Visit URL' ? <Check className="w-4 h-4 text-green-600" /> : <Clipboard className="w-4 h-4" />}
                                    </Button>
                                </div>
                                <p className="text-xs text-muted-foreground">Branded URL for church visit planning</p>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="embed" className="space-y-4">
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-lg">Website Embed Options</CardTitle>
                            <CardDescription>Embed this flow directly into your website or app</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-2">
                                <Label>Embed Size</Label>
                                <Select value={embedSize} onValueChange={setEmbedSize}>
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="400x500">Small (400×500px)</SelectItem>
                                        <SelectItem value="600x700">Medium (600×700px)</SelectItem>
                                        <SelectItem value="800x600">Large (800×600px)</SelectItem>
                                        <SelectItem value="100%x600">Full Width × 600px</SelectItem>
                                        <SelectItem value="100%x800">Full Width × 800px</SelectItem>
                                        <SelectItem value="responsive">Responsive (Recommended)</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-4">
                                <div className="space-y-2">
                                    <Label htmlFor="iframe-code">HTML iframe Code</Label>
                                    <div className="flex gap-2">
                                        <Textarea 
                                            id="iframe-code" 
                                            value={embedCode} 
                                            readOnly 
                                            className="h-20 font-mono text-xs" 
                                        />
                                        <Button size="icon" variant="outline" onClick={() => copyToClipboard(embedCode, 'Embed Code')}>
                                            {copied === 'Embed Code' ? <Check className="w-4 h-4 text-green-600" /> : <Clipboard className="w-4 h-4" />}
                                        </Button>
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="wp-shortcode">WordPress Shortcode</Label>
                                    <div className="flex gap-2">
                                        <Input id="wp-shortcode" value={wordpressShortcode} readOnly className="font-mono text-xs" />
                                        <Button size="icon" variant="outline" onClick={() => copyToClipboard(wordpressShortcode, 'WordPress Code')}>
                                            {copied === 'WordPress Code' ? <Check className="w-4 h-4 text-green-600" /> : <Clipboard className="w-4 h-4" />}
                                        </Button>
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="js-embed">JavaScript Embed</Label>
                                    <div className="flex gap-2">
                                        <Textarea 
                                            id="js-embed" 
                                            value={jsEmbedCode} 
                                            readOnly 
                                            className="h-24 font-mono text-xs" 
                                        />
                                        <Button size="icon" variant="outline" onClick={() => copyToClipboard(jsEmbedCode, 'JavaScript Code')}>
                                            {copied === 'JavaScript Code' ? <Check className="w-4 h-4 text-green-600" /> : <Clipboard className="w-4 h-4" />}
                                        </Button>
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="qr" className="space-y-4">
                    <div className="grid md:grid-cols-2 gap-6">
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-lg">QR Code Preview</CardTitle>
                                <CardDescription>Mobile-friendly access to your flow</CardDescription>
                            </CardHeader>
                            <CardContent className="text-center space-y-4">
                                <div id="simple-qr-code" className="inline-block p-4 bg-white rounded-lg border">
                                    <QRCode
                                        value={publicUrl}
                                        size={qrSettings.size}
                                        fgColor={qrSettings.foreground_color}
                                        bgColor={qrSettings.background_color}
                                        level="H"
                                    />
                                </div>
                                <div className="flex gap-2">
                                    <Button onClick={handleQrDownload} variant="outline" className="flex-1">
                                        <Download className="w-4 h-4 mr-2" /> Download PNG
                                    </Button>
                                    <Button onClick={() => setShowAdvancedQR(!showAdvancedQR)} variant="outline">
                                        <Settings className="w-4 h-4 mr-2" />
                                        {showAdvancedQR ? 'Simple' : 'Advanced'}
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>

                        <Card>
                            <CardHeader>
                                <CardTitle className="text-lg">QR Code Settings</CardTitle>
                                <CardDescription>Customize the appearance of your QR code</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="space-y-2">
                                    <Label>Size</Label>
                                    <Select value={qrSettings.size.toString()} onValueChange={(val) => setQrSettings(prev => ({ ...prev, size: parseInt(val) }))}>
                                        <SelectTrigger>
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="128">Small (128px)</SelectItem>
                                            <SelectItem value="256">Medium (256px)</SelectItem>
                                            <SelectItem value="512">Large (512px)</SelectItem>
                                            <SelectItem value="1024">Extra Large (1024px)</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label>Foreground Color</Label>
                                        <div className="flex gap-2">
                                            <input
                                                type="color"
                                                value={qrSettings.foreground_color}
                                                onChange={(e) => setQrSettings(prev => ({ ...prev, foreground_color: e.target.value }))}
                                                className="w-12 h-8 border rounded"
                                            />
                                            <Input
                                                value={qrSettings.foreground_color}
                                                onChange={(e) => setQrSettings(prev => ({ ...prev, foreground_color: e.target.value }))}
                                                className="flex-1 font-mono text-xs"
                                            />
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <Label>Background Color</Label>
                                        <div className="flex gap-2">
                                            <input
                                                type="color"
                                                value={qrSettings.background_color}
                                                onChange={(e) => setQrSettings(prev => ({ ...prev, background_color: e.target.value }))}
                                                className="w-12 h-8 border rounded"
                                            />
                                            <Input
                                                value={qrSettings.background_color}
                                                onChange={(e) => setQrSettings(prev => ({ ...prev, background_color: e.target.value }))}
                                                className="flex-1 font-mono text-xs"
                                            />
                                        </div>
                                    </div>
                                </div>

                                {showAdvancedQR && (
                                    <div className="pt-4 border-t">
                                        <Button 
                                            onClick={() => {
                                                // Open the advanced QR code generator in a modal
                                                toast.info("Advanced QR code customization coming soon with logo upload and more options!");
                                            }} 
                                            variant="outline" 
                                            className="w-full"
                                        >
                                            <Settings className="w-4 h-4 mr-2" />
                                            Advanced Customization
                                        </Button>
                                        <p className="text-xs text-muted-foreground mt-2">
                                            Add logos, custom shapes, and branding to your QR codes
                                        </p>
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </div>
                </TabsContent>

                <TabsContent value="social" className="space-y-4">
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-lg">Social Media Sharing</CardTitle>
                            <CardDescription>Share your flow across social platforms</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                {shareOptions.map((option) => (
                                    <Button
                                        key={option.title}
                                        variant="outline"
                                        className="h-auto p-4 flex flex-col gap-2"
                                        onClick={() => window.open(option.url, '_blank', 'width=600,height=400')}
                                    >
                                        <span className="text-2xl">{option.icon}</span>
                                        <span className="text-sm">{option.title}</span>
                                    </Button>
                                ))}
                            </div>

                            <div className="mt-6 p-4 bg-muted rounded-lg">
                                <h4 className="font-medium mb-2">Quick Share Text</h4>
                                <p className="text-sm text-muted-foreground mb-3">
                                    Copy this text to share manually:
                                </p>
                                <div className="flex gap-2">
                                    <Input 
                                        value={`Check out this form: ${flow.name} - ${publicUrl}`}
                                        readOnly 
                                        className="text-sm"
                                    />
                                    <Button 
                                        size="icon" 
                                        variant="outline" 
                                        onClick={() => copyToClipboard(`Check out this form: ${flow.name} - ${publicUrl}`, 'Share Text')}
                                    >
                                        {copied === 'Share Text' ? <Check className="w-4 h-4 text-green-600" /> : <Clipboard className="w-4 h-4" />}
                                    </Button>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>
        </DialogContent>
    );
}