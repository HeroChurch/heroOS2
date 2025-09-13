import React, { useState, useEffect, useCallback } from 'react';
import { Client, User } from '@/api/entities';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';
import DomainManager from '../components/customization/DomainManager';

export default function EmailSettingsPage() {
    const [client, setClient] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    const loadClientData = useCallback(async () => {
        setIsLoading(true);
        try {
            const user = await User.me();
            if (user && user.client_id) {
                const clientData = await Client.get(user.client_id);
                setClient(clientData);
            } else {
                toast.error("Could not find an associated client account.");
            }
        } catch (error) {
            toast.error("Failed to load client settings.");
            console.error(error);
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        loadClientData();
    }, [loadClientData]);

    const handleBrandingUpdate = async (newBranding) => {
        if (!client) return;

        try {
            const updatedClient = await Client.update(client.id, { branding: newBranding });
            setClient(updatedClient); // Update local state to reflect changes
            toast.success("Sending domain settings updated!");
        } catch (error) {
            toast.error("Failed to save settings.");
            console.error(error);
        }
    };

    if (isLoading) {
        return (
            <div className="flex h-full items-center justify-center p-6">
                <Loader2 className="h-8 w-8 animate-spin" />
            </div>
        );
    }

    if (!client) {
        return <div className="p-6">No client data found.</div>;
    }

    return (
        <div className="p-6 max-w-4xl mx-auto space-y-8">
            <div>
                <h1 className="text-3xl font-bold">Email Settings</h1>
                <p className="text-slate-500 mt-1">Manage your sending domain to improve email deliverability and remove 'via heroos.com' from your emails.</p>
            </div>
            <DomainManager
                branding={client.branding || {}}
                onUpdate={handleBrandingUpdate}
            />
        </div>
    );
}