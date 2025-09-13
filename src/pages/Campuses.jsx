import React, { useState, useEffect, useCallback } from 'react';
import { Client, User } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { Loader2, Save } from 'lucide-react';
import CampusManager from '../components/customization/CampusManager';

export default function CampusesPage() {
    const [client, setClient] = useState(null);
    const [campuses, setCampuses] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);

    const loadClientData = useCallback(async () => {
        setIsLoading(true);
        try {
            const user = await User.me();
            if (user.client_id) {
                const loadedClient = await Client.get(user.client_id);
                setClient(loadedClient);
                setCampuses(loadedClient.campuses || []);
            }
        } catch (error) {
            toast.error("Failed to load campus data.");
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        loadClientData();
    }, [loadClientData]);

    const handleSave = async () => {
        if (!client) return;
        setIsSaving(true);
        try {
            await Client.update(client.id, { campuses: campuses });
            toast.success("Campuses saved successfully!");
            loadClientData(); // Refresh data to ensure consistency
        } catch (error) {
            console.error("Save error:", error);
            toast.error("Failed to save campuses.");
        } finally {
            setIsSaving(false);
        }
    };

    if (isLoading) {
        return <div className="flex h-full items-center justify-center"><Loader2 className="h-8 w-8 animate-spin" /></div>;
    }

    return (
        <div className="p-6 max-w-4xl mx-auto space-y-8">
            <div className="flex justify-between items-center">
                 <div>
                    <h1 className="text-3xl font-bold text-slate-900">Campus Management</h1>
                    <p className="text-slate-600 mt-1">Manage your church's physical locations and their specific details.</p>
                </div>
                 <Button onClick={handleSave} disabled={isSaving}>
                    {isSaving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />}
                    Save Changes
                </Button>
            </div>
            
            <CampusManager campuses={campuses} onUpdate={setCampuses} />
        </div>
    );
}