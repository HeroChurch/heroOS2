import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { sendHeroTextRegistrationEmail } from '@/api/functions';

export default function OnboardingForm({ onSuccess }) {
    const [formData, setFormData] = useState({
        church_name: '',
        contact_name: '',
        email: '',
        phone: '',
        address: '',
        city: '',
        state: '',
        zip: '',
        country: 'US',
        website_url: ''
    });
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.id]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            const { data, error } = await sendHeroTextRegistrationEmail(formData);
            if (error || !data.success) {
                throw new Error(error?.message || 'Submission failed. Please try again.');
            }
            toast.success("Registration details submitted!");
            onSuccess();
        } catch (error) {
            toast.error(error.message);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4 py-4 max-h-[70vh] overflow-y-auto px-1">
            <Input id="church_name" placeholder="Church Name" onChange={handleChange} required />
            <Input id="website_url" placeholder="Church Website URL (https://...)" type="url" onChange={handleChange} required />
            <h4 className="font-semibold pt-2">Mailing Address (for 10DLC Compliance)</h4>
            <Input id="address" placeholder="Street Address" onChange={handleChange} required />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                <Input id="city" placeholder="City" onChange={handleChange} required />
                <Input id="state" placeholder="State (2-letter code)" onChange={handleChange} required />
                <Input id="zip" placeholder="ZIP Code" onChange={handleChange} required />
            </div>
            <h4 className="font-semibold pt-2">Primary Contact Person</h4>
            <Input id="contact_name" placeholder="Full Name" onChange={handleChange} required />
            <Input id="email" placeholder="Email" type="email" onChange={handleChange} required />
            <Input id="phone" placeholder="Phone Number" type="tel" onChange={handleChange} required />
            <div className="flex justify-end pt-4">
                <Button type="submit" disabled={isSubmitting}>
                    {isSubmitting && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                    Submit Registration
                </Button>
            </div>
        </form>
    );
}