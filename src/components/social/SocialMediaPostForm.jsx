
import React, { useState, useEffect } from 'react';
import { SocialMediaPost, MediaAsset } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { toast } from 'sonner';
import { Loader2, Calendar, Clock, Image as ImageIcon, Sparkles, X, Upload } from 'lucide-react';
import { InvokeLLM, UploadFile } from '@/api/integrations';
import { Dialog, DialogTrigger } from '@/components/ui/dialog';
import MediaAssetBrowser from './MediaAssetBrowser';

export default function SocialMediaPostForm({ post, selectedDate, accounts, onSave, onCancel, client }) {
    const [formData, setFormData] = useState({
        title: '',
        content: '',
        media_urls: [],
        hashtags: [],
        target_accounts: [],
        scheduled_time: '',
        status: 'draft',
    });
    const [isSaving, setIsSaving] = useState(false);
    const [isGenerating, setIsGenerating] = useState(false);
    const [isMediaBrowserOpen, setIsMediaBrowserOpen] = useState(false);
    const [isUploading, setIsUploading] = useState(false);

    useEffect(() => {
        if (post) {
            setFormData({
                title: post.title || '',
                content: post.content || '',
                media_urls: post.media_urls || [],
                hashtags: post.hashtags || [],
                target_accounts: post.target_accounts || [],
                scheduled_time: post.scheduled_time ? new Date(post.scheduled_time).toISOString().slice(0, 16) : '',
                status: post.status || 'draft'
            });
        } else if (selectedDate) {
             setFormData(prev => ({
                ...prev,
                scheduled_time: new Date(selectedDate).toISOString().slice(0, 16)
            }));
        }
    }, [post, selectedDate]);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.id]: e.target.value });
    };

    const handleAccountToggle = (accountId) => {
        setFormData(prev => {
            const newTargets = prev.target_accounts.includes(accountId)
                ? prev.target_accounts.filter(id => id !== accountId)
                : [...prev.target_accounts, accountId];
            return { ...prev, target_accounts: newTargets };
        });
    };
    
    const handleGenerateContent = async () => {
        setIsGenerating(true);
        try {
            const prompt = `You are a social media manager for a church. Based on the following text, write an engaging social media post. Keep it concise, friendly, and encouraging. Include relevant emojis. \n\nBase Post Idea:\n${formData.content}`;
            const generatedContent = await InvokeLLM({ prompt });
            setFormData(prev => ({ ...prev, content: generatedContent }));
            toast.success("AI finished generating content!");
        } catch (error) {
            toast.error("AI content generation failed.");
        } finally {
            setIsGenerating(false);
        }
    };

    const handleMediaSelect = (selectedUrls) => {
        setFormData(prev => ({ 
            ...prev, 
            media_urls: [...new Set([...prev.media_urls, ...selectedUrls])] // Use Set to avoid duplicates
        }));
        setIsMediaBrowserOpen(false);
    };

    const handleFileUpload = async (event) => {
        const file = event.target.files?.[0];
        if (!file) return;

        if (!client?.id) {
            toast.error("Client information is missing. Cannot upload file.");
            return;
        }

        setIsUploading(true);
        try {
            // This file_url is directly from the upload service (e.g., Supabase storage)
            const { file_url } = await UploadFile({ file });
            
            // Create a new MediaAsset record with the client_id.
            // The MediaAsset.create method might return an asset object
            // where file_url is processed (e.g., public URL, CDN path).
            const newAsset = await MediaAsset.create({
              client_id: client.id,
              file_url, // Use the URL directly from the upload for creating the asset record
              file_name: file.name,
              file_type: file.type,
              size: file.size,
              tags: ['social-post-upload']
            });
            
            // Add the new URL to the form.
            // Use newAsset.file_url which might be the canonical public URL after asset creation.
            setFormData(prev => ({ 
                ...prev, 
                media_urls: [...new Set([...prev.media_urls, newAsset.file_url])]
            }));

            toast.success(`Successfully uploaded and attached ${file.name}`);
        } catch (error) {
            console.error("Upload failed for file:", file.name, error);
            toast.error(`Failed to upload ${file.name}.`);
        } finally {
            setIsUploading(false);
        }
    };

    const removeMedia = (urlToRemove) => {
        setFormData(prev => ({ ...prev, media_urls: prev.media_urls.filter(url => url !== urlToRemove) }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSaving(true);
        try {
            const dataToSave = { ...formData };
            if (dataToSave.scheduled_time) {
                dataToSave.status = 'scheduled';
            }

            if (post?.id) {
                await SocialMediaPost.update(post.id, dataToSave);
            } else {
                await SocialMediaPost.create(dataToSave);
            }
            toast.success(`Post ${post?.id ? 'updated' : 'created'} successfully!`);
            onSave();
        } catch (error) {
            toast.error('Failed to save post.');
            console.error(error);
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4 py-4">
            <div>
                <Label htmlFor="title">Internal Title</Label>
                <Input id="title" value={formData.title} onChange={handleChange} placeholder="e.g., 'Sunday Recap Post'" />
            </div>
            <div>
                <Label htmlFor="content">Post Content</Label>
                <div className="relative">
                    <Textarea id="content" value={formData.content} onChange={handleChange} placeholder="Write your social media post here..." className="h-32 pr-10" />
                    <Button type="button" size="icon" variant="ghost" className="absolute top-2 right-2 h-7 w-7" onClick={handleGenerateContent} disabled={isGenerating}>
                        {isGenerating ? <Loader2 className="w-4 h-4 animate-spin"/> : <Sparkles className="w-4 h-4" />}
                    </Button>
                </div>
            </div>
            <div>
                <Label>Attached Media</Label>
                <div className="mt-2 flex flex-wrap gap-2">
                    {formData.media_urls.map(url => (
                        <div key={url} className="relative w-24 h-24 rounded-lg overflow-hidden">
                           <img src={url} alt="Attached media" className="w-full h-full object-cover" />
                           <Button type="button" size="icon" variant="destructive" className="absolute top-1 right-1 h-6 w-6 rounded-full" onClick={() => removeMedia(url)}>
                               <X className="w-4 h-4" />
                           </Button>
                        </div>
                    ))}
                    <Dialog open={isMediaBrowserOpen} onOpenChange={setIsMediaBrowserOpen}>
                        <DialogTrigger asChild>
                             <Button type="button" variant="outline" className="w-24 h-24 flex flex-col items-center justify-center gap-1 text-slate-500">
                                <ImageIcon className="w-6 h-6"/>
                                <span>Add Media</span>
                            </Button>
                        </DialogTrigger>
                        {isMediaBrowserOpen && ( // Render MediaAssetBrowser only when dialog is open
                            <MediaAssetBrowser onSelect={handleMediaSelect} onCancel={() => setIsMediaBrowserOpen(false)} />
                        )}
                    </Dialog>
                    <Button asChild type="button" variant="outline" className="w-24 h-24 flex flex-col items-center justify-center gap-1 text-slate-500 cursor-pointer">
                        <Label htmlFor="direct-upload" className="cursor-pointer">
                            {isUploading ? (
                                <Loader2 className="w-6 h-6 animate-spin"/>
                            ) : (
                                <Upload className="w-6 h-6"/>
                            )}
                            <span>{isUploading ? 'Uploading...' : 'Upload'}</span>
                        </Label>
                    </Button>
                    <Input id="direct-upload" type="file" onChange={handleFileUpload} className="hidden" disabled={isUploading} accept="image/*,video/*" />
                </div>
            </div>
            <div>
                <Label>Publish to</Label>
                <div className="flex flex-wrap gap-2 pt-2">
                    {accounts.map(acc => (
                        <div key={acc.id} className="flex items-center space-x-2">
                            <Checkbox 
                                id={`acc-${acc.id}`} 
                                checked={formData.target_accounts.includes(acc.id)}
                                onCheckedChange={() => handleAccountToggle(acc.id)}
                            />
                            <Label htmlFor={`acc-${acc.id}`} className="flex items-center gap-2 text-sm font-normal cursor-pointer">
                                <img src={acc.platform === 'facebook' ? 'https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/integrations/facebook.png' : 'https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/integrations/instagram.png'} alt={acc.platform} className="w-4 h-4"/>
                                {acc.account_name}
                            </Label>
                        </div>
                    ))}
                </div>
            </div>
             <div>
                <Label htmlFor="scheduled_time">Schedule (Optional)</Label>
                <Input
                    id="scheduled_time"
                    type="datetime-local"
                    value={formData.scheduled_time}
                    onChange={handleChange}
                />
                 <p className="text-xs text-muted-foreground mt-1">Leave blank to save as a draft.</p>
            </div>
            <div className="flex justify-end gap-2 pt-4">
                <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
                <Button type="submit" disabled={isSaving}>
                    {isSaving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                    Save Post
                </Button>
            </div>
        </form>
    );
}
