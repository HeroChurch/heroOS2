import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';

export default function ServicePlanForm({ client, plan, onSave, onCancel }) {
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        service_date: '',
        service_type: 'sunday_service',
        campus: '',
        status: 'draft',
    });
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        if (plan) {
            setFormData({
                ...plan,
                service_date: plan.service_date ? new Date(plan.service_date).toISOString().slice(0, 16) : '',
            });
        } else {
            setFormData({
                title: '',
                description: '',
                service_date: '',
                service_type: 'sunday_service',
                campus: client?.campuses?.[0]?.name || '',
                status: 'draft',
            });
        }
    }, [plan, client]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSelectChange = (name, value) => {
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSaving(true);
        try {
            await onSave({ ...formData, client_id: client.id });
        } catch (error) {
            toast.error("Failed to save service plan.");
            console.error(error);
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <Label htmlFor="title">Service Title</Label>
                    <Input id="title" name="title" value={formData.title} onChange={handleChange} required />
                </div>
                <div>
                    <Label htmlFor="service_date">Service Date & Time</Label>
                    <Input id="service_date" name="service_date" type="datetime-local" value={formData.service_date} onChange={handleChange} required />
                </div>
                <div>
                    <Label htmlFor="service_type">Service Type</Label>
                    <Select name="service_type" value={formData.service_type} onValueChange={(v) => handleSelectChange('service_type', v)}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                            <SelectItem value="sunday_service">Sunday Service</SelectItem>
                            <SelectItem value="evening_service">Evening Service</SelectItem>
                            <SelectItem value="midweek">Midweek</SelectItem>
                            <SelectItem value="special_event">Special Event</SelectItem>
                            <SelectItem value="holiday">Holiday</SelectItem>
                            <SelectItem value="shabbat_service">Shabbat Service</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
                <div>
                    <Label htmlFor="campus">Campus</Label>
                    <Select name="campus" value={formData.campus} onValueChange={(v) => handleSelectChange('campus', v)}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                            {client?.campuses?.map(c => <SelectItem key={c.id} value={c.name}>{c.name}</SelectItem>)}
                        </SelectContent>
                    </Select>
                </div>
            </div>
            <div>
                <Label htmlFor="description">Theme / Description</Label>
                <Textarea id="description" name="description" value={formData.description} onChange={handleChange} />
            </div>
            <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
                <Button type="submit" disabled={isSaving}>
                    {isSaving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                    Save Plan
                </Button>
            </div>
        </form>
    );
}