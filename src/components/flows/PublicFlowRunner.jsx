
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
import { Loader2, CheckCircle, MessageSquare, FileText } from 'lucide-react';
import { loadStripe } from '@stripe/stripe-js';
import { Elements, CardElement, useStripe, useElements } from '@stripe/react-stripe-js';
import { getBrandingStyles } from '@/utils/brandingUtils';
import ConversationalFlowRunner from './ConversationalFlowRunner';

// FIX: Replace Deno backend code with a client-side placeholder for the Stripe public key.
// This should be replaced with your actual Stripe publishable key.
const stripePromise = loadStripe('pk_test_51P3GSy20T6hGivD6Y8qfM0gZ7i1b1Y9a8d7e6f5g4h3j2k1l0m9n8o7p6q5r4s3t2u1v');

const CheckoutForm = ({ flow, formData, client, setProcessing, setSuccess }) => {
    const stripe = useStripe();
    const elements = useElements();
    
    // Use centralized branding system instead of direct flow.branding access
    const brandingStyles = getBrandingStyles(flow.branding || {});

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

    // Enhanced button style using comprehensive branding system
    const buttonStyle = {
        backgroundColor: flow.branding?.buttonStyle?.backgroundColor || flow.branding?.accentColor || '#3B82F6',
        color: flow.branding?.buttonStyle?.textColor || '#FFFFFF',
        borderRadius: brandingStyles.buttonRadius,
        borderColor: flow.branding?.buttonStyle?.borderColor || 'transparent',
        borderWidth: flow.branding?.buttonStyle?.borderWidth || '0',
        borderStyle: 'solid',
        fontFamily: brandingStyles.fontFamily,
        ...brandingStyles.buttonSize,
        fontWeight: flow.branding?.buttonStyle?.fontWeight || '500',
        transition: 'all 0.2s ease'
    };

    // Card element container styling
    const cardContainerStyle = {
        padding: '0.75rem',
        border: `1px solid ${brandingStyles.inputStyles.borderColor}`,
        borderRadius: brandingStyles.inputStyles.borderRadius,
        backgroundColor: brandingStyles.inputStyles.backgroundColor
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div style={cardContainerStyle}>
                <CardElement 
                    options={{ 
                        style: { 
                            base: { 
                                fontSize: brandingStyles.inputStyles.fontSize,
                                color: brandingStyles.inputStyles.color,
                                fontFamily: brandingStyles.fontFamily
                            } 
                        } 
                    }} 
                />
            </div>
            <Button 
                type="submit" 
                disabled={!stripe || !client} 
                className="w-full transition-all duration-200 hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-opacity-50"
                style={{
                    ...buttonStyle,
                    focusRingColor: flow.branding?.accentColor || '#3B82F6'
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
    
    // Extract style and className from commonProps
    const { style: customStyle, className: customClassName, ...otherProps } = commonProps;
    const baseClassName = customClassName || '';
    
    switch (fieldType) {
        case 'textarea':
            return <Textarea {...otherProps} style={customStyle} className={`${baseClassName} transition-colors`} />;
            
        case 'choice':
        case 'select':
            return (
                <Select onValueChange={(val) => commonProps.onChange({ target: { value: val } })} value={fieldValue}>
                    <SelectTrigger style={customStyle} className={`${baseClassName} transition-colors`}>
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
                <div className="space-y-2" style={customStyle}>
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
                                <Label htmlFor={`${fieldId}-${idx}`} className="text-sm" style={customStyle}>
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
                    style={customStyle}
                >
                    {fieldOptions.map((opt, idx) => {
                        const optValue = typeof opt === 'string' ? opt : opt.value;
                        const optLabel = typeof opt === 'string' ? opt : opt.label;
                        
                        return (
                            <div key={idx} className="flex items-center space-x-2">
                                <RadioGroupItem value={optValue} id={`${fieldId}-${idx}`} />
                                <Label htmlFor={`${fieldId}-${idx}`} className="text-sm" style={customStyle}>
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
                    {...otherProps}
                    type="file"
                    style={customStyle}
                    className={`${baseClassName} transition-colors`}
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
            return <Input {...otherProps} type="date" style={customStyle} className={`${baseClassName} transition-colors`} />;
            
        case 'time':
            return <Input {...otherProps} type="time" style={customStyle} className={`${baseClassName} transition-colors`} />;
            
        case 'datetime':
        case 'datetime-local':
            return <Input {...otherProps} type="datetime-local" style={customStyle} className={`${baseClassName} transition-colors`} />;
            
        case 'email':
            return <Input {...otherProps} type="email" style={customStyle} className={`${baseClassName} transition-colors`} />;
            
        case 'phone':
        case 'tel':
            return <Input {...otherProps} type="tel" style={customStyle} className={`${baseClassName} transition-colors`} />;
            
        case 'number':
            return <Input {...otherProps} type="number" style={customStyle} className={`${baseClassName} transition-colors`} />;
            
        case 'url':
            return <Input {...otherProps} type="url" style={customStyle} className={`${baseClassName} transition-colors`} />;
            
        case 'password':
            return <Input {...otherProps} type="password" style={customStyle} className={`${baseClassName} transition-colors`} />;
            
        case 'text':
        default:
            return <Input {...otherProps} type="text" style={customStyle} className={`${baseClassName} transition-colors`} />;
    }
};

export default function PublicFlowRunner({ flow, client }) {
    const [formData, setFormData] = useState({});
    const [isProcessing, setIsProcessing] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);
    const [fieldErrors, setFieldErrors] = useState({});
    const [isConversationalMode, setIsConversationalMode] = useState(false);

    const isPaymentFlow = flow.steps.some(step => step.fields.some(field => field.inputType === 'payment'));
    const branding = flow.branding || {};
    const brandingStyles = getBrandingStyles(branding);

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
            <div 
                style={brandingStyles.containerStyles} 
                className={`${brandingStyles.customClasses} min-h-screen flex items-center justify-center`}
            >
                {brandingStyles.customCSS && (
                    <style dangerouslySetInnerHTML={{ __html: brandingStyles.customCSS }} />
                )}
                <div className="text-center py-10">
                    <CheckCircle 
                        className="w-16 h-16 mx-auto mb-4" 
                        style={{ color: flow.branding?.accentColor || '#10B981' }} 
                    />
                    <h3 
                        className={`${brandingStyles.headingSizeClass} font-bold`}
                        style={{ 
                            color: flow.branding?.secondaryColor || '#000000',
                            fontFamily: brandingStyles.fontFamily
                        }}
                    >
                        Thank You!
                    </h3>
                    <p 
                        className="mt-2"
                        style={{ 
                            color: flow.branding?.accentColor || '#6B7280',
                            fontFamily: brandingStyles.fontFamily
                        }}
                    >
                        Your submission has been received.
                    </p>
                </div>
            </div>
        );
    }
    
    // Enhanced button style using comprehensive branding system
    const buttonStyle = {
        backgroundColor: flow.branding?.buttonStyle?.backgroundColor || flow.branding?.accentColor || '#3B82F6',
        color: flow.branding?.buttonStyle?.textColor || '#FFFFFF',
        borderRadius: brandingStyles.buttonRadius,
        borderColor: flow.branding?.buttonStyle?.borderColor || 'transparent',
        borderWidth: flow.branding?.buttonStyle?.borderWidth || '0',
        borderStyle: 'solid',
        fontFamily: brandingStyles.fontFamily,
        ...brandingStyles.buttonSize,
        fontWeight: flow.branding?.buttonStyle?.fontWeight || '500',
        transition: 'all 0.2s ease',
        ':hover': {
            opacity: 0.9,
            transform: 'translateY(-1px)'
        }
    };
    
    return (
        <div 
            style={brandingStyles.containerStyles} 
            className={`${brandingStyles.customClasses} min-h-screen transition-all duration-300`}
            data-flow-theme={flow.branding?.theme || 'default'}
        >
            {brandingStyles.customCSS && (
                <style dangerouslySetInnerHTML={{ __html: brandingStyles.customCSS }} />
            )}
            
            {/* Enhanced Logo Section with comprehensive positioning */}
            {flow.branding?.logoUrl && (
                <div 
                    className={`mb-8`}
                    style={{
                        textAlign: brandingStyles.logoPosition,
                        marginBottom: flow.branding?.logoMarginBottom || '2rem'
                    }}
                >
                    <img 
                        src={flow.branding.logoUrl} 
                        alt={flow.branding.logoAlt || "Logo"} 
                        style={{ 
                            height: brandingStyles.logoSize,
                            width: 'auto',
                            maxWidth: '100%',
                            borderRadius: flow.branding?.logoBorderRadius || '0',
                            boxShadow: flow.branding?.logoShadow || 'none',
                            opacity: flow.branding?.logoOpacity || 1
                        }}
                        className="inline-block transition-all duration-200 hover:opacity-90"
                    />
                </div>
            )}
            
            {/* Mode Switcher */}
            <div className="mb-6 flex items-center justify-center space-x-3 p-4 bg-gray-50 rounded-lg">
                <MessageSquare className="w-5 h-5 text-gray-600" />
                <span className="text-sm font-medium text-gray-700">Experience Type:</span>
                <div className="flex items-center space-x-2">
                    <button
                        type="button"
                        onClick={() => setIsConversationalMode(false)}
                        className={`px-3 py-1.5 text-sm rounded-md transition-all duration-200 ${
                            !isConversationalMode
                                ? 'bg-blue-500 text-white shadow-sm'
                                : 'bg-gray-200 text-gray-600 hover:bg-gray-300'
                        }`}
                        style={!isConversationalMode ? {
                            backgroundColor: branding?.buttonStyle?.backgroundColor || branding?.accentColor || '#3B82F6'
                        } : {}}
                    >
                        <FileText className="w-4 h-4 inline mr-1" />
                        Form
                    </button>
                    <button
                        type="button"
                        onClick={() => setIsConversationalMode(true)}
                        className={`px-3 py-1.5 text-sm rounded-md transition-all duration-200 ${
                            isConversationalMode
                                ? 'bg-blue-500 text-white shadow-sm'
                                : 'bg-gray-200 text-gray-600 hover:bg-gray-300'
                        }`}
                        style={isConversationalMode ? {
                            backgroundColor: branding?.buttonStyle?.backgroundColor || branding?.accentColor || '#3B82F6'
                        } : {}}
                    >
                        <MessageSquare className="w-4 h-4 inline mr-1" />
                        Chat
                    </button>
                </div>
            </div>

            {/* Conditional rendering based on mode */}
            {isConversationalMode ? (
                <ConversationalFlowRunner 
                    flow={flow} 
                    client={client}
                />
            ) : (
                <form 
                onSubmit={isPaymentFlow ? (e) => e.preventDefault() : handleGenericSubmit} 
                className="space-y-6"
                style={{ gap: brandingStyles.fieldSpacing }}
            >
            {flow.steps.map(step => (
                <div key={step.id}>
                    {step.label && (
                        <h3 
                            className={`${brandingStyles.headingSizeClass} font-semibold mb-4`}
                            style={{ 
                                color: flow.branding?.accentColor || flow.branding?.secondaryColor || '#000000',
                                textAlign: brandingStyles.textAlign,
                                fontFamily: brandingStyles.fontFamily
                            }}
                        >
                            {step.label}
                        </h3>
                    )}
                    <div className="space-y-4" style={{ gap: brandingStyles.fieldSpacing }}>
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
                                <div key={field.id} className="space-y-2" style={{ marginBottom: brandingStyles.fieldSpacing }}>
                                    <Label 
                                        htmlFor={field.id}
                                        className={brandingStyles.labelStyles.fontWeight || 'font-medium'}
                                        style={{
                                            ...brandingStyles.labelStyles,
                                            display: 'block'
                                        }}
                                    >
                                        {field.label}
                                        {field.required && (
                                            <span 
                                                className="ml-1"
                                                style={{ color: flow.branding?.errorColor || '#EF4444' }}
                                            >
                                                *
                                            </span>
                                        )}
                                    </Label>
                                    {renderFieldByType(fieldType, field, {
                                        ...commonProps,
                                        style: {
                                            ...brandingStyles.inputStyles,
                                            width: '100%',
                                            focusRingColor: flow.branding?.accentColor || '#3B82F6'
                                        },
                                        className: `w-full transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-opacity-50`,
                                        'data-field-type': fieldType
                                    }, fieldOptions)}
                                    {fieldErrors[field.id] && (
                                        <Alert 
                                            className="mt-1" 
                                            style={{ 
                                                borderColor: flow.branding?.errorColor || '#EF4444',
                                                borderRadius: brandingStyles.borderRadius
                                            }}
                                        >
                                            <AlertDescription 
                                                className="text-sm"
                                                style={{ 
                                                    color: flow.branding?.errorColor || '#EF4444',
                                                    fontFamily: brandingStyles.fontFamily
                                                }}
                                            >
                                                {fieldErrors[field.id]}
                                            </AlertDescription>
                                        </Alert>
                                    )}
                                    {field.id === 'amount' && formData.coverFees === 'Yes' && (
                                        <p 
                                            className="text-sm" 
                                            style={{ 
                                                color: flow.branding?.accentColor || '#6B7280',
                                                fontFamily: brandingStyles.fontFamily
                                            }}
                                        >
                                            Total with fees: ${formData.amountWithFees}
                                        </p>
                                    )}
                                    {field.helpText && (
                                        <p 
                                            className="text-xs" 
                                            style={{ 
                                                color: flow.branding?.accentColor || '#6B7280',
                                                fontFamily: brandingStyles.fontFamily
                                            }}
                                        >
                                            {field.helpText}
                                        </p>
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
                    className="w-full transition-all duration-200 hover:opacity-90"
                    style={buttonStyle}
                >
                    {isProcessing ? <Loader2 className="animate-spin mr-2" /> : null}
                    {isProcessing ? 'Processing...' : 'Submit'}
                </Button>
            )}
            </form>
            )}
        </div>
    );
}
