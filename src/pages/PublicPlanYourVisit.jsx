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
        const clientId = params.get('client_id') || 'demo_client_123';

        const loadData = async () => {
            try {
                // Use demo client data without authentication requirements
                const demoClient = {
                    id: clientId,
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
                
                // Enhanced demo flow with comprehensive field types for testing
                const demoFlow = {
                    id: 'enhanced-demo-flow',
                    name: 'Plan Your Visit - Field Type Test',
                    type: 'form',
                    steps: [
                        {
                            id: 'step_1',
                            label: 'Personal Information',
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
                                    inputType: 'phone',
                                    required: false,
                                    placeholder: 'Enter your phone number'
                                },
                                {
                                    id: 'birthdate',
                                    label: 'Birth Date (optional)',
                                    inputType: 'date',
                                    required: false
                                }
                            ]
                        },
                        {
                            id: 'step_2',
                            label: 'Visit Preferences',
                            fields: [
                                {
                                    id: 'visit_date',
                                    label: 'When would you like to visit?',
                                    inputType: 'choice',
                                    required: true,
                                    options: [
                                        'This Sunday',
                                        'Next Sunday',
                                        'Other Date'
                                    ]
                                },
                                {
                                    id: 'service_time',
                                    label: 'Preferred Service Time',
                                    inputType: 'choice',
                                    required: true,
                                    options: [
                                        '9:00 AM Service',
                                        '11:00 AM Service',
                                        '6:00 PM Service'
                                    ]
                                },
                                {
                                    id: 'interests',
                                    label: 'What are you interested in? (Select all that apply)',
                                    inputType: 'multi-choice',
                                    required: false,
                                    options: [
                                        'Worship Service',
                                        'Kids Ministry',
                                        'Youth Programs',
                                        'Small Groups',
                                        'Community Service',
                                        'Bible Study'
                                    ]
                                },
                                {
                                    id: 'family_size',
                                    label: 'How many people will be attending?',
                                    inputType: 'number',
                                    required: false,
                                    placeholder: 'Number of attendees'
                                }
                            ]
                        },
                        {
                            id: 'step_3',
                            label: 'Experience & Feedback',
                            fields: [
                                {
                                    id: 'church_experience',
                                    label: 'How familiar are you with our church?',
                                    inputType: 'radio',
                                    required: false,
                                    options: [
                                        'First time visitor',
                                        'Been a few times',
                                        'Regular attender',
                                        'Member'
                                    ]
                                },
                                {
                                    id: 'expectation_rating',
                                    label: 'How excited are you about your visit?',
                                    inputType: 'rating',
                                    required: false,
                                    description: 'Rate your excitement level from 1 to 5 stars'
                                },
                                {
                                    id: 'special_needs',
                                    label: 'Any special needs or questions?',
                                    inputType: 'textarea',
                                    required: false,
                                    placeholder: 'Let us know how we can better serve you',
                                    description: 'Please share any accessibility needs, questions about our services, or other ways we can help make your visit comfortable'
                                },
                                {
                                    id: 'contact_preference',
                                    label: 'How would you prefer to be contacted?',
                                    inputType: 'choice',
                                    required: false,
                                    options: [
                                        'Email',
                                        'Phone call',
                                        'Text message',
                                        'No contact needed'
                                    ]
                                }
                            ]
                        }
                    ],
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
                        <CardDescription>Enhanced Field Type Test - Testing all supported field types</CardDescription>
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