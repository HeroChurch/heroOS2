
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Trash2, X, PlusCircle, GripVertical, Type, Mail, Phone, Hash, Calendar, FileImage, Star, CheckSquare, Radio, CreditCard, Zap } from 'lucide-react';
import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from "@/components/ui/accordion";
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import ColorPicker from '../customization/ColorPicker';
import {
    DragDropContext,
    Droppable,
    Draggable
} from '@hello-pangea/dnd';

// Helper function to get field type icons and info
const getFieldTypeInfo = (type) => {
    const iconProps = { className: "w-4 h-4" };
    
    // Normalize legacy field types
    const normalizedType = type === 'tel' ? 'phone' : type;
    
    const fieldTypes = {
        text: { icon: <Type {...iconProps} />, label: 'Text Input', description: 'Single line text input' },
        textarea: { icon: <Type {...iconProps} />, label: 'Text Area', description: 'Multi-line text input' },
        email: { icon: <Mail {...iconProps} />, label: 'Email', description: 'Email address input' },
        phone: { icon: <Phone {...iconProps} />, label: 'Phone', description: 'Phone number input' },
        number: { icon: <Hash {...iconProps} />, label: 'Number', description: 'Numeric input' },
        date: { icon: <Calendar {...iconProps} />, label: 'Date', description: 'Date picker' },
        file: { icon: <FileImage {...iconProps} />, label: 'File Upload', description: 'File upload input' },
        choice: { icon: <Radio {...iconProps} />, label: 'Single Choice', description: 'Radio buttons (single selection)' },
        'multi-choice': { icon: <CheckSquare {...iconProps} />, label: 'Multiple Choice', description: 'Checkboxes (multiple selection)' },
        rating: { icon: <Star {...iconProps} />, label: 'Rating', description: 'Star rating input' },
        payment: { icon: <CreditCard {...iconProps} />, label: 'Payment', description: 'Payment information' },
        signature: { icon: <Zap {...iconProps} />, label: 'Signature', description: 'Digital signature pad' }
    };
    return fieldTypes[normalizedType] || fieldTypes.text;
};

