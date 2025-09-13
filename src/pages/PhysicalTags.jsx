
import React, { useState, useEffect } from 'react';
import { PhysicalTag, Client, User, BioLinkPage } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardContent, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import { Plus, Nfc, Edit, Trash2, Loader2, Upload, Palette } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogClose } from '@/components/ui/dialog';
import ColorPicker from '../components/customization/ColorPicker';
import { UploadFile } from '@/api/integrations';

// Tag Preview Component
const TagPreview = ({ designSettings }) => {
    return (
        <div className="flex flex-col items-center gap-4">
            <div 
                className="w-48 h-48 rounded-full flex flex-col items-center justify-center p-4 text-center shadow-lg border-4 border-white"
                style={{ 
                    backgroundColor: designSettings?.background_color || '#ffffff',
                    color: designSettings?.text_color || '#000000',
                    backgroundImage: designSettings?.full_design_url ? `url(${designSettings.full_design_url})` : 'none',
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                }}
            >
                {!designSettings?.full_design_url && (
                    <>
                        {designSettings?.logo_url && <img src={designSettings.logo_url} alt="logo" className="h-12 w-12 mb-2 object-contain" />}
                        <p className="font-bold text-sm leading-tight">{designSettings?.primary_text || 'Tap to Connect'}</p>
                        {designSettings?.secondary_text && <p className="text-xs mt-1">{designSettings.secondary_text}</p>}
                    </>
                )}
            </div>
            <p className="text-xs text-slate-500">Physical Tag Preview</p>
        </div>
    );
};

