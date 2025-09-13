import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import ColorPicker from '../customization/ColorPicker';
import { Loader2 } from 'lucide-react';

export default function MinistryForm({ isOpen, onClose, ministry, onSave }) {
    const [formData, setFormData] = useState({});
    const [isSaving, setIsSaving] = useState(false);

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

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSaving(true);
        await onSave(formData);
        setIsSaving(false);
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
                <form onSubmit={handleSubmit} className="space-y-4 py-4 max-h-[70vh] overflow-y-auto px-1">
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
                        <Textarea id="description" value={formData.description || ''} onChange={handleChange} />
                    </div>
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

                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
                        <Button type="submit" disabled={isSaving}>
                            {isSaving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                            Save Ministry
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}