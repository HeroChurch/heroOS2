
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea'; // FIX: Add missing import
import { Trash2, X, PlusCircle, GripVertical } from 'lucide-react';
import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from "@/components/ui/accordion";
import ColorPicker from '../customization/ColorPicker'; // Assuming this component exists

export default function SidePanelEditor({ step, flow, updateFlow, onClose }) {
    if (!step) return null;
    
    const handleStepChange = (key, value) => {
        const newSteps = flow.steps.map(s => s.id === step.id ? { ...s, [key]: value } : s);
        updateFlow({ ...flow, steps: newSteps });
    };

    const handleFieldChange = (fieldId, key, value) => {
        const newSteps = flow.steps.map(s => {
            if (s.id === step.id) {
                const newFields = s.fields.map(f => f.id === fieldId ? { ...f, [key]: value } : f);
                return { ...s, fields: newFields };
            }
            return s;
        });
        updateFlow({ ...flow, steps: newSteps });
    };
    
    const handleAddField = () => {
        const newField = {
            id: `field_${Date.now()}`,
            label: 'New Question',
            inputType: 'text',
        };
        const newSteps = flow.steps.map(s => {
            if (s.id === step.id) {
                return { ...s, fields: [...s.fields, newField] };
            }
            return s;
        });
        updateFlow({ ...flow, steps: newSteps });
    };

    const handleRemoveField = (fieldId) => {
         const newSteps = flow.steps.map(s => {
            if (s.id === step.id) {
                const newFields = s.fields.filter(f => f.id !== fieldId);
                return { ...s, fields: newFields };
            }
            return s;
        });
        updateFlow({ ...flow, steps: newSteps });
    };

    const handleBrandingChange = (path, value) => {
        const newBranding = { ...flow.branding };
        let current = newBranding;
        const keys = path.split('.');
        for (let i = 0; i < keys.length - 1; i++) {
            current = current[keys[i]] = current[keys[i]] || {};
        }
        current[keys[keys.length - 1]] = value;
        updateFlow({ ...flow, branding: newBranding });
    };

    return (
        <aside className="w-96 bg-white border-l flex-shrink-0 flex flex-col h-full">
            <div className="p-4 border-b flex items-center justify-between">
                <h3 className="text-lg font-semibold">Editor</h3>
                <Button variant="ghost" size="icon" onClick={onClose}><X className="w-5 h-5" /></Button>
            </div>
            <div className="flex-grow overflow-y-auto p-4 space-y-6">
                <Accordion type="multiple" defaultValue={['step-settings', 'branding']} className="w-full">
                    <AccordionItem value="step-settings">
                        <AccordionTrigger className="font-semibold">Step Settings</AccordionTrigger>
                        <AccordionContent className="space-y-4 pt-4">
                            <div className="space-y-2">
                                <Label htmlFor="step-label">Step Label</Label>
                                <Input id="step-label" value={step.label || ''} onChange={e => handleStepChange('label', e.target.value)} />
                            </div>
                             <h4 className="font-medium mt-4 pt-4 border-t">Fields</h4>
                             <div className="space-y-2">
                                {step.fields.map(field => (
                                    <div key={field.id} className="p-3 border rounded-md bg-slate-50 space-y-3">
                                        <Input value={field.label} onChange={e => handleFieldChange(field.id, 'label', e.target.value)} placeholder="Question Label" />
                                        <Select value={field.inputType} onValueChange={val => handleFieldChange(field.id, 'inputType', val)}>
                                            <SelectTrigger><SelectValue/></SelectTrigger>
                                            <SelectContent>
                                                {['text', 'email', 'phone', 'payment', 'choice', 'multi-choice', 'file', 'date', 'number', 'textarea'].map(type => (
                                                    <SelectItem key={type} value={type}>{type.charAt(0).toUpperCase() + type.slice(1)}</SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                        {(field.inputType === 'choice' || field.inputType === 'multi-choice') && (
                                            <Textarea 
                                                placeholder="Enter one option per line"
                                                value={(field.options || []).join('\n')}
                                                onChange={e => handleFieldChange(field.id, 'options', e.target.value.split('\n'))}
                                            />
                                        )}
                                        <Button variant="ghost" size="sm" onClick={() => handleRemoveField(field.id)} className="text-red-500 float-right">
                                            <Trash2 className="w-4 h-4 mr-1"/> Remove
                                        </Button>
                                    </div>
                                ))}
                            </div>
                            <Button variant="outline" size="sm" onClick={handleAddField} className="w-full">
                                <PlusCircle className="w-4 h-4 mr-2" /> Add Field
                            </Button>
                        </AccordionContent>
                    </AccordionItem>
                    <AccordionItem value="branding">
                        <AccordionTrigger className="font-semibold">Branding</AccordionTrigger>
                        <AccordionContent className="space-y-4 pt-4">
                            <div className="space-y-2">
                                <Label>Logo URL</Label>
                                <Input value={flow.branding?.logoUrl || ''} onChange={e => handleBrandingChange('logoUrl', e.target.value)} />
                            </div>
                            <div className="space-y-2">
                                <Label>Primary Color (Background)</Label>
                                <ColorPicker color={flow.branding?.primaryColor || '#FFFFFF'} onChange={color => handleBrandingChange('primaryColor', color)} />
                            </div>
                             <div className="space-y-2">
                                <Label>Secondary Color (Text)</Label>
                                <ColorPicker color={flow.branding?.secondaryColor || '#000000'} onChange={color => handleBrandingChange('secondaryColor', color)} />
                            </div>
                             <div className="space-y-2">
                                <Label>Button Background Color</Label>
                                <ColorPicker color={flow.branding?.buttonStyle?.backgroundColor || '#3B82F6'} onChange={color => handleBrandingChange('buttonStyle.backgroundColor', color)} />
                            </div>
                             <div className="space-y-2">
                                <Label>Button Text Color</Label>
                                <ColorPicker color={flow.branding?.buttonStyle?.textColor || '#FFFFFF'} onChange={color => handleBrandingChange('buttonStyle.textColor', color)} />
                            </div>
                        </AccordionContent>
                    </AccordionItem>
                </Accordion>
            </div>
        </aside>
    );
}
