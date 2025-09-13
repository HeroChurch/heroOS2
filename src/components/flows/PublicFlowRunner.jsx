
import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import { Loader2, CheckCircle } from 'lucide-react';
import { loadStripe } from '@stripe/stripe-js';
import { Elements, CardElement, useStripe, useElements } from '@stripe/react-stripe-js';

// FIX: Replace Deno backend code with a client-side placeholder for the Stripe public key.
// This should be replaced with your actual Stripe publishable key.
const stripePromise = loadStripe('pk_test_51P3GSy20T6hGivD6Y8qfM0gZ7i1b1Y9a8d7e6f5g4h3j2k1l0m9n8o7p6q5r4s3t2u1v');

const CheckoutForm = ({ flow, formData, client, setProcessing, setSuccess }) => {
    const stripe = useStripe();
    const elements = useElements();

    const handleSubmit = async (event) => {
        event.preventDefault();
        if (!stripe || !elements) return;

        setProcessing(true);

        try {
            // Call your unified donation processor
            const res = await fetch('/api/processDonationUnified', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ client_id: client.id, flow_id: flow.id, data: formData }),
            });

            const { clientSecret, error: backendError } = await res.json();

            if (backendError) {
                throw new Error(backendError);
            }

            // Confirm the payment on the client
            const { error: stripeError, paymentIntent } = await stripe.confirmCardPayment(clientSecret, {
                payment_method: {
                    card: elements.getElement(CardElement),
                    billing_details: {
                        name: formData.fullName,
                        email: formData.email,
                    },
                },
            });

            if (stripeError) {
                throw new Error(stripeError.message);
            }

            if (paymentIntent.status === 'succeeded') {
                setSuccess(true);
            } else {
                toast.error("Payment not successful. Status: " + paymentIntent.status);
            }

        } catch (error) {
            console.error(error);
            toast.error(error.message || 'An error occurred during payment.');
        } finally {
            setProcessing(false);
        }
    };

    const buttonStyle = flow.branding?.buttonStyle || {};

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div className="p-3 border rounded-md">
                <CardElement options={{ style: { base: { fontSize: '16px' } } }} />
            </div>
            <Button 
                type="submit" 
                disabled={!stripe || !client} 
                className="w-full"
                style={{
                    backgroundColor: buttonStyle.backgroundColor || '#3B82F6',
                    color: buttonStyle.textColor || '#FFFFFF',
                    borderRadius: buttonStyle.borderRadius || '0.375rem',
                    fontSize: buttonStyle.fontSize || '1rem',
                }}
            >
                Submit Donation
            </Button>
        </form>
    );
};

