
import React, { useState } from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { getBrandingStyles } from '@/utils/brandingUtils';

const FlowPreview = ({ flow }) => {
    const [currentStepIndex, setCurrentStepIndex] = useState(0);
    const [previewData, setPreviewData] = useState({});
    
    // Get comprehensive branding styles for consistency with PublicFlowRunner
    const branding = flow.branding || {};
    const brandingStyles = getBrandingStyles(branding);
    
    const currentStep = flow.steps[currentStepIndex];
    const progressPercentage = flow.steps.length > 0 ? ((currentStepIndex + 1) / flow.steps.length) * 100 : 0;
    
    const handlePreviewDataChange = (fieldId, value) => {
        setPreviewData(prev => ({ ...prev, [fieldId]: value }));
    };
    
    const goToNextStep = () => {
        if (currentStepIndex < flow.steps.length - 1) {
            setCurrentStepIndex(prev => prev + 1);
        }
    };
    
    const goToPrevStep = () => {
        if (currentStepIndex > 0) {
            setCurrentStepIndex(prev => prev - 1);
        }
    };

    // Enhanced field renderer that matches PublicFlowRunner functionality
    const renderField = (field) => {
        const fieldType = field.inputType || field.type || 'text';
        const fieldOptions = field.options || [];
        const fieldValue = previewData[field.id] || '';
        
        switch (fieldType) {
            case 'textarea':
                return (
                    <Textarea 
                        placeholder={field.placeholder || 'Enter your answer...'}
                        value={fieldValue}
                        onChange={(e) => handlePreviewDataChange(field.id, e.target.value)}
                        className="min-h-[80px]"
                    />
                );
                
            case 'choice':
            case 'select':
                return (
                    <Select value={fieldValue} onValueChange={(val) => handlePreviewDataChange(field.id, val)}>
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
                                        id={`${field.id}-${idx}-preview`}
                                        checked={isChecked}
                                        onCheckedChange={(checked) => {
                                            let newValues;
                                            if (checked) {
                                                newValues = [...selectedValues, optValue];
                                            } else {
                                                newValues = selectedValues.filter(v => v !== optValue);
                                            }
                                            handlePreviewDataChange(field.id, newValues.join(','));
                                        }}
                                    />
                                    <Label htmlFor={`${field.id}-${idx}-preview`} className="text-sm">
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
                        onValueChange={(val) => handlePreviewDataChange(field.id, val)}
                    >
                        {fieldOptions.map((opt, idx) => {
                            const optValue = typeof opt === 'string' ? opt : opt.value;
                            const optLabel = typeof opt === 'string' ? opt : opt.label;
                            
                            return (
                                <div key={idx} className="flex items-center space-x-2">
                                    <RadioGroupItem value={optValue} id={`${field.id}-${idx}-preview`} />
                                    <Label htmlFor={`${field.id}-${idx}-preview`} className="text-sm">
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
                                onClick={() => handlePreviewDataChange(field.id, star.toString())}
                                className={`text-2xl ${star <= rating ? 'text-yellow-500' : 'text-gray-300'} hover:text-yellow-400 transition-colors`}
                            >
                                ⭐
                            </button>
                        ))}
                        <Badge variant="outline" className="ml-2">
                            {rating > 0 ? `${rating}/5` : 'Not rated'}
                        </Badge>
                    </div>
                );
                
            case 'date':
                return (
                    <Input 
                        type="date" 
                        value={fieldValue}
                        onChange={(e) => handlePreviewDataChange(field.id, e.target.value)}
                        placeholder={field.placeholder}
                    />
                );
                
            case 'email':
                return (
                    <Input 
                        type="email" 
                        value={fieldValue}
                        onChange={(e) => handlePreviewDataChange(field.id, e.target.value)}
                        placeholder={field.placeholder || 'Enter your email'}
                    />
                );
                
            case 'phone':
            case 'tel':
                return (
                    <Input 
                        type="tel" 
                        value={fieldValue}
                        onChange={(e) => handlePreviewDataChange(field.id, e.target.value)}
                        placeholder={field.placeholder || 'Enter your phone number'}
                    />
                );
                
            case 'number':
                return (
                    <Input 
                        type="number" 
                        value={fieldValue}
                        onChange={(e) => handlePreviewDataChange(field.id, e.target.value)}
                        placeholder={field.placeholder || 'Enter a number'}
                    />
                );
                
            case 'file':
            case 'file_upload':
                return (
                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center">
                        <Input type="file" className="hidden" id={`${field.id}-preview`} />
                        <Label htmlFor={`${field.id}-preview`} className="cursor-pointer">
                            <div className="text-slate-500">Click to upload file</div>
                        </Label>
                    </div>
                );
                
            case 'signature':
                return (
                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center">
                        <p className="text-sm text-gray-500 mb-2">Digital signature area</p>
                        <Button type="button" variant="outline" size="sm">
                            Click to Sign
                        </Button>
                    </div>
                );
                
            case 'payment':
                return (
                    <Alert>
                        <AlertDescription>
                            💳 Payment processing would be handled here
                        </AlertDescription>
                    </Alert>
                );
                
            case 'text':
            default:
                return (
                    <Input 
                        type="text" 
                        value={fieldValue}
                        onChange={(e) => handlePreviewDataChange(field.id, e.target.value)}
                        placeholder={field.placeholder || 'Enter your answer'}
                    />
                );
        }
    };
    
    const renderStepContent = (step) => {
        if (!step || !step.fields || step.fields.length === 0) {
            return (
                <div className="text-center py-8">
                    <p className="text-slate-500">Add fields to this step to see the preview.</p>
                </div>
            );
        }

        return (
            <div className="space-y-4">
                {step.fields.map((field) => (
                    <div key={field.id} className="space-y-2">
                        <Label htmlFor={field.id}>
                            {field.label}
                            {field.required && <span className="text-red-500 ml-1">*</span>}
                        </Label>
                        {renderField(field)}
                        {field.description && (
                            <p className="text-xs text-slate-500">{field.description}</p>
                        )}
                    </div>
                ))}
            </div>
        );
    };

    return (
        <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.3 }}
            className="w-full max-w-sm"
        >
            <Card className="w-full shadow-2xl overflow-hidden font-sans">
                <CardHeader className="bg-white">
                    <CardTitle className="truncate">{flow.name}</CardTitle>
                    <CardDescription className="truncate">{flow.description}</CardDescription>
                    {flow.steps.length > 0 && <Progress value={progressPercentage} className="mt-4" />}
                </CardHeader>
                <CardContent className="min-h-[300px] bg-slate-50 p-6">
                    <div className="w-full space-y-4">
                        {currentStep && currentStep.label && (
                            <h3 className="text-lg font-semibold text-center border-b pb-2">
                                {currentStep.label}
                            </h3>
                        )}
                        {renderStepContent(currentStep)}
                    </div>
                </CardContent>
                <CardFooter className="flex justify-between bg-white p-4">
                    <Button 
                        variant="outline" 
                        disabled={currentStepIndex === 0}
                        onClick={goToPrevStep}
                        className="flex items-center gap-2"
                    >
                        <ChevronLeft className="w-4 h-4" /> Back
                    </Button>
                    <div className="flex items-center gap-2 text-sm text-slate-500">
                        {currentStepIndex + 1} of {flow.steps.length}
                    </div>
                    <Button 
                        disabled={currentStepIndex >= flow.steps.length - 1}
                        onClick={goToNextStep}
                        className="flex items-center gap-2"
                    >
                        Next <ChevronRight className="w-4 h-4" />
                    </Button>
                </CardFooter>
            </Card>
        </motion.div>
    );
};

export default FlowPreview;