// Tag Form Dialog
const TagForm = ({ tag, bioLinkPages, onSubmit, onCancel }) => {
    const [formData, setFormData] = useState({
        name: '',
        type: 'disc',
        linked_hub_id: '',
        design_settings: {
            logo_url: '',
            background_color: '#ffffff',
            text_color: '#000000',
            primary_text: 'Tap to Connect',
            secondary_text: '',
            full_design_url: '',
        }
    });

    useEffect(() => {
        if (tag) {
            setFormData({
                ...tag,
                design_settings: {
                    ...formData.design_settings,
                    ...(tag.design_settings || {})
                }
            });
        }
    }, [tag, formData.design_settings]);

    const handleChange = (field, value) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    const handleDesignChange = (field, value) => {
        setFormData(prev => ({
            ...prev,
            design_settings: {
                ...prev.design_settings,
                [field]: value
            }
        }));
    };
    
    const handleFileUpload = async (event, field) => {
        const file = event.target.files[0];
        if (file) {
            toast.info("Uploading image...");
            try {
                const { file_url } = await UploadFile({ file });
                handleDesignChange(field, file_url);
                toast.success("Image uploaded.");
            } catch (error) {
                toast.error("Upload failed.");
            }
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        onSubmit(formData);
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
                <Label>Tag Name</Label>
                <Input value={formData.name} onChange={(e) => handleChange('name', e.target.value)} placeholder="e.g., Welcome Center Kiosk" required />
            </div>
            <div className="space-y-2">
                <Label>Tag Type</Label>
                <Select value={formData.type} onValueChange={(val) => handleChange('type', val)}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                        <SelectItem value="disc">Disc</SelectItem>
                        <SelectItem value="card">Card</SelectItem>
                        <SelectItem value="sticker">Sticker</SelectItem>
                    </SelectContent>
                </Select>
            </div>
            <div className="space-y-2">
                <Label>Linked Hub Page</Label>
                <Select value={formData.linked_hub_id} onValueChange={(val) => handleChange('linked_hub_id', val)} required>
                    <SelectTrigger><SelectValue placeholder="Select a Link in Bio page" /></SelectTrigger>
                    <SelectContent>
                        {bioLinkPages.map(page => (
                            <SelectItem key={page.id} value={page.id}>{page.title}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-base"><Palette className="w-4 h-4" /> Design Settings</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="space-y-2">
                        <Label>Upload Full Design</Label>
                        <Input type="file" accept="image/*" onChange={(e) => handleFileUpload(e, 'full_design_url')} />
                        <p className="text-xs text-slate-500">Upload a complete design image. This will override individual settings below.</p>
                        {formData.design_settings.full_design_url && <img src={formData.design_settings.full_design_url} alt="Design preview" className="w-32 h-32 object-cover rounded-md mt-2" />}
                    </div>

                    <div className="space-y-4 pt-4 border-t">
                        <p className="text-sm font-medium text-slate-600">Or customize elements:</p>
                        <div className="space-y-2">
                            <Label>Logo</Label>
                             <Input type="file" accept="image/*" onChange={(e) => handleFileUpload(e, 'logo_url')} />
                        </div>
                        <div className="space-y-2">
                            <Label>Primary Text</Label>
                            <Input value={formData.design_settings.primary_text} onChange={(e) => handleDesignChange('primary_text', e.target.value)} />
                        </div>
                        <div className="space-y-2">
                            <Label>Secondary Text</Label>
                            <Input value={formData.design_settings.secondary_text} onChange={(e) => handleDesignChange('secondary_text', e.target.value)} />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                             <div className="space-y-2">
                                <Label>Background Color</Label>
                                <ColorPicker color={formData.design_settings.background_color} onChange={(color) => handleDesignChange('background_color', color)} />
                            </div>
                            <div className="space-y-2">
                                <Label>Text Color</Label>
                                <ColorPicker color={formData.design_settings.text_color} onChange={(color) => handleDesignChange('text_color', color)} />
                            </div>
                        </div>
                    </div>
                </CardContent>
            </Card>

            <DialogFooter>
                <Button type="button" variant="ghost" onClick={onCancel}>Cancel</Button>
                <Button type="submit">Save Tag</Button>
            </DialogFooter>
        </form>
    );
};

export default function PhysicalTagsPage() {
    const [tags, setTags] = useState([]);
    const [bioLinkPages, setBioLinkPages] = useState([]);
    const [client, setClient] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [editingTag, setEditingTag] = useState(null);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        setIsLoading(true);
        try {
            const user = await User.me();
            if (user.client_id) {
                const [clientData, tagsData, pagesData] = await Promise.all([
                    Client.get(user.client_id),
                    PhysicalTag.filter({ client_id: user.client_id }),
                    BioLinkPage.filter({ client_id: user.client_id })
                ]);
                setClient(clientData);
                setTags(tagsData);
                setBioLinkPages(pagesData);
            }
        } catch (error) {
            toast.error("Failed to load data.");
        } finally {
            setIsLoading(false);
        }
    };

    const handleFormSubmit = async (formData) => {
        try {
            if (editingTag) {
                await PhysicalTag.update(editingTag.id, formData);
                toast.success("Tag updated successfully.");
            } else {
                await PhysicalTag.create({ ...formData, client_id: client.id });
                toast.success("Tag created successfully.");
            }
            setIsFormOpen(false);
            setEditingTag(null);
            loadData();
        } catch (error) {
            toast.error("Failed to save tag.");
        }
    };

    const handleEdit = (tag) => {
        setEditingTag(tag);
        setIsFormOpen(true);
    };

    const handleDelete = async (tagId) => {
        if (window.confirm("Are you sure you want to delete this tag?")) {
            try {
                await PhysicalTag.delete(tagId);
                toast.success("Tag deleted.");
                loadData();
            } catch (error) {
                toast.error("Failed to delete tag.");
            }
        }
    };

    if (isLoading) {
        return <div className="flex h-full items-center justify-center"><Loader2 className="animate-spin" /></div>;
    }

    return (
        <div className="p-6 max-w-7xl mx-auto space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold">Physical Tags (NFC)</h1>
                    <p className="text-slate-600 mt-1">Design and manage your church's NFC tags.</p>
                </div>
                <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
                    <DialogTrigger asChild>
                        <Button onClick={() => setEditingTag(null)}><Plus className="mr-2 h-4 w-4" /> Add New Tag</Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>{editingTag ? 'Edit Tag' : 'Create New Tag'}</DialogTitle>
                        </DialogHeader>
                        <TagForm 
                            tag={editingTag} 
                            bioLinkPages={bioLinkPages}
                            onSubmit={handleFormSubmit} 
                            onCancel={() => setIsFormOpen(false)} 
                        />
                    </DialogContent>
                </Dialog>
            </div>

            {tags.length === 0 ? (
                <Card className="text-center py-12">
                    <Nfc className="mx-auto h-12 w-12 text-slate-400" />
                    <h3 className="mt-4 text-lg font-medium">No NFC Tags Yet</h3>
                    <p className="mt-1 text-sm text-slate-500">Click 'Add New Tag' to create your first physical tag.</p>
                </Card>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {tags.map(tag => (
                        <Card key={tag.id}>
                            <CardHeader>
                                <CardTitle className="flex justify-between items-start">
                                    <span>{tag.name}</span>
                                    <div className="flex items-center gap-1">
                                        <Button variant="ghost" size="icon" onClick={() => handleEdit(tag)}>
                                            <Edit className="h-4 w-4" />
                                        </Button>
                                        <Button variant="ghost" size="icon" onClick={() => handleDelete(tag.id)} className="text-red-500 hover:text-red-600">
                                            <Trash2 className="h-4 w-4" />
                                        </Button>
                                    </div>
                                </CardTitle>
                                <CardDescription>Taps: {tag.tap_count}</CardDescription>
                            </CardHeader>
                            <CardContent className="flex justify-center">
                                <TagPreview designSettings={tag.design_settings} />
                            </CardContent>
                        </Card>
                    ))}
                </div>
            )}
        </div>
    );
}