// Enhanced field type renderer with support for all demo flow field types
const renderFieldByType = (fieldType, field, commonProps, fieldOptions) => {
    const fieldId = field.id;
    const fieldValue = commonProps.value;
    
    switch (fieldType) {
        case 'textarea':
            return <Textarea {...commonProps} />;
            
        case 'choice':
        case 'select':
            return (
                <Select onValueChange={(val) => commonProps.onChange({ target: { value: val } })} value={fieldValue}>
                    <SelectTrigger>
                        <SelectValue placeholder={field.placeholder || "Select an option"} />
                    </SelectTrigger>
                    <SelectContent>
                        {fieldOptions.map((opt, idx) => {
                            const optValue = typeof opt === 'string' ? opt : opt.value;
                            const optLabel = typeof opt === 'string' ? opt : opt.label;
                            return (
                                <SelectItem key={idx} value={optValue}>
                                    {optLabel}
                                </SelectItem>
                            );
                        })}
                    </SelectContent>
                </Select>
            );
            
        case 'multi-choice':
        case 'checkbox':
            const selectedValues = Array.isArray(fieldValue) ? fieldValue : (fieldValue ? fieldValue.split(',') : []);
            return (
                <div className="space-y-2">
                    {fieldOptions.map((opt, idx) => {
                        const optValue = typeof opt === 'string' ? opt : opt.value;
                        const optLabel = typeof opt === 'string' ? opt : opt.label;
                        const isChecked = selectedValues.includes(optValue);
                        
                        return (
                            <div key={idx} className="flex items-center space-x-2">
                                <Checkbox
                                    id={`${fieldId}-${idx}`}
                                    checked={isChecked}
                                    onCheckedChange={(checked) => {
                                        let newValues;
                                        if (checked) {
                                            newValues = [...selectedValues, optValue];
                                        } else {
                                            newValues = selectedValues.filter(v => v !== optValue);
                                        }
                                        commonProps.onChange({ target: { value: newValues.join(',') } });
                                    }}
                                />
                                <Label htmlFor={`${fieldId}-${idx}`} className="text-sm">
                                    {optLabel}
                                </Label>
                            </div>
                        );
                    })}
                </div>
            );
            
        case 'radio':
            return (
                <RadioGroup
                    value={fieldValue}
                    onValueChange={(val) => commonProps.onChange({ target: { value: val } })}
                >
                    {fieldOptions.map((opt, idx) => {
                        const optValue = typeof opt === 'string' ? opt : opt.value;
                        const optLabel = typeof opt === 'string' ? opt : opt.label;
                        
                        return (
                            <div key={idx} className="flex items-center space-x-2">
                                <RadioGroupItem value={optValue} id={`${fieldId}-${idx}`} />
                                <Label htmlFor={`${fieldId}-${idx}`} className="text-sm">
                                    {optLabel}
                                </Label>
                            </div>
                        );
                    })}
                </RadioGroup>
            );
            
        case 'rating':
            const rating = parseInt(fieldValue) || 0;
            return (
                <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                        <button
                            key={star}
                            type="button"
                            onClick={() => commonProps.onChange({ target: { value: star.toString() } })}
                            className={`text-2xl ${star <= rating ? 'text-yellow-500' : 'text-gray-300'} hover:text-yellow-400 transition-colors`}
                        >
                            ★
                        </button>
                    ))}
                    <Badge variant="outline" className="ml-2">
                        {rating > 0 ? `${rating}/5` : 'Not rated'}
                    </Badge>
                </div>
            );
            
        case 'file':
        case 'file_upload':
            return (
                <Input
                    {...commonProps}
                    type="file"
                    onChange={(e) => {
                        const file = e.target.files[0];
                        commonProps.onChange({ target: { value: file ? file.name : '' } });
                    }}
                />
            );
            
        case 'signature':
            return (
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center">
                    <p className="text-sm text-gray-500 mb-2">Digital signature will be captured here</p>
                    <Button type="button" variant="outline" size="sm">
                        Click to Sign
                    </Button>
                </div>
            );
            
        case 'date':
            return <Input {...commonProps} type="date" />;
            
        case 'time':
            return <Input {...commonProps} type="time" />;
            
        case 'datetime':
        case 'datetime-local':
            return <Input {...commonProps} type="datetime-local" />;
            
        case 'email':
            return <Input {...commonProps} type="email" />;
            
        case 'phone':
        case 'tel':
            return <Input {...commonProps} type="tel" />;
            
        case 'number':
            return <Input {...commonProps} type="number" />;
            
        case 'url':
            return <Input {...commonProps} type="url" />;
            
        case 'password':
            return <Input {...commonProps} type="password" />;
            
        case 'text':
        default:
            return <Input {...commonProps} type="text" />;
    }
};

