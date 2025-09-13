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
                // Use demo client data without authentication requirements
                const demoClient = {
                    id: clientId || 'demo-client',
                    name: 'Demo Church Community',
                    church_name: 'Demo Church Community',
                    branding: {
                        primary_color: '#2563eb',
                        logo_url: null
                    },
                    widget_config: {
                        plan_your_visit_flow_id: 'demo-flow'
                    }
                };
                setClient(demoClient);
                
                // Create demo flow data for Plan Your Visit
                const demoFlow = {
                    id: 'demo-flow',
                    name: 'Plan Your Visit',
                    type: 'form',
                    steps: [{
                        id: 'step_1',
                        label: 'Plan Your Visit',
                        fields: [
                            {
                                id: 'full_name',
                                label: 'Full Name',
                                inputType: 'text',
                                required: true,
                                placeholder: 'Enter your full name'
                            },
                            {
                                id: 'email',
                                label: 'Email Address',
                                inputType: 'email',
                                required: true,
                                placeholder: 'Enter your email'
                            },
                            {
                                id: 'phone',
                                label: 'Phone Number',
                                inputType: 'tel',
                                required: false,
                                placeholder: 'Enter your phone number'
                            },
                            {
                                id: 'visit_date',
                                label: 'When would you like to visit?',
                                inputType: 'select',
                                required: true,
                                options: [
                                    { value: 'this_sunday', label: 'This Sunday' },
                                    { value: 'next_sunday', label: 'Next Sunday' },
                                    { value: 'other', label: 'Other Date' }
                                ]
                            },
                            {
                                id: 'service_time',
                                label: 'Preferred Service Time',
                                inputType: 'select',
                                required: true,
                                options: [
                                    { value: '9am', label: '9:00 AM Service' },
                                    { value: '11am', label: '11:00 AM Service' }
                                ]
                            },
                            {
                                id: 'family_size',
                                label: 'How many people will be attending?',
                                inputType: 'number',
                                required: false,
                                placeholder: 'Number of attendees'
                            },
                            {
                                id: 'special_needs',
                                label: 'Any special needs or questions?',
                                inputType: 'textarea',
                                required: false,
                                placeholder: 'Let us know how we can better serve you'
                            }
                        ]
                    }],
                    branding: {
                        primaryColor: '#2563eb',
                        secondaryColor: '#64748b',
                        buttonStyle: {
                            backgroundColor: '#2563eb',
                            textColor: '#ffffff',
                            borderRadius: '6px'
                        }
                    }
                };
                setFlow(demoFlow);

            } catch (err) {
                console.error("Error setting up demo data:", err);
                setError("Could not load the page configuration.");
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