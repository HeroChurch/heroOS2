import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { Loader2, AlertCircle, Copy, CheckCircle, RefreshCw } from 'lucide-react';
import { getEmailitDnsRecords } from '@/api/functions';
import { checkEmailitDomainStatus } from '@/api/functions';

const statusConfig = {
    unverified: { text: 'Unverified', color: 'bg-gray-100 text-gray-800', icon: <AlertCircle className="w-3 h-3" /> },
    pending: { text: 'Pending Verification', color: 'bg-yellow-100 text-yellow-800', icon: <Loader2 className="w-3 h-3 animate-spin" /> },
    verified: { text: 'Verified', color: 'bg-green-100 text-green-800', icon: <CheckCircle className="w-3 h-3" /> },
    failed: { text: 'Failed', color: 'bg-red-100 text-red-800', icon: <AlertCircle className="w-3 h-3" /> },
};

export default function DomainManager({ branding, onUpdate }) {
    const [domainInput, setDomainInput] = useState(branding?.sending_domain || '');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isChecking, setIsChecking] = useState(false);

    const handleGetRecords = async () => {
        if (!domainInput) {
            toast.error("Please enter a domain name.");
            return;
        }
        setIsSubmitting(true);
        try {
            const { data } = await getEmailitDnsRecords({ domain: domainInput });
            onUpdate({ 
                ...branding, 
                sending_domain: domainInput, 
                dns_records: data.records, 
                domain_status: 'pending' 
            });
            toast.success("DNS records generated. Please add them to your domain provider.");
        } catch (error) {
            toast.error("Failed to get DNS records from EmailIt.");
            console.error(error);
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleCheckStatus = async () => {
        setIsChecking(true);
        try {
            const { data } = await checkEmailitDomainStatus({ domain: branding.sending_domain });
            onUpdate({ ...branding, domain_status: data.status });
            if (data.status === 'verified') {
                toast.success("Domain verified successfully!");
            } else {
                toast.info("Domain not yet verified. It can take up to 24 hours for DNS changes to propagate.");
            }
        } catch (error) {
            toast.error("Failed to check domain status with EmailIt.");
            console.error(error);
        } finally {
            setIsChecking(false);
        }
    };

    const copyToClipboard = (text) => {
        navigator.clipboard.writeText(text);
        toast.success("Copied to clipboard!");
    };
    
    const currentStatus = statusConfig[branding?.domain_status || 'unverified'];

    return (
        <Card>
            <CardHeader>
                <div className="flex justify-between items-start">
                    <div>
                        <CardTitle className="flex items-center gap-2">Email Sending Domain</CardTitle>
                        <CardDescription>Verify your domain with EmailIt to improve email deliverability and brand recognition.</CardDescription>
                    </div>
                    {branding?.sending_domain && (
                        <Badge variant="outline" className={`gap-1.5 ${currentStatus.color}`}>
                            {currentStatus.icon}
                            {currentStatus.text}
                        </Badge>
                    )}
                </div>
            </CardHeader>
            <CardContent className="space-y-4">
                {(!branding?.domain_status || branding.domain_status === 'unverified') ? (
                    <div className="flex gap-2">
                        <Input 
                            id="sending_domain" 
                            value={domainInput} 
                            onChange={(e) => setDomainInput(e.target.value)}
                            placeholder="e.g., mail.yourchurch.com"
                        />
                        <Button onClick={handleGetRecords} disabled={isSubmitting}>
                            {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : "Verify Domain"}
                        </Button>
                    </div>
                ) : (
                    <div>
                        <Label>Sending Domain</Label>
                        <p className="font-semibold text-lg">{branding.sending_domain}</p>
                    </div>
                )}

                {branding?.domain_status === 'pending' && branding.dns_records && (
                    <div className="space-y-3 pt-4">
                        <h4 className="font-medium">Add these DNS records to your domain provider:</h4>
                        <div className="space-y-2 rounded-md border p-4 text-sm bg-slate-50">
                            {branding.dns_records.map((record, index) => (
                                <div key={index} className="grid grid-cols-1 md:grid-cols-3 gap-2 items-start py-2 border-b last:border-b-0">
                                    <div className="font-mono text-xs break-all">
                                        <p className="text-slate-500">Type</p>
                                        <p className="font-semibold">{record.type}</p>
                                    </div>
                                    <div className="font-mono text-xs break-all">
                                        <p className="text-slate-500">Name/Host</p>
                                        <p className="font-semibold">{record.name}</p>
                                    </div>
                                    <div className="font-mono text-xs break-all flex justify-between items-start">
                                        <div>
                                            <p className="text-slate-500">Value/Points to</p>
                                            <p className="font-semibold">{record.value}</p>
                                        </div>
                                        <Button size="icon" variant="ghost" className="h-6 w-6 flex-shrink-0" onClick={() => copyToClipboard(record.value)}>
                                            <Copy className="h-3 w-3"/>
                                        </Button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </CardContent>
            {branding?.domain_status === 'pending' && (
                <CardFooter className="flex justify-end">
                    <Button onClick={handleCheckStatus} disabled={isChecking} variant="secondary" className="gap-2">
                         {isChecking ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
                        Re-check Verification
                    </Button>
                </CardFooter>
            )}
        </Card>
    );
}