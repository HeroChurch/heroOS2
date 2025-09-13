
import React, { useState, useEffect, useMemo } from 'react';
import { User, Client, Member, Visit, SMSTemplate, EmailTemplate, Campaign } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import { Plus, Send, Mail, MessageSquare, Users, History, Loader2, TestTube2 } from 'lucide-react';
import { sendBulkCampaign } from '@/api/functions';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';
import { Badge } from '@/components/ui/badge';

// RecipientSelector Component
const RecipientSelector = ({ members, visits, selectedRecipients, setSelectedRecipients }) => {
    const [filter, setFilter] = useState('all');
    const [searchTerm, setSearchTerm] = useState('');

    const allPotentialRecipients = useMemo(() => {
        const memberEmails = new Set(members.map(m => m.email));
        const visitEmails = new Set(visits.map(v => v.visitor_email));
        return Array.from(new Set([...memberEmails, ...visitEmails])).map(email => {
            const member = members.find(m => m.email === email);
            const visit = visits.find(v => v.visitor_email === email);
            return {
                email,
                name: member?.full_name || visit?.visitor_name || 'Unknown',
                source: member ? 'Member' : 'Visitor',
            };
        });
    }, [members, visits]);

    const filteredRecipients = useMemo(() => {
        return allPotentialRecipients.filter(r => {
            const matchesFilter = filter === 'all' || r.source.toLowerCase() === filter;
            const matchesSearch = searchTerm === '' ||
                r.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                r.email.toLowerCase().includes(searchTerm.toLowerCase());
            return matchesFilter && matchesSearch;
        });
    }, [allPotentialRecipients, filter, searchTerm]);

    const handleSelectAll = () => {
        if (selectedRecipients.length === filteredRecipients.length) {
            setSelectedRecipients([]);
        } else {
            setSelectedRecipients(filteredRecipients.map(r => r.email));
        }
    };

    const handleSelect = (email) => {
        setSelectedRecipients(prev =>
            prev.includes(email) ? prev.filter(e => e !== email) : [...prev, email]
        );
    };

    return (
        <div className="space-y-4">
            <div className="flex gap-2">
                <Input
                    placeholder="Search recipients..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
                <Select value={filter} onValueChange={setFilter}>
                    <SelectTrigger className="w-[180px]">
                        <SelectValue placeholder="Filter by source" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">All Sources</SelectItem>
                        <SelectItem value="member">Members</SelectItem>
                        <SelectItem value="visitor">Visitors</SelectItem>
                    </SelectContent>
                </Select>
            </div>
            <div className="border rounded-md max-h-60 overflow-y-auto">
                <div className="p-2 border-b">
                    <Button variant="link" onClick={handleSelectAll}>
                        {selectedRecipients.length === filteredRecipients.length ? 'Deselect All' : 'Select All'}
                    </Button>
                    <span className="text-sm text-muted-foreground ml-2">
                        {selectedRecipients.length} selected
                    </span>
                </div>
                {filteredRecipients.map(recipient => (
                    <div key={recipient.email} className="flex items-center p-2 border-b last:border-b-0">
                        <Input
                            type="checkbox"
                            className="mr-2"
                            checked={selectedRecipients.includes(recipient.email)}
                            onChange={() => handleSelect(recipient.email)}
                        />
                        <div className="flex-1">
                            <p className="font-medium">{recipient.name}</p>
                            <p className="text-sm text-muted-foreground">{recipient.email}</p>
                        </div>
                        <Badge variant="outline">{recipient.source}</Badge>
                    </div>
                ))}
            </div>
        </div>
    );
};

// CampaignHistory Component
const CampaignHistory = ({ campaigns }) => (
    <Card>
        <CardHeader>
            <CardTitle>Campaign History</CardTitle>
        </CardHeader>
        <CardContent>
            {campaigns.length === 0 ? (
                <p>No campaigns sent yet.</p>
            ) : (
                <div className="space-y-2">
                    {campaigns.map(campaign => (
                        <div key={campaign.id} className="flex justify-between items-center p-2 border rounded-md">
                            <div>
                                <p className="font-medium">{campaign.subject || campaign.sms_content.substring(0, 30) + '...'}</p>
                                <p className="text-sm text-muted-foreground">
                                    Sent to {campaign.sent_count} recipients on {new Date(campaign.created_date).toLocaleDateString()}
                                </p>
                            </div>
                            <Badge>{campaign.status}</Badge>
                        </div>
                    ))}
                </div>
            )}
        </CardContent>
    </Card>
);

