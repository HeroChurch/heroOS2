import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

export default function AttendanceForm({ record, client, onSave, onCancel }) {
    const [formData, setFormData] = useState({
        record_date: new Date().toISOString().split('T')[0],
        record_name: '',
        campus: '',
        adult_count: '',
        teen_count: '',
        child_count: '',
        notes: ''
    });

    useEffect(() => {
        if (record) {
            setFormData({
                record_date: new Date(record.record_date).toISOString().split('T')[0],
                record_name: record.record_name || '',
                campus: record.campus || '',
                adult_count: record.adult_count || '',
                teen_count: record.teen_count || '',
                child_count: record.child_count || '',
                notes: record.notes || ''
            });
        }
    }, [record]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSelectChange = (name, value) => {
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        onSave(formData);
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                    <Label htmlFor="record_date">Date</Label>
                    <Input id="record_date" name="record_date" type="date" value={formData.record_date} onChange={handleChange} required />
                </div>
                <div className="space-y-1">
                    <Label htmlFor="campus">Campus</Label>
                    <Select name="campus" value={formData.campus} onValueChange={(value) => handleSelectChange('campus', value)} required>
                        <SelectTrigger><SelectValue placeholder="Select campus..." /></SelectTrigger>
                        <SelectContent>
                            {client?.campuses?.map(c => (
                                <SelectItem key={c.id} value={c.name}>{c.name}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
            </div>
            <div className="space-y-1">
                <Label htmlFor="record_name">Service / Event Name</Label>
                <Input id="record_name" name="record_name" value={formData.record_name} onChange={handleChange} required placeholder="e.g., Sunday 9am Service" />
            </div>
             <div className="grid grid-cols-3 gap-4">
                <div className="space-y-1">
                    <Label htmlFor="adult_count">Adults</Label>
                    <Input id="adult_count" name="adult_count" type="number" value={formData.adult_count} onChange={handleChange} required />
                </div>
                 <div className="space-y-1">
                    <Label htmlFor="teen_count">Teens</Label>
                    <Input id="teen_count" name="teen_count" type="number" value={formData.teen_count} onChange={handleChange} />
                </div>
                <div className="space-y-1">
                    <Label htmlFor="child_count">Children</Label>
                    <Input id="child_count" name="child_count" type="number" value={formData.child_count} onChange={handleChange} required />
                </div>
            </div>
             <div className="space-y-1">
                <Label htmlFor="notes">Notes (Optional)</Label>
                <Input id="notes" name="notes" value={formData.notes} onChange={handleChange} />
            </div>
            <div className="flex justify-end gap-2">
                <Button type="button" variant="ghost" onClick={onCancel}>Cancel</Button>
                <Button type="submit">Save Record</Button>
            </div>
        </form>
    );
}