export default function PublicFlowRunner({ flow, client }) {
    const [formData, setFormData] = useState({});
    const [isProcessing, setIsProcessing] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);
    const [fieldErrors, setFieldErrors] = useState({});

    const isPaymentFlow = flow.steps.some(step => step.fields.some(field => field.inputType === 'payment'));

    const handleChange = (fieldId, value) => {
        let updated = { ...formData, [fieldId]: value };
        
        // Clear field errors when user updates the field
        setFieldErrors(prev => ({ ...prev, [fieldId]: null }));

        // Handle cover fees auto-calculation
        if (fieldId === 'coverFees' && updated.amount) {
            const amountNum = parseFloat(updated.amount);
            if (value === 'Yes') {
                updated.amountWithFees = ((amountNum + 0.30) / (1 - 0.029)).toFixed(2);
            } else {
                delete updated.amountWithFees;
            }
        }
        if (fieldId === 'amount' && updated.coverFees === 'Yes') {
             const amountNum = parseFloat(value);
             if(!isNaN(amountNum)){
                updated.amountWithFees = ((amountNum + 0.30) / (1 - 0.029)).toFixed(2);
             }
        }

        setFormData(updated);
    };
    
    const validateForm = () => {
        const errors = {};
        
        flow.steps.forEach(step => {
            step.fields?.forEach(field => {
                if (field.required) {
                    const value = formData[field.id];
                    if (!value || (typeof value === 'string' && value.trim() === '')) {
                        errors[field.id] = `${field.label} is required`;
                    }
                }
                
                // Type-specific validation
                const fieldType = field.inputType || field.type || 'text';
                const value = formData[field.id];
                
                if (value && fieldType === 'email') {
                    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                    if (!emailRegex.test(value)) {
                        errors[field.id] = 'Please enter a valid email address';
                    }
                }
                
                if (value && fieldType === 'phone') {
                    const phoneRegex = /^[\d\s\-\(\)\+]+$/;
                    if (!phoneRegex.test(value)) {
                        errors[field.id] = 'Please enter a valid phone number';
                    }
                }
                
                if (value && fieldType === 'number') {
                    if (isNaN(value)) {
                        errors[field.id] = 'Please enter a valid number';
                    }
                }
            });
        });
        
        setFieldErrors(errors);
        return Object.keys(errors).length === 0;
    };

    const handleGenericSubmit = async (e) => {
        e.preventDefault();
        
        if (!validateForm()) {
            toast.error('Please fix the errors below and try again.');
            return;
        }
        
        setIsProcessing(true);
        try {
            // For demo purposes, simulate API call
            await new Promise(resolve => setTimeout(resolve, 1500));
            
            console.log('Form submitted:', { client_id: client.id, flow_id: flow.id, data: formData });
            toast.success('Your information has been submitted successfully!');
            setIsSuccess(true);
        } catch (err) {
            console.error('Submission error:', err);
            toast.error('There was an error submitting your information. Please try again.');
        } finally {
            setIsProcessing(false);
        }
    };

    if (isSuccess) {
        return (
            <div className="text-center py-10">
                <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
                <h3 className="text-2xl font-bold">Thank You!</h3>
                <p className="text-slate-600 mt-2">Your submission has been received.</p>
            </div>
        );
    }
    
    const buttonStyle = flow.branding?.buttonStyle || {};

    return (
        <form onSubmit={isPaymentFlow ? (e) => e.preventDefault() : handleGenericSubmit} className="space-y-6">
            {flow.steps.map(step => (
                <div key={step.id}>
                    {step.label && <h3 className="text-xl font-semibold mb-4">{step.label}</h3>}
                    <div className="space-y-4">
                        {step.fields.map(field => {
                            if (field.inputType === 'payment') return null; // Handled separately
                            
                            // Normalize field type for compatibility
                            const fieldType = field.inputType || field.type || 'text';
                            const fieldOptions = field.options || [];
                            
                            const commonProps = {
                                id: field.id,
                                required: field.required,
                                placeholder: field.placeholder,
                                value: formData[field.id] || '',
                                onChange: (e) => handleChange(field.id, e.target.value)
                            };

                            return (
                                <div key={field.id} className="space-y-2">
                                    <Label htmlFor={field.id}>
                                        {field.label}
                                        {field.required && <span className="text-red-500 ml-1">*</span>}
                                    </Label>
                                    {renderFieldByType(fieldType, field, commonProps, fieldOptions)}
                                    {fieldErrors[field.id] && (
                                        <Alert className="mt-1">
                                            <AlertDescription className="text-sm text-red-600">
                                                {fieldErrors[field.id]}
                                            </AlertDescription>
                                        </Alert>
                                    )}
                                    {field.id === 'amount' && formData.coverFees === 'Yes' && (
                                        <p className="text-sm text-slate-500">Total with fees: ${formData.amountWithFees}</p>
                                    )}
                                    {field.description && (
                                        <p className="text-xs text-slate-500">{field.description}</p>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>
            ))}
            
            {isPaymentFlow && (
                 <Elements stripe={stripePromise}>
                    <CheckoutForm flow={flow} formData={formData} client={client} setProcessing={setIsProcessing} setSuccess={setIsSuccess} />
                </Elements>
            )}

            {!isPaymentFlow && (
                <Button 
                    type="submit" 
                    disabled={isProcessing} 
                    className="w-full"
                    style={{
                        backgroundColor: buttonStyle.backgroundColor || '#3B82F6',
                        color: buttonStyle.textColor || '#FFFFFF',
                        borderRadius: buttonStyle.borderRadius || '0.375rem',
                        fontSize: buttonStyle.fontSize || '1rem',
                    }}
                >
                    {isProcessing ? <Loader2 className="animate-spin" /> : 'Submit'}
                </Button>
            )}
        </form>
    );
}
