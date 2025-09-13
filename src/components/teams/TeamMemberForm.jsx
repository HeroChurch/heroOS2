
import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { MultiSelect } from 'react-multi-select-component';
import { Switch } from '@/components/ui/switch';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Badge } from '@/components/ui/badge';
import { X } from 'lucide-react';

const allTags = ["worship", "kids", "youth", "tech", "hospitality", "chat_moderator"];

// Define initial state for the form data
const initialState = {
    name: '',
    email: '',
    phone: '',
    position: '',
    is_paid: false,
    campus: '',
    office_phone: '',
    cell_phone: '',
    emergency_contact: '',
    roles: [],
    tags: []
};

export default function TeamMemberForm({ member, roles, onSave, onCancel, client }) {
    const [formData, setFormData] = useState(initialState);
    const [newTag, setNewTag] = useState(""); // This state is defined but not explicitly used in the provided Select logic for adding tags.

    useEffect(() => {
        if (member) {
            setFormData({
                name: member.name || '',
                email: member.email || '',
                phone: member.phone || '',
                position: member.position || '',
                is_paid: member.is_paid || false,
                campus: member.campus || '',
                office_phone: member.office_phone || '',
                cell_phone: member.cell_phone || '',
                emergency_contact: member.emergency_contact || '',
                roles: member.roles || [],
                tags: member.tags || []
            });
        } else {
            // Reset to initial state when no member is provided (e.g., for new member creation)
            setFormData(initialState);
        }
    }, [member]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleRoleChange = (selected) => {
        setFormData(prev => ({ ...prev, roles: selected.map(s => s.value) }));
    };

    const handleAddTag = (tag) => {
        if (tag && !formData.tags.includes(tag)) {
            setFormData(prev => ({ ...prev, tags: [...prev.tags, tag] }));
        }
    };

    const handleRemoveTag = (tagToRemove) => {
        setFormData(prev => ({ ...prev, tags: prev.tags.filter(tag => tag !== tagToRemove) }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        onSave(formData); // Changed from onSubmit to onSave as per outline
    };

    const roleOptions = roles.map(role => ({ label: role.name, value: role.id }));
    const selectedRoles = roleOptions.filter(option => formData.roles.includes(option.value));

    // tagOptions and selectedTags for MultiSelect are removed as the tag UI has changed.

    return (
        <form onSubmit={handleSubmit} className="space-y-6"> {/* Class name changed from space-y-4 to space-y-6 */}
            <Input name="name" placeholder="Full Name" value={formData.name} onChange={handleChange} required />
            <Input name="email" type="email" placeholder="Email Address" value={formData.email} onChange={handleChange} required />
            <Input name="phone" placeholder="Primary Phone" value={formData.phone} onChange={handleChange} />
            <Input name="office_phone" placeholder="Office Phone" value={formData.office_phone} onChange={handleChange} />
            <Input name="cell_phone" placeholder="Cell Phone" value={formData.cell_phone} onChange={handleChange} />
            <Input name="emergency_contact" placeholder="Emergency Contact (Name & Number)" value={formData.emergency_contact} onChange={handleChange} />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                    <Label htmlFor="position">Position/Title</Label>
                    <Input id="position" name="position" value={formData.position} onChange={handleChange} />
                </div>
                <div className="space-y-2">
                    <Label>Tags</Label>
                    <div className="flex flex-wrap gap-2">
                        {formData.tags.map(tag => (
                            <Badge key={tag} variant="secondary" className="flex items-center gap-1">
                                {tag.replace('_', ' ')}
                                <button type="button" onClick={() => handleRemoveTag(tag)} className="ml-1 rounded-full hover:bg-slate-200 p-0.5">
                                    <X className="w-3 h-3" />
                                </button>
                            </Badge>
                        ))}
                    </div>
                    <Select onValueChange={handleAddTag}>
                        <SelectTrigger>
                            <SelectValue placeholder="Add a tag..." />
                        </SelectTrigger>
                        <SelectContent>
                            {allTags.filter(t => !formData.tags.includes(t)).map(tag => (
                                <SelectItem key={tag} value={tag} className="capitalize">{tag.replace('_', ' ')}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
            </div>

            <div className="space-y-2">
                <Label>Campus</Label>
                <Select value={formData.campus} onValueChange={(value) => setFormData(prev => ({ ...prev, campus: value }))}>
                    <SelectTrigger><SelectValue placeholder="Select a campus..." /></SelectTrigger>
                    <SelectContent>
                        {client?.campuses?.map(campus => (
                            <SelectItem key={campus.id} value={campus.name}>{campus.name}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>

            <div className="space-y-2">
                <Label>Roles</Label>
                <MultiSelect
                    options={roleOptions}
                    value={selectedRoles}
                    onChange={handleRoleChange}
                    labelledBy="Select Roles"
                    className="w-full"
                />
            </div>

            <div className="flex items-center gap-2">
                <Switch
                    id="is_paid"
                    checked={formData.is_paid}
                    onCheckedChange={(checked) => setFormData(prev => ({ ...prev, is_paid: checked }))}
                />
                <Label htmlFor="is_paid">This is a paid position</Label>
            </div>

            <div className="flex justify-end gap-2 pt-4">
                <Button type="button" variant="ghost" onClick={onCancel}>Cancel</Button>
                <Button type="submit">Save Member</Button>
            </div>
        </form>
    );
}
