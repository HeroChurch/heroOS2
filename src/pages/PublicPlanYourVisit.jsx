import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Client, Flow } from '@/api/entities';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Loader2, Church } from 'lucide-react';
import PublicFlowRunner from '../components/flows/PublicFlowRunner';
import { toast } from 'sonner';

export default function PublicPlanYourVisit() {
    const [client, setClient] = useState(null);
    const [flow, setFlow] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);
    const location = useLocation();

    useEffect(() => {
        const params = new URLSearchParams(location.search);
        const clientId = params.get('client_id');

        if (!clientId) {
            setError("Client ID is missing. This page cannot be loaded.");
            setIsLoading(false);
            return;
        }

        const loadData = async () => {
            try {
                const clientData = await Client.get(clientId);
                setClient(clientData);
                
                const flowId = clientData.widget_config?.plan_your_visit_flow_id;

                if (flowId) {
                    const flowData = await Flow.get(flowId);
                    setFlow(flowData);
                } else {
                    setError("No 'Plan Your Visit' flow has been configured for this church.");
                }
            } catch (err) {
                console.error("Failed to load data:", err);
                setError("Could not load the necessary configuration. Please check the URL or contact support.");
                toast.error("Error loading page configuration.");
            } finally {
                setIsLoading(false);
            }
        };

        loadData();
    }, [location.search]);

    if (isLoading) {
        return (
            <div className="min-h-screen bg-slate-100 flex items-center justify-center">
                <div className="text-center">
                    <Loader2 className="w-12 h-12 animate-spin text-blue-600 mx-auto" />
                    <p className="mt-4 text-slate-600">Loading your visit form...</p>
                </div>
            </div>
        );
    }

    const pageBackgroundColor = client?.branding?.primary_color ? `${client.branding.primary_color}1A` : '#F1F5F9';

    return (
        <div className="min-h-screen p-4 sm:p-8 flex items-center justify-center" style={{ backgroundColor: pageBackgroundColor }}>
            <main className="w-full max-w-2xl mx-auto">
                 <Card className="shadow-2xl">
                    <CardHeader className="text-center border-b p-6">
                        {client?.branding?.logo_url ? (
                            <img src={client.branding.logo_url} alt={`${client.name} Logo`} className="h-16 w-auto mx-auto mb-4" />
                        ) : (
                            <Church className="w-12 h-12 mx-auto text-slate-400 mb-4" />
                        )}
                        <CardTitle className="text-2xl font-bold">{client?.name || 'Welcome'}</CardTitle>
                        <CardDescription>We're excited to have you join us!</CardDescription>
                    </CardHeader>
                    <CardContent className="p-6">
                        {error ? (
                            <div className="text-center text-red-600 bg-red-50 p-4 rounded-md">
                                <h3 className="font-bold">Configuration Error</h3>
                                <p>{error}</p>
                            </div>
                        ) : flow ? (
                            <PublicFlowRunner flow={flow} client={client} />
                        ) : (
                             <div className="text-center text-slate-500">
                                <p>Loading form...</p>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </main>
        </div>
    );
}