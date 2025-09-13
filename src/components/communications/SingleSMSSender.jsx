import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { SMSTemplate, User, Client } from '@/api/entities';
import { toast } from 'sonner';
import { Send, Loader2 } from 'lucide-react';
import { sendSingleSMS } from '@/api/functions';
import HeroTextUpsell from '../herotext/HeroTextUpsell';

export default function SingleSMSSender() {
    const [recipient, setRecipient] = useState('');
    const [message, setMessage] = useState('');
    const [templates, setTemplates] = useState([]);
    const [client, setClient] = useState(null);
    const [isSending, setIsSending] = useState(false);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const loadInitialData = async () => {
            setIsLoading(true);
            try {
                const user = await User.me();
                if (user.client_id) {
                    const [clientData, templateData] = await Promise.all([
                        Client.get(user.client_id),
                        SMSTemplate.filter({ client_id: user.client_id })
                    ]);
                    setClient(clientData);
                    setTemplates(templateData);
                }
            } catch (error) {
                toast.error("Failed to load initial data.");
            } finally {
                setIsLoading(false);
            }
        };
        loadInitialData();
    }, []);

    const handleTemplateSelect = (templateId) => {
        const template = templates.find(t => t.id === templateId);
        if (template) {
            setMessage(template.content);
        }
    };

    const handleSendSMS = async () => {
        if (!recipient || !message) {
            toast.error("Recipient phone number and message are required.");
            return;
        }

        setIsSending(true);
        try {
            await sendSingleSMS({
                to: recipient,
                message: message,
                client_id: client.id
            });
            toast.success(`SMS successfully sent to ${recipient}`);
            // Reset form
            setRecipient('');
            setMessage('');
        } catch (error) {
            toast.error(error.data?.error || "Failed to send SMS.");
            console.error(error);
        } finally {
            setIsSending(false);
        }
    };
    
    if (isLoading) {
        return <div className="flex justify-center py-8"><Loader2 className="w-6 h-6 animate-spin" /></div>;
    }

    if (!client?.herotext_enabled) {
        return <HeroTextUpsell />;
    }

    return (
        <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                    <Label htmlFor="recipient-sms">Recipient Phone Number</Label>
                    <Input
                        id="recipient-sms"
                        type="tel"
                        placeholder="+15551234567"
                        value={recipient}
                        onChange={(e) => setRecipient(e.target.value)}
                    />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="template-sms">Use a Template (Optional)</Label>
                    <Select onValueChange={handleTemplateSelect}>
                        <SelectTrigger id="template-sms">
                            <SelectValue placeholder="Select a template" />
                        </SelectTrigger>
                        <SelectContent>
                            {templates.map(template => (
                                <SelectItem key={template.id} value={template.id}>
                                    {template.name}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
            </div>

            <div className="space-y-2">
                <Label htmlFor="message">Message</Label>
                <Textarea
                    id="message"
                    placeholder="Your message content..."
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    maxLength={1600}
                />
                <p className="text-xs text-muted-foreground mt-1">
                    {message.length} / 1600 characters.
                </p>
            </div>

            <Button onClick={handleSendSMS} disabled={isSending}>
                {isSending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Send className="mr-2 h-4 w-4" />}
                Send SMS
            </Button>
        </div>
    );
}