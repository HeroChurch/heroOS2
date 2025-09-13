
import React, { useState, useEffect } from 'react';
import { User, Client } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Loader2, ArrowRight } from 'lucide-react';
import { toast, Toaster } from 'sonner';
import { sendOnboardingEmail } from '@/api/functions';

const OnboardingStep = ({ title, children, onNext, isLastStep, isLoading }) => (
    <Card className="w-full max-w-md">
        <CardHeader>
            <CardTitle className="text-2xl">{title}</CardTitle>
        </CardHeader>
        <CardContent>
            {children}
        </CardContent>
        <CardFooter className="flex justify-end">
            <Button onClick={onNext} disabled={isLoading}>
                {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : (isLastStep ? 'Finish Setup' : 'Next')}
                {!isLoading && !isLastStep && <ArrowRight className="w-4 h-4 ml-2" />}
            </Button>
        </CardFooter>
    </Card>
);

export default function Onboarding() {
    const [step, setStep] = useState(1);
    const [user, setUser] = useState(null);
    const [isLoading, setIsLoading] = useState(true); // Manages overall loading state for data fetching and form submission
    const [clientName, setClientName] = useState('');
    const [websiteUrl, setWebsiteUrl] = useState('');

    useEffect(() => {
        const fetchUserAndClientData = async () => {
            try {
                const userData = await User.me();
                setUser(userData);
                if (userData.client_id) {
                    const clientData = await Client.get(userData.client_id);
                    setClientName(clientData.name || '');
                    setWebsiteUrl(clientData.website_url || '');
                }
            } catch (error) {
                console.error("Error fetching user or client data:", error);
                toast.error("Failed to load initial data. Please try again.");
            } finally {
                setIsLoading(false);
            }
        };
        fetchUserAndClientData();
    }, []);

    const handleFinish = async () => {
        if (!clientName || !websiteUrl) {
            toast.error("Please fill out all fields.");
            return;
        }

        // Basic URL validation
        try {
            new URL(websiteUrl);
        } catch (e) {
            toast.error("Please enter a valid URL for your website (e.g., https://example.com).");
            return;
        }

        setIsLoading(true); // Indicate saving/finishing is in progress
        try {
            if (!user || !user.client_id) {
                toast.error("User or client ID not found. Cannot complete setup.");
                setIsLoading(false);
                return;
            }

            await Client.update(user.client_id, {
                name: clientName,
                website_url: websiteUrl,
                setup_completed: true
            });
            
            // Trigger the onboarding email
            await sendOnboardingEmail({ userId: user.id });

            toast.success("Onboarding complete! Welcome to HeroOS.");
            
            // Redirect to the external onboarding URL
            setTimeout(() => {
                window.location.href = 'https://hero.church/chatbotonboarding';
            }, 1500); // Give some time for toast to be seen

        } catch (error) {
            console.error("Failed to finish onboarding:", error);
            toast.error("An error occurred. Please try again.");
        } finally {
            setIsLoading(false); // Reset loading state
        }
    };
    
    // Global loading spinner when fetching initial user/client data
    if (isLoading && !user) {
        return (
            <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
                <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
            <Toaster />
            <div className="w-full max-w-md">
                {step === 1 && (
                    <OnboardingStep title="Welcome to HeroOS!" onNext={() => setStep(2)}>
                        <p className="text-slate-600">Let's get your church set up. This will only take a minute.</p>
                    </OnboardingStep>
                )}
                {step === 2 && (
                    <OnboardingStep title="Tell us about your church" onNext={handleFinish} isLastStep={true} isLoading={isLoading}>
                        <div className="space-y-4">
                            <div>
                                <Label htmlFor="clientName" className="block text-sm font-medium text-slate-700 mb-1">Church Name</Label>
                                <Input id="clientName" value={clientName} onChange={(e) => setClientName(e.target.value)} placeholder="e.g., Grace Community Church" />
                            </div>
                            <div>
                                <Label htmlFor="websiteUrl" className="block text-sm font-medium text-slate-700 mb-1">Church Website</Label>
                                <Input id="websiteUrl" value={websiteUrl} onChange={(e) => setWebsiteUrl(e.target.value)} placeholder="e.g., https://gracecommunity.org" />
                            </div>
                        </div>
                    </OnboardingStep>
                )}
            </div>
        </div>
    );
}
