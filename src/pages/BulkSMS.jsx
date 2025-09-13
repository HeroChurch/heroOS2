
import React, { useState, useEffect } from 'react';
import { Client, User, SMSCampaign, TenDLCBrand } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import { Loader2, Send, FileUp, Image as ImageIcon, Video } from 'lucide-react';
import { sendBulkSMS } from '@/api/functions';
import { UploadFile } from '@/api/integrations';
import TagManager from '@/components/common/TagManager';
import HeroTextUpsell from '../components/herotext/HeroTextUpsell';

export default function BulkSMSPage() {
    const [client, setClient] = useState(null);
    const [brand, setBrand] = useState(null);
    const [campaigns, setCampaigns] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isSending, setIsSending] = useState(false);
    const [isUploading, setIsUploading] = useState(false);
    
    const [message, setMessage] = useState('');
    const [mediaUrl, setMediaUrl] = useState('');
    const [selectedCampaignId, setSelectedCampaignId] = useState('');
    const [recipientTags, setRecipientTags] = useState([]);
    const [recipientLists, setRecipientLists] = useState([]);

    useEffect(() => {
        const loadData = async () => {
            setIsLoading(true);
            try {
                const user = await User.me();
                if (user.client_id) {
                    const [clientData, campaignData, brandData] = await Promise.all([
                        Client.get(user.client_id),
                        SMSCampaign.filter({ client_id: user.client_id, status: 'approved' }),
                        TenDLCBrand.filter({ client_id: user.client_id })
                    ]);
                    setClient(clientData);
                    setCampaigns(campaignData);
                    setBrand(brandData.length > 0 ? brandData[0] : null);
                }
            } catch (error) {
                toast.error('Failed to load client or campaign data.');
            } finally {
                setIsLoading(false);
            }
        };
        loadData();
    }, []);
    
    const handleMediaUpload = async (event) => {
        const file = event.target.files[0];
        if (!file) return;

        setIsUploading(true);
        const toastId = toast.loading('Uploading media...');
        try {
            const { file_url } = await UploadFile({ file });
            setMediaUrl(file_url);
            toast.success('Media uploaded successfully!', { id: toastId });
        } catch (error) {
            toast.error('Media upload failed.', { id: toastId });
        } finally {
            setIsUploading(false);
        }
    };

    const handleSend = async () => {
        if (!message || !selectedCampaignId || (recipientTags.length === 0 && recipientLists.length === 0)) {
            toast.error('Please select a campaign, enter a message, and select at least one recipient group.');
            return;
        }
        setIsSending(true);
        try {
            await sendBulkSMS({
                client_id: client.id,
                sms_campaign_id: selectedCampaignId,
                message,
                media_url: mediaUrl,
                tags: recipientTags.map(t => t.name), // Pass only tag names
                lists: recipientLists,
            });
            toast.success('Bulk message has been queued for sending!');
            setMessage('');
            setMediaUrl('');
            setRecipientTags([]);
            setRecipientLists([]);
        } catch (error) {
            toast.error(error.data?.error || 'Failed to send bulk message.');
            console.error(error);
        } finally {
            setIsSending(false);
        }
    };

    const isVideo = mediaUrl && (mediaUrl.endsWith('.mp4') || mediaUrl.endsWith('.mov') || mediaUrl.endsWith('.webm'));
    
    const handleTagsUpdate = (newTags) => {
        setRecipientTags(newTags);
    };

    if (isLoading) return <div className="flex h-full items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-muted-foreground" /></div>;
    if (!client) return <div className="p-4 text-center">No client data found. Please complete onboarding.</div>;
    if (!client.herotext_enabled) return <div className="p-6"><HeroTextUpsell /></div>;
    if (!brand) return <div className="p-6"><HeroTextUpsell /></div>;

    return (
        <div className="p-6 max-w-4xl mx-auto space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle>Bulk SMS / MMS</CardTitle>
                    <CardDescription>Send a text or multimedia message to members based on lists or tags.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div>
                        <Label htmlFor="campaign">Sending Campaign</Label>
                        <Select onValueChange={setSelectedCampaignId} value={selectedCampaignId}>
                            <SelectTrigger>
                                <SelectValue placeholder="Select an approved campaign..." />
                            </SelectTrigger>
                            <SelectContent>
                                {campaigns.length > 0 ? campaigns.map(c => (
                                    <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                                )) : <div className="p-4 text-sm text-center">No approved campaigns found.</div>}
                            </SelectContent>
                        </Select>
                    </div>

                    <div>
                        <Label htmlFor="message">Message</Label>
                        <Textarea 
                            id="message" 
                            value={message} 
                            onChange={e => setMessage(e.target.value)}
                            placeholder="Type your message here..."
                            maxLength="1600"
                        />
                        <p className="text-xs text-muted-foreground mt-1">
                            {message.length} / 1600 characters. Each SMS segment is 160 characters.
                        </p>
                    </div>

                    <div>
                        <Label>Attach Image or Video (MMS)</Label>
                        <div className="flex items-center gap-4">
                            <Button asChild variant="outline" size="sm">
                                <label htmlFor="mms-upload" className="gap-2 cursor-pointer flex items-center">
                                    {isUploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <><FileUp className="w-4 h-4" /> Upload Media</>}
                                </label>
                            </Button>
                            <input type="file" id="mms-upload" accept="image/*,video/*" onChange={handleMediaUpload} className="hidden" />
                            {mediaUrl && (
                                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                    {isVideo ? <Video className="w-4 h-4" /> : <ImageIcon className="w-4 h-4" />}
                                    <span className="truncate max-w-xs">{mediaUrl.split('/').pop()}</span>
                                    <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => setMediaUrl('')}>X</Button>
                                </div>
                            )}
                        </div>
                         <p className="text-xs text-muted-foreground mt-1">Sending media (MMS) will incur additional costs.</p>
                    </div>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Select Recipients</CardTitle>
                    <CardDescription>Choose who will receive this message.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div>
                        <Label>Send to Pre-defined Lists</Label>
                        <Select onValueChange={(val) => setRecipientLists(val ? [val] : [])}>
                            <SelectTrigger>
                                <SelectValue placeholder="Select a list..." />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all_members">All Members</SelectItem>
                                <SelectItem value="all_visitors">All Visitors</SelectItem>
                                <SelectItem value="visitors_last_30_days">Visitors (Last 30 Days)</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                     <div>
                        <Label>Send to Custom Tags</Label>
                        <TagManager
                            tags={recipientTags}
                            setTags={handleTagsUpdate}
                            availableTags={client.custom_tags || []}
                            placeholder="Add recipient tags..."
                         />
                    </div>
                </CardContent>
            </Card>

            <Button onClick={handleSend} disabled={isSending || isLoading || (!message && !mediaUrl) || !selectedCampaignId}>
                {isSending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Send className="mr-2 h-4 w-4" />}
                Send Message
            </Button>
        </div>
    );
}