export default function BulkCommunicationsPage() {
    const [members, setMembers] = useState([]);
    const [visits, setVisits] = useState([]);
    const [emailTemplates, setEmailTemplates] = useState([]);
    const [smsTemplates, setSmsTemplates] = useState([]);
    const [campaigns, setCampaigns] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [client, setClient] = useState(null);

    const [campaignType, setCampaignType] = useState('email');
    const [selectedRecipients, setSelectedRecipients] = useState([]);
    const [subject, setSubject] = useState('');
    const [emailContent, setEmailContent] = useState('');
    const [smsContent, setSmsContent] = useState('');
    const [isSending, setIsSending] = useState(false);
    
    const [testEmail, setTestEmail] = useState('rex@hero.church');

    useEffect(() => {
        const loadData = async () => {
            setIsLoading(true);
            try {
                const user = await User.me();
                if (user.client_id) {
                    const [clientData, memberData, visitData, emailTemplateData, smsTemplateData, campaignData] = await Promise.all([
                        Client.get(user.client_id),
                        Member.filter({ client_id: user.client_id }),
                        Visit.filter({ client_id: user.client_id }),
                        EmailTemplate.filter({ client_id: user.client_id }),
                        SMSTemplate.filter({ client_id: user.client_id }),
                        Campaign.filter({ client_id: user.client_id }, '-created_date'),
                    ]);
                    setClient(clientData);
                    setMembers(memberData);
                    setVisits(visitData);
                    setEmailTemplates(emailTemplateData);
                    setSmsTemplates(smsTemplateData);
                    setCampaigns(campaignData);
                }
            } catch (error) {
                console.error("Failed to load data for communications:", error);
                toast.error("Failed to load data.");
            } finally {
                setIsLoading(false);
            }
        };
        loadData();
    }, []);

    const handleSendCampaign = async () => {
        if (selectedRecipients.length === 0) {
            toast.error("Please select at least one recipient.");
            return;
        }

        const campaignData = {
            client_id: client.id,
            name: `Campaign - ${new Date().toISOString()}`,
            type: campaignType,
            status: 'sending',
            subject: campaignType === 'email' ? subject : null,
            email_content: campaignType === 'email' ? emailContent : null,
            sms_content: campaignType === 'sms' ? smsContent : null,
            segment_criteria: { emails: selectedRecipients }, // simplified for this implementation
            sent_count: selectedRecipients.length,
        };
        
        setIsSending(true);
        try {
            const newCampaign = await Campaign.create(campaignData);
            await sendBulkCampaign({ campaignId: newCampaign.id });
            toast.success("Campaign sent successfully!");
            // Reset form
            setSelectedRecipients([]);
            setSubject('');
            setEmailContent('');
            setSmsContent('');
            setCampaigns(prev => [newCampaign, ...prev]);
        } catch (error) {
            console.error("Failed to send campaign:", error);
            toast.error("Failed to send campaign.");
        } finally {
            setIsSending(false);
        }
    };
    
    const handleSendTestEmail = async () => {
        if (!testEmail || !subject || !emailContent) {
            toast.error("Please provide a test email, subject, and content.");
            return;
        }
        setIsSending(true);
        try {
            // Using the same backend function, but with a specific recipient
             await sendBulkCampaign({ 
                campaignId: null, // No campaign created for a test
                isTest: true,
                testRecipient: testEmail,
                subject,
                emailContent,
                clientId: client.id,
             });
            toast.success(`Test email sent to ${testEmail}`);
        } catch (error) {
             toast.error("Failed to send test email.");
        } finally {
            setIsSending(false);
        }
    };

    if (isLoading) {
        return <div className="flex justify-center items-center h-full"><Loader2 className="animate-spin" /></div>;
    }

    return (
        <div className="p-6 max-w-7xl mx-auto space-y-6">
            <h1 className="text-3xl font-bold">Bulk Communications</h1>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card>
                    <CardHeader>
                        <CardTitle>Compose Message</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div>
                            <Label>Campaign Type</Label>
                            <Select value={campaignType} onValueChange={setCampaignType}>
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="email"><Mail className="w-4 h-4 mr-2 inline" /> Email</SelectItem>
                                    <SelectItem value="sms"><MessageSquare className="w-4 h-4 mr-2 inline" /> SMS</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div>
                            <Label>Recipients ({selectedRecipients.length})</Label>
                            <RecipientSelector
                                members={members}
                                visits={visits}
                                selectedRecipients={selectedRecipients}
                                setSelectedRecipients={setSelectedRecipients}
                            />
                        </div>

                        {campaignType === 'email' && (
                            <div className="space-y-2">
                                <Label>Subject</Label>
                                <Input value={subject} onChange={e => setSubject(e.target.value)} placeholder="Your email subject" />
                                <Label>Content</Label>
                                <ReactQuill theme="snow" value={emailContent} onChange={setEmailContent} />
                                <div className="pt-4 border-t">
                                    <Label>Send Test Email</Label>
                                    <div className="flex gap-2">
                                        <Input value={testEmail} onChange={e => setTestEmail(e.target.value)} placeholder="test@example.com"/>
                                        <Button variant="outline" onClick={handleSendTestEmail} disabled={isSending}>
                                            <TestTube2 className="w-4 h-4 mr-2"/> Send Test
                                        </Button>
                                    </div>
                                </div>
                            </div>
                        )}

                        {campaignType === 'sms' && (
                            <div className="space-y-2">
                                <Label>Message</Label>
                                <Textarea
                                    value={smsContent}
                                    onChange={e => setSmsContent(e.target.value)}
                                    maxLength="160"
                                    placeholder="Your SMS message..."
                                />
                                <p className="text-sm text-muted-foreground">{smsContent.length} / 160 characters</p>
                            </div>
                        )}

                        <Button onClick={handleSendCampaign} disabled={isSending} className="w-full">
                            {isSending ? <Loader2 className="animate-spin mr-2" /> : <Send className="w-4 h-4 mr-2" />}
                            Send to {selectedRecipients.length} recipients
                        </Button>
                    </CardContent>
                </Card>

                <div className="space-y-6">
                    <CampaignHistory campaigns={campaigns} />
                     <Card>
                        <CardHeader>
                            <CardTitle>Signup Widget</CardTitle>
                            <CardDescription>Embed this on your website to grow your mailing list.</CardDescription>
                        </CardHeader>
                        <CardContent>
                           <Label>Embed Code</Label>
                           <Textarea readOnly value={`<iframe src="${window.location.origin}/PublicEmailSignup?client_id=${client?.id}" style="width:100%; height:400px; border:none;"></iframe>`} rows={4}/>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}