// FieldDragList component for reordering fields
const FieldDragList = ({ fields, onFieldsReorder, onFieldChange, onFieldRemove }) => {
    const handleDragEnd = (result) => {
        if (!result.destination) return;

        const newFields = Array.from(fields);
        const [reorderedItem] = newFields.splice(result.source.index, 1);
        newFields.splice(result.destination.index, 0, reorderedItem);

        onFieldsReorder(newFields);
    };

    return (
        <DragDropContext onDragEnd={handleDragEnd}>
            <Droppable droppableId="fields">
                {(provided, snapshot) => (
                    <div
                        {...provided.droppableProps}
                        ref={provided.innerRef}
                        className={`space-y-3 ${snapshot.isDraggingOver ? 'bg-blue-50 rounded-lg p-2' : ''}`}
                    >
                        {fields.map((field, index) => {
                            const fieldInfo = getFieldTypeInfo(field.inputType);
                            return (
                                <Draggable key={field.id} draggableId={String(field.id)} index={index}>
                                    {(provided, snapshot) => (
                                        <Card
                                            ref={provided.innerRef}
                                            {...provided.draggableProps}
                                            className={`transition-all duration-200 ${
                                                snapshot.isDragging ? 'shadow-lg scale-105' : 'shadow-sm'
                                            }`}
                                        >
                                            <CardContent className="p-4 space-y-3">
                                                <div className="flex items-center justify-between">
                                                    <div className="flex items-center gap-2">
                                                        <div {...provided.dragHandleProps} className="cursor-grab hover:cursor-grabbing">
                                                            <GripVertical className="w-4 h-4 text-slate-400" />
                                                        </div>
                                                        {fieldInfo.icon}
                                                        <Badge variant="outline" className="text-xs">
                                                            {fieldInfo.label}
                                                        </Badge>
                                                    </div>
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        onClick={() => onFieldRemove(field.id)}
                                                        className="text-red-500 hover:text-red-600 h-8 w-8 p-0"
                                                    >
                                                        <Trash2 className="w-4 h-4" />
                                                    </Button>
                                                </div>
                                                
                                                <Input
                                                    value={field.label}
                                                    onChange={e => onFieldChange(field.id, 'label', e.target.value)}
                                                    placeholder="Question Label"
                                                    className="font-medium"
                                                />
                                                
                                                <Select value={field.inputType} onValueChange={val => onFieldChange(field.id, 'inputType', val)}>
                                                    <SelectTrigger>
                                                        <SelectValue />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        {Object.entries({
                                                            text: 'Text Input',
                                                            textarea: 'Text Area', 
                                                            email: 'Email',
                                                            phone: 'Phone',
                                                            number: 'Number',
                                                            date: 'Date',
                                                            file: 'File Upload',
                                                            choice: 'Single Choice',
                                                            'multi-choice': 'Multiple Choice',
                                                            rating: 'Rating',
                                                            payment: 'Payment',
                                                            signature: 'Signature'
                                                        }).map(([value, label]) => {
                                                            const info = getFieldTypeInfo(value);
                                                            return (
                                                                <SelectItem key={value} value={value}>
                                                                    <div className="flex items-center gap-2">
                                                                        {info.icon}
                                                                        <span>{label}</span>
                                                                    </div>
                                                                </SelectItem>
                                                            );
                                                        })}
                                                    </SelectContent>
                                                </Select>
                                                
                                                {/* Field-specific options */}
                                                {(field.inputType === 'choice' || field.inputType === 'multi-choice') && (
                                                    <Textarea
                                                        placeholder="Enter one option per line"
                                                        value={(field.options || []).join('\n')}
                                                        onChange={e => onFieldChange(field.id, 'options', e.target.value.split('\n').filter(opt => opt.trim()))}
                                                        className="text-sm"
                                                    />
                                                )}
                                                
                                                {field.inputType === 'rating' && (
                                                    <div className="space-y-2">
                                                        <Label className="text-sm">Maximum Rating</Label>
                                                        <Select value={String(field.maxRating || 5)} onValueChange={val => onFieldChange(field.id, 'maxRating', parseInt(val))}>
                                                            <SelectTrigger><SelectValue /></SelectTrigger>
                                                            <SelectContent>
                                                                {[3, 4, 5, 6, 7, 8, 9, 10].map(num => (
                                                                    <SelectItem key={num} value={String(num)}>{num} Stars</SelectItem>
                                                                ))}
                                                            </SelectContent>
                                                        </Select>
                                                    </div>
                                                )}
                                                
                                                {field.inputType === 'file' && (
                                                    <div className="space-y-2">
                                                        <Label className="text-sm">Accepted File Types</Label>
                                                        <Input
                                                            value={field.acceptedTypes || ''}
                                                            onChange={e => onFieldChange(field.id, 'acceptedTypes', e.target.value)}
                                                            placeholder="e.g., .pdf,.doc,.jpg,.png"
                                                            className="text-sm"
                                                        />
                                                    </div>
                                                )}
                                                
                                                {/* Validation Options */}
                                                <div className="space-y-3 pt-2 border-t">
                                                    <Label className="text-sm font-medium">Validation</Label>
                                                    
                                                    <div className="flex items-center justify-between">
                                                        <Label className="text-sm">Required Field</Label>
                                                        <Switch
                                                            checked={field.required || false}
                                                            onCheckedChange={checked => onFieldChange(field.id, 'required', checked)}
                                                        />
                                                    </div>
                                                    
                                                    {field.inputType === 'text' || field.inputType === 'textarea' ? (
                                                        <div className="grid grid-cols-2 gap-2">
                                                            <div className="space-y-1">
                                                                <Label className="text-xs">Min Length</Label>
                                                                <Input
                                                                    type="number"
                                                                    value={field.minLength || ''}
                                                                    onChange={e => onFieldChange(field.id, 'minLength', e.target.value ? parseInt(e.target.value) : null)}
                                                                    placeholder="0"
                                                                    className="text-sm h-8"
                                                                />
                                                            </div>
                                                            <div className="space-y-1">
                                                                <Label className="text-xs">Max Length</Label>
                                                                <Input
                                                                    type="number"
                                                                    value={field.maxLength || ''}
                                                                    onChange={e => onFieldChange(field.id, 'maxLength', e.target.value ? parseInt(e.target.value) : null)}
                                                                    placeholder="∞"
                                                                    className="text-sm h-8"
                                                                />
                                                            </div>
                                                        </div>
                                                    ) : null}
                                                    
                                                    <div className="space-y-1">
                                                        <Label className="text-xs">Placeholder Text</Label>
                                                        <Input
                                                            value={field.placeholder || ''}
                                                            onChange={e => onFieldChange(field.id, 'placeholder', e.target.value)}
                                                            placeholder="Enter placeholder text"
                                                            className="text-sm h-8"
                                                        />
                                                    </div>
                                                    
                                                    <div className="space-y-1">
                                                        <Label className="text-xs">Help Text</Label>
                                                        <Input
                                                            value={field.helpText || ''}
                                                            onChange={e => onFieldChange(field.id, 'helpText', e.target.value)}
                                                            placeholder="Additional help or instructions"
                                                            className="text-sm h-8"
                                                        />
                                                    </div>
                                                </div>
                                            </CardContent>
                                        </Card>
                                    )}
                                </Draggable>
                            );
                        })}
                        {provided.placeholder}
                    </div>
                )}
            </Droppable>
        </DragDropContext>
    );
};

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
    
    const handleFieldsReorder = (newFields) => {
        const newSteps = flow.steps.map(s => {
            if (s.id === step.id) {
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
            required: false,
            placeholder: '',
            helpText: ''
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
                                <Input 
                                    id="step-label" 
                                    value={step.label || ''} 
                                    onChange={e => handleStepChange('label', e.target.value)}
                                    placeholder="Enter step title"
                                />
                            </div>
                            
                            <div className="space-y-2">
                                <Label htmlFor="step-description">Step Description</Label>
                                <Textarea 
                                    id="step-description" 
                                    value={step.description || ''} 
                                    onChange={e => handleStepChange('description', e.target.value)}
                                    placeholder="Optional description for this step"
                                    className="min-h-20"
                                />
                            </div>
                             
                             <div className="pt-4 border-t">
                                <div className="flex items-center justify-between mb-4">
                                    <h4 className="font-medium">Fields ({step.fields.length})</h4>
                                    <Button variant="outline" size="sm" onClick={handleAddField}>
                                        <PlusCircle className="w-4 h-4 mr-2" /> Add Field
                                    </Button>
                                </div>
                                
                                {step.fields.length > 0 ? (
                                    <FieldDragList 
                                        fields={step.fields}
                                        onFieldsReorder={handleFieldsReorder}
                                        onFieldChange={handleFieldChange}
                                        onFieldRemove={handleRemoveField}
                                    />
                                ) : (
                                    <Card className="border-dashed border-2 border-slate-200">
                                        <CardContent className="flex flex-col items-center justify-center py-8 text-slate-500">
                                            <PlusCircle className="w-8 h-8 mb-2 text-slate-400" />
                                            <p className="text-sm font-medium">No fields yet</p>
                                            <p className="text-xs">Click "Add Field" to get started</p>
                                        </CardContent>
                                    </Card>
                                )}
                             </div>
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
