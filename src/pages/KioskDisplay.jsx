import React, { useState, useEffect } from 'react';
import { Client, Ministry, Visit, Form, FormSubmission } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Loader2, CheckCircle, AlertTriangle } from 'lucide-react';
import { toast, Toaster } from 'sonner';

export default function KioskDisplayPage() {
    const [config, setConfig] = useState(null);
    const [form, setForm] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);
    const [error, setError] = useState(null);
    const [formData, setFormData] = useState({});

    const urlParams = new URLSearchParams(window.location.search);
    const clientId = urlParams.get('client_id');
    const ministryId = urlParams.get('ministry_id');

    useEffect(() => {
        const loadConfig = async () => {
            setIsLoading(true);
            try {
                let loadedConfig;
                let loadedForm;

                if (ministryId) {
                    const ministry = await Ministry.get(ministryId);
                    loadedConfig = ministry.connection_card_config || {};
                    if(loadedConfig.form_id) loadedForm = await Form.get(loadedConfig.form_id);
                } else if (clientId) {
                    const client = await Client.get(clientId);
                    loadedConfig = client.connection_card_config || {};
                    if(loadedConfig.form_id) loadedForm = await Form.get(loadedConfig.form_id);
                } else {
                    throw new Error("Client or Ministry ID is required.");
                }
                
                setConfig(loadedConfig);
                setForm(loadedForm);
                
                if (loadedForm) {
                    const initialData = loadedForm.fields.reduce((acc, field) => {
                        acc[field.id] = '';
                        return acc;
                    }, {});
                    setFormData(initialData);
                }

            } catch (err) {
                setError(err.message);
                console.error("Failed to load kiosk configuration:", err);
            } finally {
                setIsLoading(false);
            }
        };

        loadConfig();
    }, [clientId, ministryId]);

    const handleInputChange = (fieldId, value) => {
        setFormData(prev => ({ ...prev, [fieldId]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            // First, submit the form data
            await FormSubmission.create({
                form_id: form.id,
                data: formData
            });

            // Second, create a Visit record from the form data
            // This assumes certain field labels correspond to visit properties
            const nameField = form.fields.find(f => f.label.toLowerCase().includes('name'))?.id;
            const emailField = form.fields.find(f => f.label.toLowerCase().includes('email'))?.id;
            const phoneField = form.fields.find(f => f.label.toLowerCase().includes('phone'))?.id;

            const visitData = {
                client_id: clientId || form.client_id, // fallback to form's client_id
                visitor_name: nameField ? formData[nameField] : 'Kiosk Visitor',
                visitor_email: emailField ? formData[emailField] : 'kiosk@visitor.com',
                visitor_phone: phoneField ? formData[phoneField] : '',
                visit_date: new Date().toISOString().split('T')[0],
                service_time: 'Kiosk Check-in',
                campus: 'Main Campus', // This could be enhanced later
                notes: `Kiosk submission. Raw data: ${JSON.stringify(formData)}`,
                source: 'connection_card'
            };
            
            await Visit.create(visitData);

            setIsSuccess(true);
            setTimeout(() => {
                 setIsSuccess(false);
                 const initialData = form.fields.reduce((acc, field) => {
                    acc[field.id] = '';
                    return acc;
                }, {});
                setFormData(initialData);
            }, 5000); // Reset form after 5 seconds

        } catch (err) {
            toast.error("Submission failed. Please try again.");
            console.error("Submission failed:", err);
        } finally {
            setIsSubmitting(false);
        }
    };

    const renderField = (field) => {
        const value = formData[field.id] || '';
        switch (field.type) {
            case 'text':
            case 'email':
            case 'phone':
            case 'date':
                return <Input id={field.id} type={field.type} value={value} onChange={(e) => handleInputChange(field.id, e.target.value)} required={field.required} className="bg-white" />;
            case 'textarea':
                return <Textarea id={field.id} value={value} onChange={(e) => handleInputChange(field.id, e.target.value)} required={field.required} className="bg-white" />;
            case 'select':
                return (
                    <Select onValueChange={(val) => handleInputChange(field.id, val)} value={value} required={field.required}>
                        <SelectTrigger className="bg-white"><SelectValue placeholder={`Select ${field.label}...`} /></SelectTrigger>
                        <SelectContent>
                            {field.options.map(opt => <SelectItem key={opt} value={opt}>{opt}</SelectItem>)}
                        </SelectContent>
                    </Select>
                );
            case 'checkbox':
                return (
                    <div className="flex items-center space-x-2">
                        <Checkbox id={field.id} checked={!!value} onCheckedChange={(checked) => handleInputChange(field.id, checked)} />
                        <label htmlFor={field.id} className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                            {field.label}
                        </label>
                    </div>
                );
            default:
                return null;
        }
    };


    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-100">
                <Loader2 className="w-12 h-12 animate-spin text-blue-600" />
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-red-50 p-4">
                <div className="text-center bg-white p-8 rounded-lg shadow-lg">
                    <AlertTriangle className="w-12 h-12 text-red-500 mx-auto mb-4" />
                    <h2 className="text-xl font-bold text-red-800">Configuration Error</h2>
                    <p className="text-red-600 mt-2">{error}</p>
                </div>
            </div>
        );
    }
    
    if (!form) {
         return (
            <div className="min-h-screen flex items-center justify-center bg-yellow-50 p-4">
                <div className="text-center bg-white p-8 rounded-lg shadow-lg">
                    <AlertTriangle className="w-12 h-12 text-yellow-500 mx-auto mb-4" />
                    <h2 className="text-xl font-bold text-yellow-800">Form Not Found</h2>
                    <p className="text-yellow-600 mt-2">No form is linked to this connection card. Please configure one in the admin dashboard.</p>
                </div>
            </div>
        );
    }

    const primaryColor = config.primary_color || '#3B82F6';

    if (isSuccess) {
        return (
            <div className="min-h-screen flex items-center justify-center p-4" style={{ backgroundColor: primaryColor }}>
                <div className="text-center bg-white p-12 rounded-lg shadow-2xl transform transition-all scale-105">
                    <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
                    <h2 className="text-3xl font-bold text-slate-800">{config.success_message || 'Thank you for connecting!'}</h2>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen w-full p-4 md:p-8 flex items-center justify-center" style={{ backgroundColor: primaryColor }}>
            <Toaster />
            <div className="w-full max-w-lg bg-white/90 backdrop-blur-sm rounded-2xl shadow-2xl p-8">
                <div className="text-center mb-8">
                    {config.logo_url && <img src={config.logo_url} alt="Logo" className="h-20 mx-auto mb-4 object-contain" />}
                    <h1 className="text-4xl font-bold text-slate-900">{config.title || 'Connect With Us'}</h1>
                    <p className="text-slate-600 mt-2">{config.description || 'We\'re so glad you\'re here!'}</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                    {form.fields.sort((a, b) => a.order - b.order).map(field => (
                         <div key={field.id} className="space-y-2">
                           {field.type !== 'checkbox' && <Label htmlFor={field.id} className="text-slate-700">{field.label}{field.required && ' *'}</Label>}
                           {renderField(field)}
                         </div>
                    ))}

                    <Button type="submit" className="w-full h-14 text-lg font-bold" style={{ backgroundColor: config.button_color || primaryColor }} disabled={isSubmitting}>
                        {isSubmitting ? <Loader2 className="w-6 h-6 animate-spin" /> : (config.button_text || 'Submit')}
                    </Button>
                </form>
            </div>
        </div>
    );
}