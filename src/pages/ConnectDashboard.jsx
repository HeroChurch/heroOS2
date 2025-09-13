import React, { useState, useEffect } from 'react';
import { Merchant } from '@/api/entities';
import { createConnectedAccount } from '@/api/functions';
import { createAccountLink } from '@/api/functions';
import { getAccountStatus } from '@/api/functions';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Loader2, ExternalLink, CheckCircle, AlertTriangle, UserPlus, Store } from 'lucide-react';
import { createPageUrl } from '@/utils';
import { Link } from 'react-router-dom';

const MerchantCard = ({ merchant }) => {
    const [status, setStatus] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchStatus = async () => {
            try {
                const { data } = await getAccountStatus({ accountId: merchant.stripe_account_id });
                setStatus(data);
            } catch (error) {
                console.error("Failed to get account status", error);
                setStatus({ error: "Could not fetch status." });
            } finally {
                setIsLoading(false);
            }
        };
        fetchStatus();
    }, [merchant.stripe_account_id]);

    const handleOnboard = async () => {
        try {
            const { data } = await createAccountLink({ accountId: merchant.stripe_account_id });
            if (data.url) {
                window.location.href = data.url;
            }
        } catch (error) {
            alert("Failed to create onboarding link.");
        }
    };

    const renderStatus = () => {
        if (isLoading) return <Loader2 className="w-4 h-4 animate-spin" />;
        if (status?.charges_enabled && status?.payouts_enabled) {
            return <span className="flex items-center text-green-600"><CheckCircle className="w-4 h-4 mr-2" /> Live</span>;
        }
        if (status?.details_submitted) {
            return <span className="flex items-center text-yellow-600"><AlertTriangle className="w-4 h-4 mr-2" /> Restricted</span>;
        }
        return <span className="flex items-center text-red-600"><AlertTriangle className="w-4 h-4 mr-2" /> Onboarding Incomplete</span>;
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle>{merchant.name}</CardTitle>
                <CardDescription>Stripe Account ID: {merchant.stripe_account_id}</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Status:</span>
                    <div className="font-semibold">{renderStatus()}</div>
                </div>
            </CardContent>
            <CardFooter className="flex justify-between">
                <div>
                     <Link to={createPageUrl(`Storefront?account_id=${merchant.stripe_account_id}`)} target="_blank">
                        <Button variant="ghost" size="sm" className="mr-2">
                            <Store className="w-4 h-4 mr-2" /> View Storefront
                        </Button>
                    </Link>
                    <Link to={createPageUrl(`ProductManager?account_id=${merchant.stripe_account_id}`)}>
                        <Button variant="ghost" size="sm">Manage Products</Button>
                    </Link>
                </div>
                {!status?.details_submitted && (
                    <Button onClick={handleOnboard}>
                        Onboard to Collect Payments <ExternalLink className="w-4 h-4 ml-2" />
                    </Button>
                )}
            </CardFooter>
        </Card>
    );
};

export default function ConnectDashboard() {
    const [merchants, setMerchants] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [newMerchantName, setNewMerchantName] = useState('');

    const loadMerchants = async () => {
        setIsLoading(true);
        const data = await Merchant.list();
        setMerchants(data);
        setIsLoading(false);
    };

    useEffect(() => {
        loadMerchants();
    }, []);

    const handleCreateAccount = async (e) => {
        e.preventDefault();
        if (!newMerchantName) {
            alert("Please enter a merchant name.");
            return;
        }
        try {
            await createConnectedAccount({ name: newMerchantName });
            setNewMerchantName('');
            loadMerchants(); // Refresh the list
        } catch (error) {
            alert("Failed to create account.");
        }
    };

    return (
        <div className="p-8 max-w-4xl mx-auto">
            <h1 className="text-3xl font-bold mb-2">Connect Dashboard</h1>
            <p className="text-gray-600 mb-8">Onboard merchants and manage their Stripe Connect accounts.</p>

            <Card className="mb-8">
                <CardHeader>
                    <CardTitle className="flex items-center">
                        <UserPlus className="w-5 h-5 mr-3 text-blue-600" />
                        Create a New Merchant
                    </CardTitle>
                </CardHeader>
                <form onSubmit={handleCreateAccount}>
                    <CardContent>
                        <Input
                            placeholder="e.g., The Cool Cafe"
                            value={newMerchantName}
                            onChange={(e) => setNewMerchantName(e.target.value)}
                        />
                    </CardContent>
                    <CardFooter>
                        <Button type="submit">Create Connected Account</Button>
                    </CardFooter>
                </form>
            </Card>

            <h2 className="text-2xl font-semibold mb-4">Your Merchants</h2>
            {isLoading ? (
                <p>Loading merchants...</p>
            ) : merchants.length > 0 ? (
                <div className="space-y-4">
                    {merchants.map(merchant => (
                        <MerchantCard key={merchant.id} merchant={merchant} />
                    ))}
                </div>
            ) : (
                <p>You haven't created any merchants yet.</p>
            )}
        </div>
    );
}