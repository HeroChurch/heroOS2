import React, { useState, useEffect } from 'react';
import { Client, User, Plan, Subscription } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardContent, CardTitle, CardDescription } from '@/components/ui/card';
import { Loader2, CheckCircle, XCircle } from 'lucide-react';
import BillingHistory from '../components/billing/BillingHistory';
import UsageChart from '../components/billing/UsageChart';

export default function BillingSubscriptionPage() {
    const [client, setClient] = useState(null);
    const [subscription, setSubscription] = useState(null);
    const [plan, setPlan] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const loadData = async () => {
            setIsLoading(true);
            try {
                const user = await User.me();
                if (user.client_id) {
                    const clientData = await Client.get(user.client_id);
                    setClient(clientData);

                    if (clientData.is_beta_tester) {
                         // Beta testers don't have subscriptions in the same way
                        setSubscription(null);
                        setPlan({name: 'Beta Tester Program'});
                    } else {
                        const subs = await Subscription.filter({ client_id: user.client_id });
                        if (subs.length > 0) {
                            const currentSub = subs[0];
                            setSubscription(currentSub);
                            if (currentSub.plan_id) {
                                const planData = await Plan.get(currentSub.plan_id);
                                setPlan(planData);
                            }
                        }
                    }
                }
            } catch (error) {
                console.error("Failed to load billing data:", error);
            } finally {
                setIsLoading(false);
            }
        };
        loadData();
    }, []);

    if (isLoading) {
        return <div className="p-6 text-center"><Loader2 className="animate-spin" /></div>;
    }

    if (!client) {
        return <div className="p-6 text-center">Could not load client data.</div>;
    }

    return (
        <div className="p-6 max-w-4xl mx-auto space-y-6">
            <h1 className="text-3xl font-bold">Billing & Subscription</h1>

            <Card>
                <CardHeader>
                    <CardTitle>Current Plan</CardTitle>
                    <CardDescription>
                        {subscription ? `Your current subscription details.` : "You are currently not on a subscription plan."}
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    {plan ? (
                        <div>
                            <h3 className="text-2xl font-bold text-blue-600 mb-2">{plan.name}</h3>
                            {subscription && (
                                <p className="text-slate-600">
                                    Status: <span className="font-semibold capitalize">{subscription.status}</span>
                                </p>
                            )}
                             {client.is_beta_tester && <p className="text-slate-600">You have free access to all features as part of our Beta Program.</p>}
                        </div>
                    ) : (
                         <p className="text-slate-500">No active plan found.</p>
                    )}
                </CardContent>
            </Card>

            <UsageChart />
            <BillingHistory />

        </div>
    );
}