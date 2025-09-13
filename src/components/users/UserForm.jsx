import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Switch } from '@/components/ui/switch';
import { Loader2 } from 'lucide-react';

export default function UserForm({ isOpen, onClose, user, onSave, permissionLabels }) {
    const [formData, setFormData] = useState({
        first_name: '',
        last_name: '',
        email: '',
        church_role: 'volunteer',
        permissions: [],
        is_active: true,
    });
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        if (user) {
            setFormData({
                first_name: user.first_name || '',
                last_name: user.last_name || '',
                email: user.email || '',
                church_role: user.church_role || 'volunteer',
                permissions: user.permissions || [],
                is_active: user.is_active !== false,
            });
        } else {
            setFormData({
                first_name: '',
                last_name: '',
                email: '',
                church_role: 'volunteer',
                permissions: [],
                is_active: true,
            });
        }
    }, [user, isOpen]);

    const handleChange = (field, value) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    const handlePermissionChange = (permission, checked) => {
        setFormData(prev => {
            const newPermissions = checked
                ? [...prev.permissions, permission]
                : prev.permissions.filter(p => p !== permission);
            return { ...prev, permissions: newPermissions };
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSaving(true);
        await onSave(formData);
        setIsSaving(false);
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-[600px]">
                <DialogHeader>
                    <DialogTitle>{user ? 'Edit User' : 'Invite New User'}</DialogTitle>
                    <DialogDescription>
                        {user ? 'Update the user\'s details and permissions.' : 'Enter the new user\'s information to send an invitation.'}
                    </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4 py-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <Label htmlFor="first_name">First Name</Label>
                            <Input id="first_name" value={formData.first_name} onChange={(e) => handleChange('first_name', e.target.value)} required />
                        </div>
                        <div>
                            <Label htmlFor="last_name">Last Name</Label>
                            <Input id="last_name" value={formData.last_name} onChange={(e) => handleChange('last_name', e.target.value)} required />
                        </div>
                    </div>
                    <div>
                        <Label htmlFor="email">Email Address</Label>
                        <Input id="email" type="email" value={formData.email} onChange={(e) => handleChange('email', e.target.value)} required disabled={!!user} />
                        { !user && <p className="text-xs text-slate-500 mt-1">An invitation to set up their account will be sent to this email.</p>}
                    </div>
                    <div>
                        <Label htmlFor="church_role">Role</Label>
                        <Select value={formData.church_role} onValueChange={(value) => handleChange('church_role', value)}>
                            <SelectTrigger id="church_role">
                                <SelectValue placeholder="Select a role" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="church_admin">Church Admin</SelectItem>
                                <SelectItem value="staff">Staff</SelectItem>
                                <SelectItem value="volunteer">Volunteer</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <div>
                        <Label>Permissions</Label>
                        <div className="grid grid-cols-2 gap-4 p-4 border rounded-md">
                            {Object.entries(permissionLabels).map(([key, label]) => (
                                <div key={key} className="flex items-center space-x-2">
                                    <Checkbox
                                        id={`perm-${key}`}
                                        checked={formData.permissions.includes(key)}
                                        onCheckedChange={(checked) => handlePermissionChange(key, checked)}
                                    />
                                    <Label htmlFor={`perm-${key}`} className="font-normal">{label}</Label>
                                </div>
                            ))}
                        </div>
                    </div>
                     {user && (
                        <div className="flex items-center justify-between pt-4 border-t">
                             <Label htmlFor="is_active" className="font-semibold">Account Status</Label>
                             <div className="flex items-center gap-2">
                                <Switch id="is_active" checked={formData.is_active} onCheckedChange={(checked) => handleChange('is_active', checked)} />
                                <span className="text-sm">{formData.is_active ? 'Active' : 'Inactive'}</span>
                             </div>
                        </div>
                    )}
                </form>
                <DialogFooter>
                    <Button variant="outline" onClick={onClose}>Cancel</Button>
                    <Button type="submit" onClick={handleSubmit} disabled={isSaving}>
                        {isSaving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                        {user ? 'Save Changes' : 'Send Invitation'}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}