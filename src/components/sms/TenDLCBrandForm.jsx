import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { registerTenDLCBrand } from '@/api/functions';
import { Client, User } from '@/api/entities';
import { Loader2 } from 'lucide-react';

export default function TenDLCBrandForm({ onSave, simpleMode = false }) {
    const [formData, setFormData] = useState({
        legal_company_name: '',
        doing_business_as: '',
        ein: '',
        address: '',
        city: '',
        state: '',
        zip: '',
        website_url: '',
        contact_name: '',
        contact_email: '',
        contact_phone: '',
    });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [client, setClient] = useState(null);

    useEffect(() => {
        const loadClient = async () => {
            const user = await User.me();
            const clientData = await Client.get(user.client_id);
            setClient(clientData);
            setFormData(prev => ({
                ...prev,
                legal_company_name: clientData.name || '',
                doing_business_as: clientData.doing_business_as || clientData.name || '',
                ein: clientData.ein || '',
                address: clientData.address?.street || '',
                city: clientData.address?.city || '',
                state: clientData.address?.state || '',
                zip: clientData.address?.zip || '',
                website_url: clientData.website_url || '',
            }));
        };
        loadClient();
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            await registerTenDLCBrand({ client_id: client.id, ...formData });
            toast.success('Brand registration submitted successfully!');
            if (onSave) onSave();
             if(simpleMode) {
                // In simple mode (onboarding), we navigate back after success
                window.location.href = '/SMSCampaigns';
            }
        } catch (error) {
            toast.error(error.data?.error || 'Failed to submit registration.');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <Label htmlFor="legal_company_name">Legal Company Name</Label>
                    <Input id="legal_company_name" name="legal_company_name" value={formData.legal_company_name} onChange={handleChange} required />
                </div>
                <div>
                    <Label htmlFor="doing_business_as">Doing Business As (DBA)</Label>
                    <Input id="doing_business_as" name="doing_business_as" value={formData.doing_business_as} onChange={handleChange} />
                </div>
            </div>
            <div>
                <Label htmlFor="ein">EIN (Tax ID, no hyphens)</Label>
                <Input id="ein" name="ein" value={formData.ein} onChange={handleChange} required />
            </div>
            <div>
                <Label htmlFor="address">Address</Label>
                <Input id="address" name="address" value={formData.address} onChange={handleChange} required />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                    <Label htmlFor="city">City</Label>
                    <Input id="city" name="city" value={formData.city} onChange={handleChange} required />
                </div>
                <div>
                    <Label htmlFor="state">State</Label>
                    <Input id="state" name="state" value={formData.state} onChange={handleChange} required />
                </div>
                <div>
                    <Label htmlFor="zip">ZIP Code</Label>
                    <Input id="zip" name="zip" value={formData.zip} onChange={handleChange} required />
                </div>
            </div>
             <div>
                <Label htmlFor="website_url">Website URL</Label>
                <Input id="website_url" name="website_url" value={formData.website_url} onChange={handleChange} required placeholder="https://..." />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                 <div>
                    <Label htmlFor="contact_name">Authorized Contact Name</Label>
                    <Input id="contact_name" name="contact_name" value={formData.contact_name} onChange={handleChange} required />
                </div>
                 <div>
                    <Label htmlFor="contact_email">Contact Email</Label>
                    <Input id="contact_email" name="contact_email" type="email" value={formData.contact_email} onChange={handleChange} required />
                </div>
            </div>
            <div>
                <Label htmlFor="contact_phone">Contact Phone</Label>
                <Input id="contact_phone" name="contact_phone" type="tel" value={formData.contact_phone} onChange={handleChange} required />
            </div>
            <Button type="submit" disabled={isSubmitting} className="w-full">
                {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Submit Registration'}
            </Button>
        </form>
    );
}