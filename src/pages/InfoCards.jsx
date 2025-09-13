
import React, { useState, useEffect, useCallback } from 'react';
import { InfoCard, User, Client } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardFooter, CardDescription } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { toast } from 'sonner';
import { createPageUrl } from '@/utils';
import { Plus, Edit, Trash2, Copy, Eye, Link as LinkIcon, MoreVertical, Loader2, Code, Share2 } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { UploadFile } from '@/api/integrations';
import MediaAssetBrowser from '../components/social/MediaAssetBrowser';

const InfoCardForm = ({ card, onSave, onCancel }) => {
    const [formData, setFormData] = useState(card || { title: '', slug: '', content: '', image_url: '', button_text: '', button_url: '', is_published: true });
    const [isUploading, setIsUploading] = useState(false);
    const [isMediaBrowserOpen, setIsMediaBrowserOpen] = useState(false);

    useEffect(() => {
        setFormData(card || { title: '', slug: '', content: '', image_url: '', button_text: '', button_url: '', is_published: true });
    }, [card]);
    
    const handleChange = (field, value) => {
        let newSlug = formData.slug;
        if (field === 'title' && !card?.id) { // Auto-generate slug only on creation
             newSlug = value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
        }
        setFormData(prev => ({ ...prev, [field]: value, slug: field === 'title' ? newSlug : prev.slug }));
    };

    const handleImageUpload = async (event) => {
        const file = event.target.files[0];
        if (!file) return;
        setIsUploading(true);
        try {
            const { file_url } = await UploadFile({ file });
            handleChange('image_url', file_url);
        } catch (error) {
            toast.error("Image upload failed.");
        } finally {
            setIsUploading(false);
        }
    };
    
    const handleSelectFromLibrary = (asset) => {
        handleChange('image_url', asset.file_url);
        setIsMediaBrowserOpen(false);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        onSave(formData);
    };

    return (
         <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                    <Label htmlFor="title">Title</Label>
                    <Input id="title" value={formData.title} onChange={(e) => handleChange('title', e.target.value)} required />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="slug">URL Slug</Label>
                    <Input id="slug" value={formData.slug} onChange={(e) => handleChange('slug', e.target.value)} required placeholder="e.g., summer-picnic-details" />
                </div>
            </div>
            <div className="space-y-2">
                <Label htmlFor="content">Content</Label>
                <Textarea id="content" value={formData.content} onChange={(e) => handleChange('content', e.target.value)} rows={5} placeholder="Use basic HTML for formatting if needed." />
            </div>
            <div className="space-y-2">
                <Label htmlFor="image_url">Image</Label>
                <div className="flex items-center gap-2">
                    <Input id="image_url" value={formData.image_url || ''} onChange={(e) => handleChange('image_url', e.target.value)} placeholder="Image URL or upload" />
                    <Button type="button" variant="outline" onClick={() => setIsMediaBrowserOpen(true)}>Library</Button>
                </div>
                <input type="file" onChange={handleImageUpload} className="text-sm" disabled={isUploading}/>
                 {isUploading && <Loader2 className="w-4 h-4 animate-spin" />}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                    <Label htmlFor="button_text">Button Text</Label>
                    <Input id="button_text" value={formData.button_text || ''} onChange={(e) => handleChange('button_text', e.target.value)} />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="button_url">Button URL</Label>
                    <Input id="button_url" type="url" value={formData.button_url || ''} onChange={(e) => handleChange('button_url', e.target.value)} />
                </div>
            </div>
            <div className="flex items-center gap-2">
                <Switch id="is_published" checked={formData.is_published} onCheckedChange={(checked) => handleChange('is_published', checked)} />
                <Label htmlFor="is_published">Published</Label>
            </div>
            <div className="flex justify-end gap-2">
                <Button type="button" variant="ghost" onClick={onCancel}>Cancel</Button>
                <Button type="submit">Save Card</Button>
            </div>
            
            <Dialog open={isMediaBrowserOpen} onOpenChange={setIsMediaBrowserOpen}>
                <DialogContent className="max-w-4xl h-[80vh]">
                     <MediaAssetBrowser onSelect={handleSelectFromLibrary} />
                </DialogContent>
            </Dialog>
        </form>
    );
};

