
import React from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea'; // Added this import
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { motion } from 'framer-motion';

const FlowPreview = ({ flow }) => {
    // This is a static preview, so we don't need full state management
    const currentStepIndex = 0;
    const currentStep = flow.steps[currentStepIndex];
    const progressPercentage = flow.steps.length > 0 ? ((currentStepIndex + 1) / (flow.steps.length + 1)) * 100 : 0;

    const renderStepContent = (step) => {
        if (!step) {
            return (
                <div className="text-center py-8">
                    <p className="text-slate-500">Add a step to see the preview.</p>
                </div>
            );
        }

        switch (step.type) {
            case 'text':
                return <Input placeholder="Your answer..." disabled />;
            case 'textarea':
                return <Textarea placeholder="Your detailed answer..." disabled />;
            case 'yes_no':
                return (
                    <RadioGroup className="space-y-2" disabled>
                        <div className="flex items-center space-x-2"><RadioGroupItem value="yes" id={`yes-${step.id}-prev`} /><Label htmlFor={`yes-${step.id}-prev`}>Yes</Label></div>
                        <div className="flex items-center space-x-2"><RadioGroupItem value="no" id={`no-${step.id}-prev`} /><Label htmlFor={`no-${step.id}-prev`}>No</Label></div>
                    </RadioGroup>
                );
            case 'multiple_choice':
                return (
                    <div className="space-y-2">
                        {(step.options || []).map((opt, index) => (
                            <div key={index} className="flex items-center space-x-2">
                                <RadioGroupItem value={opt} id={`mc-${step.id}-prev-${index}`} disabled/>
                                <Label htmlFor={`mc-${step.id}-prev-${index}`}>{opt}</Label>
                            </div>
                        ))}
                    </div>
                );
            case 'dropdown':
                 return <Input value="Dropdown options here" disabled />;
            case 'date_time':
                return <Input type="datetime-local" disabled />;
            case 'file_upload':
                return <Input type="file" disabled />;
            default:
                return <p className="text-slate-500">Unsupported step type.</p>;
        }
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
                <CardContent className="min-h-[200px] flex items-center justify-center bg-slate-50 p-6">
                    <div className="w-full space-y-4">
                        {currentStep && <h3 className="text-lg font-semibold text-center">{currentStep.title}</h3>}
                        {renderStepContent(currentStep)}
                    </div>
                </CardContent>
                <CardFooter className="flex justify-between bg-white">
                    <Button variant="outline" disabled={currentStepIndex === 0}>Back</Button>
                    <Button disabled={!currentStep}>Next</Button>
                </CardFooter>
            </Card>
        </motion.div>
    );
};

export default FlowPreview;
