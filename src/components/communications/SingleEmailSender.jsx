
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import EmailBuilder from '@/components/email-builder/EmailBuilder';
import { EmailTemplate, User, Client } from '@/api/entities';
import { toast } from 'sonner';
import { Send, Loader2, AlertCircle } from 'lucide-react';
import { sendSingleEmail } from '@/api/functions';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

export default function SingleEmailSender() {
    const [recipient, setRecipient] = useState('rex@hero.church');
    const [subject, setSubject] = useState('Test Email from heroOS');
    const [emailBody, setEmailBody] = useState([
        { 
            id: 'test_element_1', 
            type: 'text', 
            content: 'This is a test email to confirm that the sending functionality is working correctly.',
            fontSize: '16',
            textAlign: 'left',
            color: '#333333'
        }
    ]);
    const [templates, setTemplates] = useState([]);
    const [client, setClient] = useState(null);
    const [isSending, setIsSending] = useState(false);
    const [isLoadingTemplates, setIsLoadingTemplates] = useState(false);
    const [isDomainConfigured, setIsDomainConfigured] = useState(false);

    useEffect(() => {
        const loadInitialData = async () => {
            setIsLoadingTemplates(true);
            try {
                const user = await User.me();
                if (user.client_id) {
                    const [clientData, templateData] = await Promise.all([
                        Client.get(user.client_id),
                        EmailTemplate.filter({ client_id: user.client_id })
                    ]);
                    setClient(clientData);
                    setTemplates(templateData);

                    if (clientData.branding?.sending_domain && clientData.branding?.domain_status === 'verified') {
                        setIsDomainConfigured(true);
                    } else {
                        setIsDomainConfigured(false);
                    }
                }
            } catch (error) {
                toast.error("Failed to load initial data.");
            } finally {
                setIsLoadingTemplates(false);
            }
        };
        loadInitialData();
    }, []);

    const handleTemplateSelect = (templateId) => {
        const template = templates.find(t => t.id === templateId);
        if (template) {
            setSubject(template.subject);
            setEmailBody(template.elements);
        }
    };

    const handleSendEmail = async () => {
        if (!recipient || !subject) {
            toast.error("Recipient email and subject are required.");
            return;
        }

        if (!emailBody) {
            toast.error("The email body cannot be empty. Please add some content.");
            return;
        }

        setIsSending(true);
        try {
            await sendSingleEmail({
                to: recipient,
                subject: subject,
                body_elements: emailBody, // Pass the structured elements
                client_id: client.id,
            });
            toast.success(`Email successfully sent to ${recipient}`);
            // Reset form
            setRecipient('');
            setSubject('');
            setEmailBody(null);
        } catch (error) {
            toast.error("Failed to send email.");
            console.error(error);
        } finally {
            setIsSending(false);
        }
    };

    return (
        <div className="space-y-6">
            {!isLoadingTemplates && !isDomainConfigured && (
                <Alert variant="destructive">
                    <AlertCircle className="h-4 w-4" />
                    <AlertTitle>Action Required: Configure Sending Domain</AlertTitle>
                    <AlertDescription>
                        To send emails, you must first set up and verify a sending domain. This improves email deliverability and branding.
                        <Button variant="link" asChild className="p-0 h-auto ml-1">
                           <Link to={createPageUrl('EmailSettings')}>Go to Email Settings</Link>
                        </Button>
                    </AlertDescription>
                </Alert>
            )}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                    <Label htmlFor="recipient">Recipient Email</Label>
                    <Input
                        id="recipient"
                        type="email"
                        placeholder="john.doe@example.com"
                        value={recipient}
                        onChange={(e) => setRecipient(e.target.value)}
                        disabled={!isDomainConfigured}
                    />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="template">Use a Template (Optional)</Label>
                    <Select onValueChange={handleTemplateSelect} disabled={isLoadingTemplates || !isDomainConfigured}>
                        <SelectTrigger id="template">
                            <SelectValue placeholder={isLoadingTemplates ? "Loading templates..." : "Select a template"} />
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
                <Label htmlFor="subject">Subject</Label>
                <Input
                    id="subject"
                    placeholder="Your email subject"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    disabled={!isDomainConfigured}
                />
            </div>

            <div className="space-y-2">
                <Label>Body</Label>
                <div className="border rounded-lg min-h-[400px]">
                    <EmailBuilder
                        initialState={emailBody}
                        onStateChange={setEmailBody}
                        clientBranding={client?.branding}
                        disabled={!isDomainConfigured}
                    />
                </div>
            </div>

            <Button onClick={handleSendEmail} disabled={isSending || !isDomainConfigured}>
                {isSending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Send className="mr-2 h-4 w-4" />}
                Send Email
            </Button>
        </div>
    );
}
