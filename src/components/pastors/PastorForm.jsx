
import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { User } from 'lucide-react';

export default function PastorForm({ pastor, onSubmit, onCancel }) {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        position: 'Pastor', // Default value
        bio: '',
        photo_url: '',
        can_baptize: true
    });

    useEffect(() => {
        if (pastor) {
            setFormData({
                name: pastor.name || '',
                email: pastor.email || '',
                phone: pastor.phone || '',
                position: pastor.position || 'Pastor',
                bio: pastor.bio || '',
                photo_url: pastor.photo_url || '',
                can_baptize: pastor.can_baptize !== undefined ? pastor.can_baptize : true
            });
        }
    }, [pastor]);

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    const handlePhotoUpload = async (e) => {
        const file = e.target.files[0];
        if (file) {
            // In a real application, you'd upload this file to a service like S3
            // and get a URL back. For now, we'll simulate it or use a local object URL.
            const reader = new FileReader();
            reader.onloadend = () => {
                setFormData(prev => ({ ...prev, photo_url: reader.result }));
            };
            reader.readAsDataURL(file);
            // Example of how you might handle a real upload (pseudo-code):
            // const photoUrl = await uploadFile(file);
            // setFormData(prev => ({ ...prev, photo_url: photoUrl }));
        }
    };
    
    const handleSubmit = (e) => {
        e.preventDefault();
        onSubmit(formData);
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div className="flex items-center gap-4">
                {formData.photo_url ? (
                    <img src={formData.photo_url} alt={formData.name} className="w-20 h-20 rounded-full object-cover"/>
                ) : (
                    <div className="w-20 h-20 rounded-full bg-slate-200 flex items-center justify-center">
                        <User className="w-10 h-10 text-slate-400"/>
                    </div>
                )}
                <div className="space-y-1">
                    <Label htmlFor="photoUpload">Leader's Photo</Label>
                    <Input id="photoUpload" type="file" onChange={handlePhotoUpload} className="text-sm" />
                </div>
            </div>
            <Input name="name" placeholder="Full Name" value={formData.name} onChange={handleChange} required />
            <Input name="email" type="email" placeholder="Email Address" value={formData.email} onChange={handleChange} required />
            <div className="space-y-2">
                <Label>Title / Position</Label>
                <Input name="position" placeholder="e.g., Senior Pastor, Youth Director" value={formData.position} onChange={handleChange} required />
                <p className="text-xs text-slate-500">You can add any custom leadership title.</p>
            </div>
            <Input name="phone" type="tel" placeholder="Phone Number" value={formData.phone} onChange={handleChange} />
            <Textarea name="bio" placeholder="Short bio..." value={formData.bio} onChange={handleChange} />
             <div className="flex items-center gap-2">
                <Switch id="can_baptize" checked={formData.can_baptize} onCheckedChange={(checked) => setFormData({...formData, can_baptize: checked})} />
                <Label htmlFor="can_baptize">Can perform baptisms</Label>
            </div>
            <div className="flex justify-end gap-2">
                <Button type="button" variant="ghost" onClick={onCancel}>Cancel</Button>
                <Button type="submit">Save Leader</Button>
            </div>
        </form>
    );
}
