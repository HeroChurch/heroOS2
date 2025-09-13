import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Client, Flow } from '@/api/entities';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Loader2, Church } from 'lucide-react';
import PublicFlowRunner from '../components/flows/PublicFlowRunner';
import { getDemoFlowById, demoClient } from '@/data/demoFlows';

export default function PublicFlowPage() {
    const [client, setClient] = useState(null);
    const [flow, setFlow] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);
    const location = useLocation();

    useEffect(() => {
        const params = new URLSearchParams(location.search);
        const flowId = params.get('id');

        if (!flowId) {
            setError("Flow ID is missing. This page cannot be loaded.");
            setIsLoading(false);
            return;
        }

        const loadData = async () => {
            try {
                // First try to get demo flow
                const demoFlow = getDemoFlowById(flowId);
                if (demoFlow) {
                    setFlow(demoFlow);
                    setClient(demoClient);
                    setIsLoading(false);
                    return;
                }

                // Fallback to API for real flows
                const flowData = await Flow.get(flowId);
                if (!flowData || !flowData.client_id) {
                    throw new Error("Invalid Flow or Client configuration.");
                }
                setFlow(flowData);

                const clientData = await Client.get(flowData.client_id);
                setClient(clientData);
            } catch (err) {
                console.error("Failed to load flow/client data:", err);
                setError("Could not load the requested page. Please check the URL.");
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
                    <p className="mt-4 text-slate-600">Loading...</p>
                </div>
            </div>
        );
    }
    
    if (error) {
        return (
            <div className="min-h-screen bg-red-50 flex items-center justify-center p-4">
                <Card className="shadow-lg border-red-200">
                    <CardHeader>
                        <CardTitle>Error</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-red-700">{error}</p>
                    </CardContent>
                </Card>
            </div>
        )
    }

    const branding = flow.branding || {};
    const pageBackgroundColor = branding.primaryColor || client?.branding?.primary_color || '#F1F5F9';
    const logoUrl = branding.logoUrl || client?.branding?.logo_url;
    
    return (
        <div 
            className="min-h-screen p-4 sm:p-8 flex items-center justify-center bg-cover bg-center"
            style={{ 
                backgroundColor: pageBackgroundColor,
                backgroundImage: branding.backgroundImageUrl ? `url(${branding.backgroundImageUrl})` : undefined,
                fontFamily: branding.fontFamily || 'sans-serif',
                color: branding.secondaryColor || '#000',
            }}
        >
             {branding.backgroundVideoUrl && (
                <video autoPlay loop muted playsInline className="absolute top-0 left-0 w-full h-full object-cover -z-10">
                    <source src={branding.backgroundVideoUrl} type="video/mp4" />
                </video>
            )}
            <main className="w-full max-w-2xl mx-auto">
                 <Card className="shadow-2xl" style={{ backgroundColor: 'rgba(255,255,255,0.9)' }}>
                    <CardHeader className="text-center border-b p-6">
                        {logoUrl ? (
                            <img src={logoUrl} alt="Logo" className="h-16 w-auto mx-auto mb-4" />
                        ) : (
                            <Church className="w-12 h-12 mx-auto text-slate-400 mb-4" />
                        )}
                        <CardTitle className="text-2xl font-bold">{flow.name}</CardTitle>
                        {flow.meta?.description && <CardDescription>{flow.meta.description}</CardDescription>}
                    </CardHeader>
                    <CardContent className="p-6">
                        <PublicFlowRunner flow={flow} client={client} />
                    </CardContent>
                </Card>
            </main>
        </div>
    );
}