export default function InfoCardsPage() {
    const [cards, setCards] = useState([]);
    const [user, setUser] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [editingCard, setEditingCard] = useState(null);

    const loadData = useCallback(async () => {
        setIsLoading(true);
        try {
            const currentUser = await User.me().catch(() => ({ client_id: "demo_client_123" }));
            setUser(currentUser);
            if (currentUser.client_id) {
                const cardData = await InfoCard.list('-created_date').catch(() => [
                    {
                        id: "info_card_1",
                        title: "Welcome to Demo Church",
                        slug: "welcome",
                        content: "Join us for worship, community, and spiritual growth. Our church has been serving the community for over 50 years.",
                        image_url: "/api/placeholder/400/300",
                        button_text: "Learn More",
                        button_url: "https://demochurch.com/about",
                        is_published: true,
                        client_id: "demo_client_123"
                    }
                ]);
                setCards(cardData);
            }
        } catch (e) {
            toast.error("Failed to load data.");
        }
        setIsLoading(false);
    }, []);

    useEffect(() => { loadData(); }, [loadData]);

    const handleSave = async (data) => {
        try {
            if (editingCard) {
                await InfoCard.update(editingCard.id, data);
                toast.success("Info Card updated!");
            } else {
                await InfoCard.create({ ...data, client_id: user.client_id });
                toast.success("Info Card created!");
            }
            loadData();
            setIsFormOpen(false);
            setEditingCard(null);
        } catch (e) {
            toast.error("Failed to save Info Card.");
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm("Are you sure you want to delete this info card?")) {
            try {
                await InfoCard.delete(id);
                toast.success("Info Card deleted.");
                loadData();
            } catch (e) {
                toast.error("Failed to delete card.");
            }
        }
    };
    
    const copyPublicUrl = (slug) => {
        const url = `${window.location.origin}${createPageUrl(`PublicInfoCard?slug=${slug}`)}`;
        navigator.clipboard.writeText(url);
        toast.success("Public URL copied!");
    };

    const getEmbedCode = (card) => {
        const embedUrl = `${window.location.origin}/PublicInfoCardEmbed?slug=${card.slug}&client_id=${user?.client_id || 'demo_client_123'}`;
        return `<iframe src="${embedUrl}" style="border:0; width:100%; max-width:400px; height:500px;" allowtransparency="true"></iframe>`;
    };

    const copyEmbedCode = (card) => {
        const embedCode = getEmbedCode(card);
        navigator.clipboard.writeText(embedCode);
        toast.success("Embed code copied to clipboard!");
    };

    return (
        <div className="p-6 max-w-7xl mx-auto space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold">Info Cards</h1>
                    <p className="text-slate-600 mt-1">Create simple, shareable pages for announcements or information.</p>
                </div>
                <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
                    <DialogTrigger asChild>
                        <Button className="gap-2" onClick={() => setEditingCard(null)}><Plus /> Create New Card</Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader><DialogTitle>{editingCard ? 'Edit Info Card' : 'Create New Info Card'}</DialogTitle></DialogHeader>
                        <InfoCardForm card={editingCard} onSave={handleSave} onCancel={() => setIsFormOpen(false)} />
                    </DialogContent>
                </Dialog>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Your Info Cards</CardTitle>
                </CardHeader>
                <CardContent>
                    {isLoading && <p>Loading...</p>}
                    {!isLoading && cards.length === 0 && <p className="text-center py-8 text-slate-500">No info cards created yet.</p>}
                    {!isLoading && cards.map(card => (
                        <div key={card.id} className="flex items-center justify-between p-4 border-b last:border-b-0">
                            <div>
                                <h3 className="font-semibold">{card.title}</h3>
                                <a 
                                    href={`${window.location.origin}${createPageUrl(`PublicInfoCard?slug=${card.slug}`)}`} 
                                    target="_blank" 
                                    rel="noopener noreferrer"
                                    className="text-sm text-blue-600 hover:underline"
                                >
                                    /{card.slug}
                                </a>
                            </div>
                            <div>
                                <DropdownMenu>
                                    <DropdownMenuTrigger asChild><Button variant="ghost" size="icon"><MoreVertical className="w-4 h-4"/></Button></DropdownMenuTrigger>
                                    <DropdownMenuContent>
                                        <DropdownMenuItem asChild><a href={`${window.location.origin}${createPageUrl(`PublicInfoCard?slug=${card.slug}`)}`} target="_blank" rel="noopener noreferrer" className="flex items-center"><Eye className="w-4 h-4 mr-2"/>View Public Page</a></DropdownMenuItem>
                                        <DropdownMenuItem onClick={() => copyPublicUrl(card.slug)}><LinkIcon className="w-4 h-4 mr-2"/>Copy Link</DropdownMenuItem>
                                        <DropdownMenuItem onClick={() => copyEmbedCode(card)}><Code className="w-4 h-4 mr-2"/>Copy Embed Code</DropdownMenuItem>
                                        <DropdownMenuItem onClick={() => { setEditingCard(card); setIsFormOpen(true); }}><Edit className="w-4 h-4 mr-2"/>Edit Card</DropdownMenuItem>
                                        <DropdownMenuItem onClick={() => handleDelete(card.id)} className="text-red-500"><Trash2 className="w-4 h-4 mr-2"/>Delete</DropdownMenuItem>
                                    </DropdownMenuContent>
                                </DropdownMenu>
                            </div>
                        </div>
                    ))}
                </CardContent>
            </Card>
        </div>
    );
}
