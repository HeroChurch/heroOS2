import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import ColorPicker from '../customization/ColorPicker';
import { Loader2, Upload, X, Plus, Trash2 } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { UploadFile } from '@/api/integrations';
import { toast } from 'sonner';

export default function MinistryForm({ isOpen, onClose, ministry, onSave }) {
    const [formData, setFormData] = useState({});
    const [isSaving, setIsSaving] = useState(false);
    const [isUploading, setIsUploading] = useState(false);

    useEffect(() => {
        if (ministry) {
            setFormData(ministry);
        } else {
            setFormData({
                name: '',
                slug: '',
                description: '',
                leader_name: '',
                contact_email: '',
                contact_phone: '',
                primary_color: '#3B82F6',
                accent_color: '#10B981',
                logo_url: '',
                website_url: '',
                facebook_url: '',
                instagram_url: '',
                twitter_url: '',
                youtube_url: '',
                meeting_schedule: [],
                room_location: '',
                is_active: true,
            });
        }
    }, [ministry]);

    const handleChange = (e) => {
        const { id, value } = e.target;
        setFormData(prev => ({ ...prev, [id]: value }));
    };
    
    const handleSlugChange = (e) => {
        const value = e.target.value.toLowerCase().replace(/[^a-z0-9-]+/g, '-');
        setFormData(prev => ({ ...prev, slug: value }));
    };

    const handleColorChange = (id, color) => {
        setFormData(prev => ({ ...prev, [id]: color }));
    };

    const handleLogoUpload = async (event) => {
        const file = event.target.files[0];
        if (file) {
            setIsUploading(true);
            try {
                const { file_url } = await UploadFile({ file });
                setFormData(prev => ({ ...prev, logo_url: file_url }));
                toast.success('Logo uploaded successfully!');
            } catch (error) {
                console.error('Upload failed:', error);
                toast.error('Failed to upload logo. Please try again.');
            } finally {
                setIsUploading(false);
            }
        }
    };

    const addMeetingTime = () => {
        const newMeeting = {
            day: 'sunday',
            time: '10:00',
            frequency: 'weekly'
        };
        setFormData(prev => ({
            ...prev,
            meeting_schedule: [...(prev.meeting_schedule || []), newMeeting]
        }));
    };

    const removeMeetingTime = (index) => {
        setFormData(prev => ({
            ...prev,
            meeting_schedule: prev.meeting_schedule.filter((_, i) => i !== index)
        }));
    };

    const updateMeetingTime = (index, field, value) => {
        setFormData(prev => ({
            ...prev,
            meeting_schedule: prev.meeting_schedule.map((meeting, i) => 
                i === index ? { ...meeting, [field]: value } : meeting
            )
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSaving(true);
        try {
            await onSave(formData);
            toast.success('Ministry saved successfully!');
            onClose();
        } catch (error) {
            console.error('Failed to save ministry:', error);
            toast.error('Failed to save ministry. Please try again.');
        } finally {
            setIsSaving(false);
        }
    };
    
    if (!isOpen) return null;

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-2xl">
                <DialogHeader>
                    <DialogTitle>{ministry ? 'Edit Ministry' : 'Create New Ministry'}</DialogTitle>
                    <DialogDescription>
                        Define a new ministry or department within your church.
                    </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-6 py-4 max-h-[80vh] overflow-y-auto px-1">
                    {/* Basic Information */}
                    <div className="space-y-4">
                        <h3 className="text-lg font-semibold text-slate-900 border-b pb-2">Basic Information</h3>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="name">Ministry Name</Label>
                                <Input id="name" value={formData.name || ''} onChange={handleChange} required />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="slug">URL Slug</Label>
                                <Input id="slug" value={formData.slug || ''} onChange={handleSlugChange} required placeholder="e.g., youth-ministry"/>
                            </div>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="description">Description</Label>
                            <Textarea id="description" value={formData.description || ''} onChange={handleChange} rows={3} />
                        </div>
                        <div className="flex items-center justify-between p-3 border rounded-lg">
                            <Label htmlFor="is_active">Ministry is Active</Label>
                            <Switch 
                                id="is_active" 
                                checked={formData.is_active !== false} 
                                onCheckedChange={(checked) => setFormData(prev => ({ ...prev, is_active: checked }))} 
                            />
                        </div>
                    </div>

                    {/* Logo Upload */}
                    <div className="space-y-4">
                        <h3 className="text-lg font-semibold text-slate-900 border-b pb-2">Logo & Branding</h3>
                        <div className="space-y-3">
                            <Label>Ministry Logo</Label>
                            <div className="flex items-center gap-4">
                                {formData.logo_url && (
                                    <div className="relative">
                                        <img 
                                            src={formData.logo_url} 
                                            alt="Ministry Logo" 
                                            className="w-16 h-16 object-cover rounded-lg border"
                                        />
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="icon"
                                            className="absolute -top-2 -right-2 h-6 w-6 rounded-full"
                                            onClick={() => setFormData(prev => ({ ...prev, logo_url: '' }))}
                                        >
                                            <X className="h-3 w-3" />
                                        </Button>
                                    </div>
                                )}
                                <div>
                                    <input
                                        type="file"
                                        id="logo-upload"
                                        className="hidden"
                                        accept="image/*"
                                        onChange={handleLogoUpload}
                                        disabled={isUploading}
                                    />
                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={() => document.getElementById('logo-upload').click()}
                                        disabled={isUploading}
                                        className="flex items-center gap-2"
                                    >
                                        {isUploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                                        {formData.logo_url ? 'Change Logo' : 'Upload Logo'}
                                    </Button>
                                </div>
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label>Primary Color</Label>
                                <ColorPicker color={formData.primary_color} onChange={(color) => handleColorChange('primary_color', color)} />
                            </div>
                            <div className="space-y-2">
                                <Label>Accent Color</Label>
                                <ColorPicker color={formData.accent_color} onChange={(color) => handleColorChange('accent_color', color)} />
                            </div>
                        </div>
                    </div>

                    {/* Leadership & Contact */}
                    <div className="space-y-4">
                        <h3 className="text-lg font-semibold text-slate-900 border-b pb-2">Leadership & Contact</h3>
                        <div className="space-y-2">
                            <Label htmlFor="leader_name">Leader Name</Label>
                            <Input id="leader_name" value={formData.leader_name || ''} onChange={handleChange} />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="contact_email">Contact Email</Label>
                                <Input id="contact_email" type="email" value={formData.contact_email || ''} onChange={handleChange} />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="contact_phone">Contact Phone</Label>
                                <Input id="contact_phone" type="tel" value={formData.contact_phone || ''} onChange={handleChange} />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="room_location">Meeting Room/Location</Label>
                            <Input 
                                id="room_location" 
                                value={formData.room_location || ''} 
                                onChange={handleChange} 
                                placeholder="e.g., Fellowship Hall, Room 201, Online via Zoom"
                            />
                        </div>
                    </div>

                    {/* Meeting Schedule */}
                    <div className="space-y-4">
                        <h3 className="text-lg font-semibold text-slate-900 border-b pb-2">Meeting Schedule</h3>
                        <div className="space-y-3">
                            {(formData.meeting_schedule || []).map((meeting, index) => (
                                <div key={index} className="flex items-center gap-3 p-3 border rounded-lg">
                                    <Select 
                                        value={meeting.day} 
                                        onValueChange={(value) => updateMeetingTime(index, 'day', value)}
                                    >
                                        <SelectTrigger className="w-32">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="sunday">Sunday</SelectItem>
                                            <SelectItem value="monday">Monday</SelectItem>
                                            <SelectItem value="tuesday">Tuesday</SelectItem>
                                            <SelectItem value="wednesday">Wednesday</SelectItem>
                                            <SelectItem value="thursday">Thursday</SelectItem>
                                            <SelectItem value="friday">Friday</SelectItem>
                                            <SelectItem value="saturday">Saturday</SelectItem>
                                        </SelectContent>
                                    </Select>
                                    <Input
                                        type="time"
                                        value={meeting.time}
                                        onChange={(e) => updateMeetingTime(index, 'time', e.target.value)}
                                        className="w-24"
                                    />
                                    <Select 
                                        value={meeting.frequency} 
                                        onValueChange={(value) => updateMeetingTime(index, 'frequency', value)}
                                    >
                                        <SelectTrigger className="w-28">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="weekly">Weekly</SelectItem>
                                            <SelectItem value="biweekly">Bi-weekly</SelectItem>
                                            <SelectItem value="monthly">Monthly</SelectItem>
                                        </SelectContent>
                                    </Select>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="icon"
                                        onClick={() => removeMeetingTime(index)}
                                        className="text-red-600"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </Button>
                                </div>
                            ))}
                            <Button
                                type="button"
                                variant="outline"
                                onClick={addMeetingTime}
                                className="flex items-center gap-2"
                            >
                                <Plus className="w-4 h-4" />
                                Add Meeting Time
                            </Button>
                        </div>
                    </div>

                    {/* Social Media Links */}
                    <div className="space-y-4">
                        <h3 className="text-lg font-semibold text-slate-900 border-b pb-2">Social Media & Website</h3>
                        <div className="grid grid-cols-1 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="website_url">Website URL</Label>
                                <Input 
                                    id="website_url" 
                                    type="url" 
                                    value={formData.website_url || ''} 
                                    onChange={handleChange} 
                                    placeholder="https://yourministry.com"
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="facebook_url">Facebook</Label>
                                    <Input 
                                        id="facebook_url" 
                                        type="url" 
                                        value={formData.facebook_url || ''} 
                                        onChange={handleChange} 
                                        placeholder="https://facebook.com/yourministry"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="instagram_url">Instagram</Label>
                                    <Input 
                                        id="instagram_url" 
                                        type="url" 
                                        value={formData.instagram_url || ''} 
                                        onChange={handleChange} 
                                        placeholder="https://instagram.com/yourministry"
                                    />
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="twitter_url">Twitter</Label>
                                    <Input 
                                        id="twitter_url" 
                                        type="url" 
                                        value={formData.twitter_url || ''} 
                                        onChange={handleChange} 
                                        placeholder="https://twitter.com/yourministry"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="youtube_url">YouTube</Label>
                                    <Input 
                                        id="youtube_url" 
                                        type="url" 
                                        value={formData.youtube_url || ''} 
                                        onChange={handleChange} 
                                        placeholder="https://youtube.com/yourministry"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={onClose} disabled={isSaving}>Cancel</Button>
                        <Button type="submit" disabled={isSaving}>
                            {isSaving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                            {isSaving ? 'Saving...' : 'Save Ministry'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}