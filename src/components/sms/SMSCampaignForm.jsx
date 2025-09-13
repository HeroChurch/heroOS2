import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Loader2, Plus, Trash2 } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';


const useCases = [
    { value: 'ACCOUNT_NOTIFICATIONS', label: 'Account Notifications' },
    { value: 'CUSTOMER_CARE', label: 'Customer Care' },
    { value: 'DELIVERY_NOTIFICATIONS', label: 'Delivery Notifications' },
    { value: 'FRAUD_ALERT_MESSAGING', label: 'Fraud Alerts' },
    { value: 'HIGHER_EDUCATION', label: 'Higher Education' },
    { value: 'MARKETING', label: 'Marketing' },
    { value: 'POLLING_AND_VOTING', label: 'Polling & Voting' },
    { value: 'PUBLIC_SERVICE_ANNOUNCEMENT', label: 'Public Service Announcement' },
    { value: 'SECURITY_ALERT', label: 'Security Alerts' },
    { value: '2FA', label: 'Two-Factor Authentication' },
];

export default function SMSCampaignForm({ onSubmit, onCancel, isSubmitting }) {
    const [name, setName] = useState('');
    const [useCase, setUseCase] = useState('');
    const [description, setDescription] = useState('');
    const [sampleMessages, setSampleMessages] = useState(['', '']);

    const handleSampleChange = (index, value) => {
        const newSamples = [...sampleMessages];
        newSamples[index] = value;
        setSampleMessages(newSamples);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (sampleMessages.some(s => !s.trim())) {
            alert('Please provide all sample messages.');
            return;
        }
        onSubmit({ name, use_case: useCase, description, sample_messages: sampleMessages });
    };

    return (
        <Dialog open={true} onOpenChange={(isOpen) => !isOpen && onCancel()}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Create New SMS Campaign</DialogTitle>
                    <DialogDescription>Describe how you'll use SMS to get approval from carriers.</DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4 py-4">
                    <Input placeholder="Campaign Name (e.g., 'Event Reminders')" value={name} onChange={e => setName(e.target.value)} required />
                    <Select onValueChange={setUseCase} required>
                        <SelectTrigger><SelectValue placeholder="Select a use case..." /></SelectTrigger>
                        <SelectContent>
                            {useCases.map(uc => <SelectItem key={uc.value} value={uc.value}>{uc.label}</SelectItem>)}
                        </SelectContent>
                    </Select>
                    <Textarea placeholder="Campaign description..." value={description} onChange={e => setDescription(e.target.value)} required />
                    <div>
                        <Label>Sample Messages</Label>
                        <div className="space-y-2">
                           {sampleMessages.map((sample, index) => (
                                <Input 
                                    key={index}
                                    placeholder={`Sample message ${index + 1}`}
                                    value={sample}
                                    onChange={e => handleSampleChange(index, e.target.value)}
                                    required
                                />
                           ))}
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">Provide at least 2 examples of messages you will send.</p>
                    </div>
                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
                        <Button type="submit" disabled={isSubmitting}>
                            {isSubmitting && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                            Create Campaign
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}