
import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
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

export default function PublicFlowRunner({ flow, client }) {
    const [formData, setFormData] = useState({});
    const [isProcessing, setIsProcessing] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);

    const isPaymentFlow = flow.steps.some(step => step.fields.some(field => field.inputType === 'payment'));

    const handleChange = (fieldId, value) => {
        let updated = { ...formData, [fieldId]: value };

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

    const handleGenericSubmit = async (e) => {
        e.preventDefault();
        setIsProcessing(true);
        try {
            await fetch('/api/submitFlow', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ client_id: client.id, flow_id: flow.id, data: formData }),
            });
            setIsSuccess(true);
        } catch (err) {
            console.error(err);
            toast.error('There was an error submitting your information.');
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
                            
                            const commonProps = {
                                id: field.id,
                                required: field.required,
                                placeholder: field.placeholder,
                                value: formData[field.id] || '',
                                onChange: (e) => handleChange(field.id, e.target.value)
                            };

                            return (
                                <div key={field.id} className="space-y-2">
                                    <Label htmlFor={field.id}>{field.label}</Label>
                                    {field.inputType === 'textarea' ? (
                                        <Textarea {...commonProps} />
                                    ) : field.inputType === 'choice' ? (
                                        <Select onValueChange={(val) => handleChange(field.id, val)} value={formData[field.id]}>
                                            <SelectTrigger><SelectValue placeholder={field.placeholder || "Select an option"} /></SelectTrigger>
                                            <SelectContent>
                                                {field.options.map(opt => <SelectItem key={opt} value={opt}>{opt}</SelectItem>)}
                                            </SelectContent>
                                        </Select>
                                    ) : (
                                        <Input {...commonProps} type={field.inputType} />
                                    )}
                                    {field.id === 'amount' && formData.coverFees === 'Yes' && (
                                        <p className="text-sm text-slate-500">Total with fees: ${formData.amountWithFees}</p>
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
