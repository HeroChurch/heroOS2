import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { toast } from 'sonner';
import { ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const HeroTextUpsell = ({ onStart }) => (
    <Card className="max-w-2xl mx-auto">
        <CardHeader>
            <CardTitle>🚀 Unlock HeroText: Your Church's SMS Superpower</CardTitle>
            <CardDescription>Engage your community like never before with bulk SMS, automated follow-ups, and Text-to-Give functionality. Get a dedicated phone number for your ministry.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
            <ul className="list-disc list-inside space-y-2 text-slate-700">
                <li><span className="font-semibold">Dedicated Phone Number:</span> A local number for all your church communication.</li>
                <li><span className="font-semibold">10DLC Compliance:</span> We handle the complex carrier registration for you.</li>
                <li><span className="font-semibold">Bulk Messaging:</span> Send announcements and updates to your entire congregation instantly.</li>
                <li><span className="font-semibold">Text-to-Give:</span> Simple, fast, and effective mobile giving.</li>
            </ul>
        </CardContent>
        <CardFooter>
            <Button onClick={onStart} className="w-full">Begin HeroText Setup</Button>
        </CardFooter>
    </Card>
);

const OnboardingForm = ({ onBack }) => {
    const [formData, setFormData] = useState({
        legal_company_name: '',
        doing_business_as: '',
        ein: '',
        address: '',
        city: '',
        state: '',
        zip: '',
        website_url: 'https://',
        contact_name: '',
        contact_email: '',
        contact_phone: ''
    });

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        // Here you would call a backend function to submit the data
        console.log(formData);
        toast.success("Registration submitted! We'll notify you once your number is approved and ready.");
        // Potentially redirect or show a success state
    };

    return (
        <Card className="max-w-2xl mx-auto">
            <form onSubmit={handleSubmit}>
                <CardHeader>
                    <CardTitle>10DLC Brand Registration</CardTitle>
                    <CardDescription>To comply with carrier regulations and ensure high message deliverability, we need to register your church as a brand. Please provide the following information accurately.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="grid md:grid-cols-2 gap-4">
                        <div className="space-y-1">
                            <Label htmlFor="legal_company_name">Legal Church Name</Label>
                            <Input id="legal_company_name" name="legal_company_name" value={formData.legal_company_name} onChange={handleChange} required />
                        </div>
                        <div className="space-y-1">
                            <Label htmlFor="doing_business_as">Doing Business As (if different)</Label>
                            <Input id="doing_business_as" name="doing_business_as" value={formData.doing_business_as} onChange={handleChange} />
                        </div>
                    </div>
                     <div className="space-y-1">
                        <Label htmlFor="ein">EIN (Tax ID)</Label>
                        <Input id="ein" name="ein" value={formData.ein} onChange={handleChange} required placeholder="XX-XXXXXXX" />
                    </div>
                     <div className="space-y-1">
                        <Label htmlFor="address">Street Address</Label>
                        <Input id="address" name="address" value={formData.address} onChange={handleChange} required />
                    </div>
                    <div className="grid md:grid-cols-3 gap-4">
                        <div className="space-y-1">
                            <Label htmlFor="city">City</Label>
                            <Input id="city" name="city" value={formData.city} onChange={handleChange} required />
                        </div>
                        <div className="space-y-1">
                            <Label htmlFor="state">State</Label>
                            <Input id="state" name="state" value={formData.state} onChange={handleChange} required />
                        </div>
                        <div className="space-y-1">
                            <Label htmlFor="zip">ZIP Code</Label>
                            <Input id="zip" name="zip" value={formData.zip} onChange={handleChange} required />
                        </div>
                    </div>
                     <div className="space-y-1">
                        <Label htmlFor="website_url">Website URL</Label>
                        <Input id="website_url" name="website_url" type="url" value={formData.website_url} onChange={handleChange} required />
                    </div>
                    <div className="grid md:grid-cols-3 gap-4">
                        <div className="space-y-1">
                            <Label htmlFor="contact_name">Contact Name</Label>
                            <Input id="contact_name" name="contact_name" value={formData.contact_name} onChange={handleChange} required />
                        </div>
                        <div className="space-y-1">
                            <Label htmlFor="contact_email">Contact Email</Label>
                            <Input id="contact_email" name="contact_email" type="email" value={formData.contact_email} onChange={handleChange} required />
                        </div>
                         <div className="space-y-1">
                            <Label htmlFor="contact_phone">Contact Phone</Label>
                            <Input id="contact_phone" name="contact_phone" type="tel" value={formData.contact_phone} onChange={handleChange} required />
                        </div>
                    </div>
                </CardContent>
                <CardFooter className="flex justify-between">
                     <Button type="button" variant="outline" onClick={onBack}>
                        <ArrowLeft className="w-4 h-4 mr-2"/> Back
                     </Button>
                     <Button type="submit">Submit Registration</Button>
                </CardFooter>
            </form>
        </Card>
    );
};


export default function HeroTextOnboardingPage() {
    const [step, setStep] = useState('upsell'); // 'upsell' or 'form'
    const navigate = useNavigate();

    const handleBackToNav = () => {
        // Navigate to a main dashboard or communications page
        navigate('/SMSCampaigns');
    };

    const renderStep = () => {
        switch (step) {
            case 'form':
                return <OnboardingForm onBack={() => setStep('upsell')} />;
            case 'upsell':
            default:
                return <HeroTextUpsell onStart={() => setStep('form')} />;
        }
    };
    
    return (
        <div className="p-6">
             <Button variant="ghost" onClick={handleBackToNav} className="mb-4">
                <ArrowLeft className="w-4 h-4 mr-2"/> Back to SMS Settings
            </Button>
            {renderStep()}
        </div>
    );
}