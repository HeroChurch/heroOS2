import React, { useState, useEffect, useCallback } from 'react';
import { Client, User } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardContent, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { toast } from 'sonner';
import { Loader2, Link as LinkIcon, CheckCircle } from 'lucide-react';
import { createStripeConnectOnboardingLink } from '@/api/functions';

const StripeConnectCard = ({ client }) => {
    const [isConnecting, setIsConnecting] = useState(false);

    const handleConnect = async () => {
        setIsConnecting(true);
        try {
            const { data, error } = await createStripeConnectOnboardingLink();
            if (error || !data.url) {
                throw new Error(error?.message || "Failed to create Stripe Connect link.");
            }
            // Redirect the user to Stripe to complete onboarding
            window.location.href = data.url;
        } catch (error) {
            toast.error(error.message);
        } finally {
            setIsConnecting(false);
        }
    };
    
    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <img src="https://stripe.com/img/v3/home/social.png" alt="Stripe Logo" className="w-6 h-6" />
                    HeroGive (Powered by Stripe)
                </CardTitle>
                <CardDescription>
                    The primary and recommended payment solution. Use Stripe Connect to securely process donations directly through your own account.
                </CardDescription>
            </CardHeader>
            <CardContent>
                {client?.stripe_connect_status === 'connected' ? (
                     <div className="p-4 bg-green-50 text-green-800 rounded-lg flex items-center gap-3">
                        <CheckCircle className="w-5 h-5"/>
                        <div>
                            <p className="font-semibold">Your Stripe account is connected!</p>
                            <p className="text-sm">You can now accept donations through HeroGive.</p>
                        </div>
                    </div>
                ) : client?.stripe_connect_status === 'pending' ? (
                    <div className="p-4 bg-yellow-50 text-yellow-800 rounded-lg flex items-center gap-3">
                        <Loader2 className="w-5 h-5 animate-spin"/>
                        <div>
                            <p className="font-semibold">Connection Pending</p>
                            <p className="text-sm">Finish your Stripe onboarding to activate giving.</p>
                        </div>
                    </div>
                ) : (
                    <div className="p-4 bg-slate-50 rounded-lg">
                        <p className="text-sm text-slate-600">
                           Click the button below to set up your Stripe account. You'll be able to manage all payments and view reports directly in your own Stripe dashboard.
                        </p>
                    </div>
                )}
            </CardContent>
            <CardFooter>
                 <Button onClick={handleConnect} disabled={isConnecting || client?.stripe_connect_status === 'connected'}>
                    {isConnecting ? <Loader2 className="animate-spin mr-2" /> : <LinkIcon className="w-4 h-4 mr-2" />}
                    {client?.stripe_connect_status === 'connected' ? 'Account Connected' : client?.stripe_connect_status === 'pending' ? 'Continue Onboarding' : 'Connect with Stripe'}
                </Button>
            </CardFooter>
        </Card>
    )
};


export default function PaymentSettingsPage() {
    const [client, setClient] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    const loadData = useCallback(async () => {
        setIsLoading(true);
        try {
            const user = await User.me();
            if (user.client_id) {
                const clientData = await Client.get(user.client_id);
                setClient(clientData);
            }
        } catch (error) {
            toast.error("Failed to load settings.");
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        const query = new URLSearchParams(window.location.search);
        if (query.get("stripe_connect_success")) {
          toast.success("Stripe account connected successfully!");
          window.history.replaceState({}, document.title, window.location.pathname);
        }
        if (query.get("stripe_connect_refresh")) {
          toast.info("Your Stripe connection needs to be refreshed. Please reconnect.");
           window.history.replaceState({}, document.title, window.location.pathname);
        }

        loadData();
    }, [loadData]);
    
    if (isLoading) {
        return <div className="p-6 text-center"><Loader2 className="animate-spin mx-auto" /></div>;
    }

    return (
        <div className="p-6 max-w-4xl mx-auto space-y-8">
            <div>
                 <h1 className="text-3xl font-bold">Payment Gateway</h1>
                <p className="text-slate-500 mt-1">
                    Connect your payment provider to accept donations through HeroGive.
                </p>
            </div>
            
            <StripeConnectCard client={client} />
            
             <div>
                 <h2 className="text-2xl font-semibold border-b pb-2 mb-4">Legacy Integrations</h2>
                 <p className="text-slate-500 mb-6">
                    Settings for legacy integrations like Tithe.ly and Pushpay/CCB can now be managed directly from the <a href="/Giving" className="text-blue-600 underline">Giving Hub</a>.
                </p>
            </div>
        </div>
    );
}