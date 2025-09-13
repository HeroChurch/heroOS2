
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Trash2, X, PlusCircle, GripVertical, Type, Mail, Phone, Hash, Calendar, FileImage, Star, CheckSquare, Radio, CreditCard, Zap, Palette, Layout, AlignLeft, AlignCenter, AlignRight, ImageIcon } from 'lucide-react';
import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from "@/components/ui/accordion";
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import ColorPicker from '../customization/ColorPicker';
import { getAvailableThemes, applyThemePreset } from '@/utils/brandingUtils';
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
                        <AccordionTrigger className="font-semibold">Branding & Styling</AccordionTrigger>
                        <AccordionContent className="space-y-6 pt-4">
                            {/* Theme Presets */}
                            <div className="space-y-3">
                                <Label className="text-sm font-medium flex items-center gap-2">
                                    <Palette className="w-4 h-4" />
                                    Theme Presets
                                </Label>
                                <div className="grid grid-cols-2 gap-2">
                                    {getAvailableThemes().map(theme => (
                                        <Button
                                            key={theme.key}
                                            variant={flow.branding?.theme === theme.key ? "default" : "outline"}
                                            size="sm"
                                            className="h-auto p-3 flex flex-col items-center gap-2 relative"
                                            onClick={() => {
                                                // Apply complete theme preset
                                                const presetBranding = applyThemePreset(theme.key);
                                                updateFlow({ ...flow, branding: presetBranding });
                                            }}
                                        >
                                            <div className="flex gap-1">
                                                <div 
                                                    className="w-3 h-3 rounded-sm border"
                                                    style={{ 
                                                        backgroundColor: theme.preview.primaryColor,
                                                        borderColor: '#e5e7eb'
                                                    }}
                                                />
                                                <div 
                                                    className="w-3 h-3 rounded-sm"
                                                    style={{ backgroundColor: theme.preview.accentColor }}
                                                />
                                                <div 
                                                    className="w-3 h-3 rounded-sm"
                                                    style={{ backgroundColor: theme.preview.buttonColor }}
                                                />
                                            </div>
                                            <span className="text-xs font-medium text-center leading-tight">
                                                {theme.name}
                                            </span>
                                            {flow.branding?.theme === theme.key && (
                                                <div className="absolute -top-1 -right-1 w-2 h-2 bg-green-500 rounded-full" />
                                            )}
                                        </Button>
                                    ))}
                                </div>
                                <p className="text-xs text-slate-500">
                                    Select a preset to apply a complete theme, or customize individual settings below.
                                </p>
                            </div>

                            {/* Color Controls */}
                            <div className="space-y-4">
                                <Label className="text-sm font-medium flex items-center gap-2">
                                    <Palette className="w-4 h-4" />
                                    Colors
                                </Label>
                                <div className="grid grid-cols-2 gap-3">
                                    <div className="space-y-2">
                                        <Label className="text-xs">Background Color</Label>
                                        <div className="flex gap-2">
                                            <div 
                                                className="w-6 h-6 rounded border cursor-pointer"
                                                style={{ backgroundColor: flow.branding?.primaryColor || '#FFFFFF' }}
                                                onClick={() => {
                                                    // Color picker would open here
                                                }}
                                            />
                                            <Input 
                                                value={flow.branding?.primaryColor || '#FFFFFF'} 
                                                onChange={e => handleBrandingChange('primaryColor', e.target.value)}
                                                placeholder="#FFFFFF"
                                                className="text-xs"
                                            />
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <Label className="text-xs">Text Color</Label>
                                        <div className="flex gap-2">
                                            <div 
                                                className="w-6 h-6 rounded border cursor-pointer"
                                                style={{ backgroundColor: flow.branding?.secondaryColor || '#000000' }}
                                            />
                                            <Input 
                                                value={flow.branding?.secondaryColor || '#000000'} 
                                                onChange={e => handleBrandingChange('secondaryColor', e.target.value)}
                                                placeholder="#000000"
                                                className="text-xs"
                                            />
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <Label className="text-xs">Accent Color</Label>
                                        <div className="flex gap-2">
                                            <div 
                                                className="w-6 h-6 rounded border cursor-pointer"
                                                style={{ backgroundColor: flow.branding?.accentColor || '#3B82F6' }}
                                            />
                                            <Input 
                                                value={flow.branding?.accentColor || '#3B82F6'} 
                                                onChange={e => handleBrandingChange('accentColor', e.target.value)}
                                                placeholder="#3B82F6"
                                                className="text-xs"
                                            />
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <Label className="text-xs">Border Color</Label>
                                        <div className="flex gap-2">
                                            <div 
                                                className="w-6 h-6 rounded border cursor-pointer"
                                                style={{ backgroundColor: flow.branding?.borderColor || '#E5E7EB' }}
                                            />
                                            <Input 
                                                value={flow.branding?.borderColor || '#E5E7EB'} 
                                                onChange={e => handleBrandingChange('borderColor', e.target.value)}
                                                placeholder="#E5E7EB"
                                                className="text-xs"
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Typography Controls */}
                            <div className="space-y-4">
                                <Label className="text-sm font-medium flex items-center gap-2">
                                    <Type className="w-4 h-4" />
                                    Typography
                                </Label>
                                <div className="grid grid-cols-2 gap-3">
                                    <div className="space-y-2">
                                        <Label className="text-xs">Font Family</Label>
                                        <Select value={flow.branding?.fontFamily || 'sans'} onValueChange={val => handleBrandingChange('fontFamily', val)}>
                                            <SelectTrigger><SelectValue /></SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="system">System Default</SelectItem>
                                                <SelectItem value="sans">Inter (Sans Serif)</SelectItem>
                                                <SelectItem value="serif">Georgia (Serif)</SelectItem>
                                                <SelectItem value="mono">JetBrains Mono</SelectItem>
                                                <SelectItem value="playfair">Playfair Display</SelectItem>
                                                <SelectItem value="roboto">Roboto</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <div className="space-y-2">
                                        <Label className="text-xs">Heading Size</Label>
                                        <Select value={flow.branding?.headingSize || 'xl'} onValueChange={val => handleBrandingChange('headingSize', val)}>
                                            <SelectTrigger><SelectValue /></SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="sm">Small</SelectItem>
                                                <SelectItem value="base">Base</SelectItem>
                                                <SelectItem value="lg">Large</SelectItem>
                                                <SelectItem value="xl">Extra Large</SelectItem>
                                                <SelectItem value="2xl">2X Large</SelectItem>
                                                <SelectItem value="3xl">3X Large</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <div className="space-y-2">
                                        <Label className="text-xs">Text Alignment</Label>
                                        <div className="flex gap-1">
                                            {[
                                                { value: 'left', icon: AlignLeft },
                                                { value: 'center', icon: AlignCenter },
                                                { value: 'right', icon: AlignRight }
                                            ].map(({ value, icon: Icon }) => (
                                                <Button
                                                    key={value}
                                                    variant={flow.branding?.textAlign === value ? "default" : "outline"}
                                                    size="sm"
                                                    className="flex-1 h-8"
                                                    onClick={() => handleBrandingChange('textAlign', value)}
                                                >
                                                    <Icon className="w-3 h-3" />
                                                </Button>
                                            ))}
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <Label className="text-xs">Line Height</Label>
                                        <Select value={flow.branding?.lineHeight || 'normal'} onValueChange={val => handleBrandingChange('lineHeight', val)}>
                                            <SelectTrigger><SelectValue /></SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="tight">Tight</SelectItem>
                                                <SelectItem value="normal">Normal</SelectItem>
                                                <SelectItem value="relaxed">Relaxed</SelectItem>
                                                <SelectItem value="loose">Loose</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>
                            </div>

                            {/* Layout Controls */}
                            <div className="space-y-4">
                                <Label className="text-sm font-medium flex items-center gap-2">
                                    <Layout className="w-4 h-4" />
                                    Layout & Spacing
                                </Label>
                                <div className="grid grid-cols-2 gap-3">
                                    <div className="space-y-2">
                                        <Label className="text-xs">Form Width</Label>
                                        <Select value={flow.branding?.formWidth || 'medium'} onValueChange={val => handleBrandingChange('formWidth', val)}>
                                            <SelectTrigger><SelectValue /></SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="narrow">Narrow (400px)</SelectItem>
                                                <SelectItem value="small">Small (500px)</SelectItem>
                                                <SelectItem value="medium">Medium (600px)</SelectItem>
                                                <SelectItem value="large">Large (800px)</SelectItem>
                                                <SelectItem value="wide">Wide (1000px)</SelectItem>
                                                <SelectItem value="full">Full Width</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <div className="space-y-2">
                                        <Label className="text-xs">Field Spacing</Label>
                                        <Select value={flow.branding?.fieldSpacing || 'medium'} onValueChange={val => handleBrandingChange('fieldSpacing', val)}>
                                            <SelectTrigger><SelectValue /></SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="tight">Tight</SelectItem>
                                                <SelectItem value="compact">Compact</SelectItem>
                                                <SelectItem value="normal">Normal</SelectItem>
                                                <SelectItem value="medium">Medium</SelectItem>
                                                <SelectItem value="relaxed">Relaxed</SelectItem>
                                                <SelectItem value="loose">Loose</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <div className="space-y-2">
                                        <Label className="text-xs">Form Padding</Label>
                                        <Select value={flow.branding?.formPadding || 'medium'} onValueChange={val => handleBrandingChange('formPadding', val)}>
                                            <SelectTrigger><SelectValue /></SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="none">None</SelectItem>
                                                <SelectItem value="xs">Extra Small</SelectItem>
                                                <SelectItem value="small">Small</SelectItem>
                                                <SelectItem value="medium">Medium</SelectItem>
                                                <SelectItem value="large">Large</SelectItem>
                                                <SelectItem value="xl">Extra Large</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <div className="space-y-2">
                                        <Label className="text-xs">Border Radius</Label>
                                        <Select value={flow.branding?.borderRadius || 'md'} onValueChange={val => handleBrandingChange('borderRadius', val)}>
                                            <SelectTrigger><SelectValue /></SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="none">None</SelectItem>
                                                <SelectItem value="sm">Small</SelectItem>
                                                <SelectItem value="base">Base</SelectItem>
                                                <SelectItem value="md">Medium</SelectItem>
                                                <SelectItem value="lg">Large</SelectItem>
                                                <SelectItem value="xl">Extra Large</SelectItem>
                                                <SelectItem value="2xl">2X Large</SelectItem>
                                                <SelectItem value="full">Full Rounded</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>
                            </div>

                            {/* Logo & Branding */}
                            <div className="space-y-4">
                                <Label className="text-sm font-medium flex items-center gap-2">
                                    <ImageIcon className="w-4 h-4" />
                                    Logo & Imagery
                                </Label>
                                <div className="space-y-3">
                                    <div className="space-y-2">
                                        <Label className="text-xs">Logo URL</Label>
                                        <Input 
                                            value={flow.branding?.logoUrl || ''} 
                                            onChange={e => handleBrandingChange('logoUrl', e.target.value)}
                                            placeholder="https://example.com/logo.png"
                                        />
                                    </div>
                                    <div className="grid grid-cols-2 gap-2">
                                        <div className="space-y-2">
                                            <Label className="text-xs">Logo Position</Label>
                                            <Select value={flow.branding?.logoPosition || 'center'} onValueChange={val => handleBrandingChange('logoPosition', val)}>
                                                <SelectTrigger><SelectValue /></SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="left">Left</SelectItem>
                                                    <SelectItem value="center">Center</SelectItem>
                                                    <SelectItem value="right">Right</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>
                                        <div className="space-y-2">
                                            <Label className="text-xs">Logo Size</Label>
                                            <Select value={flow.branding?.logoSize || 'medium'} onValueChange={val => handleBrandingChange('logoSize', val)}>
                                                <SelectTrigger><SelectValue /></SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="xs">Extra Small</SelectItem>
                                                    <SelectItem value="small">Small</SelectItem>
                                                    <SelectItem value="medium">Medium</SelectItem>
                                                    <SelectItem value="large">Large</SelectItem>
                                                    <SelectItem value="xl">Extra Large</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <Label className="text-xs">Background Image URL (Optional)</Label>
                                        <Input 
                                            value={flow.branding?.backgroundImage || ''} 
                                            onChange={e => handleBrandingChange('backgroundImage', e.target.value)}
                                            placeholder="https://example.com/background.jpg"
                                        />
                                    </div>
                                    {flow.branding?.backgroundImage && (
                                        <div className="grid grid-cols-2 gap-2">
                                            <div className="space-y-2">
                                                <Label className="text-xs">Background Size</Label>
                                                <Select value={flow.branding?.backgroundSize || 'cover'} onValueChange={val => handleBrandingChange('backgroundSize', val)}>
                                                    <SelectTrigger><SelectValue /></SelectTrigger>
                                                    <SelectContent>
                                                        <SelectItem value="cover">Cover</SelectItem>
                                                        <SelectItem value="contain">Contain</SelectItem>
                                                        <SelectItem value="auto">Auto</SelectItem>
                                                    </SelectContent>
                                                </Select>
                                            </div>
                                            <div className="space-y-2">
                                                <Label className="text-xs">Background Position</Label>
                                                <Select value={flow.branding?.backgroundPosition || 'center'} onValueChange={val => handleBrandingChange('backgroundPosition', val)}>
                                                    <SelectTrigger><SelectValue /></SelectTrigger>
                                                    <SelectContent>
                                                        <SelectItem value="center">Center</SelectItem>
                                                        <SelectItem value="top">Top</SelectItem>
                                                        <SelectItem value="bottom">Bottom</SelectItem>
                                                        <SelectItem value="left">Left</SelectItem>
                                                        <SelectItem value="right">Right</SelectItem>
                                                    </SelectContent>
                                                </Select>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Colors */}
                            <div className="space-y-4">
                                <Label className="text-sm font-medium">Colors</Label>
                                <div className="grid grid-cols-2 gap-3">
                                    <div className="space-y-2">
                                        <Label className="text-xs">Background</Label>
                                        <ColorPicker color={flow.branding?.primaryColor || '#FFFFFF'} onChange={color => handleBrandingChange('primaryColor', color)} />
                                    </div>
                                    <div className="space-y-2">
                                        <Label className="text-xs">Text Color</Label>
                                        <ColorPicker color={flow.branding?.secondaryColor || '#000000'} onChange={color => handleBrandingChange('secondaryColor', color)} />
                                    </div>
                                    <div className="space-y-2">
                                        <Label className="text-xs">Accent Color</Label>
                                        <ColorPicker color={flow.branding?.accentColor || '#3B82F6'} onChange={color => handleBrandingChange('accentColor', color)} />
                                    </div>
                                    <div className="space-y-2">
                                        <Label className="text-xs">Border Color</Label>
                                        <ColorPicker color={flow.branding?.borderColor || '#E5E7EB'} onChange={color => handleBrandingChange('borderColor', color)} />
                                    </div>
                                    <div className="space-y-2">
                                        <Label className="text-xs">Label Color</Label>
                                        <ColorPicker color={flow.branding?.labelColor || flow.branding?.secondaryColor || '#000000'} onChange={color => handleBrandingChange('labelColor', color)} />
                                    </div>
                                    <div className="space-y-2">
                                        <Label className="text-xs">Input Background</Label>
                                        <ColorPicker color={flow.branding?.inputBackground || '#FFFFFF'} onChange={color => handleBrandingChange('inputBackground', color)} />
                                    </div>
                                </div>
                            </div>

                            {/* Typography */}
                            <div className="space-y-4">
                                <Label className="text-sm font-medium flex items-center gap-2">
                                    <Type className="w-4 h-4" />
                                    Typography
                                </Label>
                                <div className="space-y-3">
                                    <div className="space-y-2">
                                        <Label className="text-xs">Font Family</Label>
                                        <Select value={flow.branding?.fontFamily || 'system'} onValueChange={val => handleBrandingChange('fontFamily', val)}>
                                            <SelectTrigger><SelectValue /></SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="system">System Default</SelectItem>
                                                <SelectItem value="sans">Inter (Sans-serif)</SelectItem>
                                                <SelectItem value="serif">Georgia (Serif)</SelectItem>
                                                <SelectItem value="mono">JetBrains Mono</SelectItem>
                                                <SelectItem value="playfair">Playfair Display</SelectItem>
                                                <SelectItem value="roboto">Roboto</SelectItem>
                                                <SelectItem value="open-sans">Open Sans</SelectItem>
                                                <SelectItem value="custom">Custom Font</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    {flow.branding?.fontFamily === 'custom' && (
                                        <div className="space-y-2">
                                            <Label className="text-xs">Custom Font Name</Label>
                                            <Input 
                                                value={flow.branding?.customFontName || ''} 
                                                onChange={e => handleBrandingChange('customFontName', e.target.value)}
                                                placeholder="Poppins, Arial, sans-serif"
                                            />
                                        </div>
                                    )}
                                    <div className="grid grid-cols-2 gap-2">
                                        <div className="space-y-2">
                                            <Label className="text-xs">Heading Size</Label>
                                            <Select value={flow.branding?.headingSize || 'xl'} onValueChange={val => handleBrandingChange('headingSize', val)}>
                                                <SelectTrigger><SelectValue /></SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="sm">Small</SelectItem>
                                                    <SelectItem value="base">Base</SelectItem>
                                                    <SelectItem value="lg">Large</SelectItem>
                                                    <SelectItem value="xl">Extra Large</SelectItem>
                                                    <SelectItem value="2xl">2X Large</SelectItem>
                                                    <SelectItem value="3xl">3X Large</SelectItem>
                                                    <SelectItem value="4xl">4X Large</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>
                                        <div className="space-y-2">
                                            <Label className="text-xs">Text Alignment</Label>
                                            <div className="flex gap-1">
                                                {[
                                                    { value: 'left', icon: AlignLeft },
                                                    { value: 'center', icon: AlignCenter },
                                                    { value: 'right', icon: AlignRight }
                                                ].map(({ value, icon: Icon }) => (
                                                    <Button
                                                        key={value}
                                                        variant={flow.branding?.textAlign === value ? 'default' : 'outline'}
                                                        size="sm"
                                                        className="p-2 h-8"
                                                        onClick={() => handleBrandingChange('textAlign', value)}
                                                    >
                                                        <Icon className="w-3 h-3" />
                                                    </Button>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-3 gap-2">
                                        <div className="space-y-2">
                                            <Label className="text-xs">Font Size</Label>
                                            <Select value={flow.branding?.fontSize || '1rem'} onValueChange={val => handleBrandingChange('fontSize', val)}>
                                                <SelectTrigger><SelectValue /></SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="0.875rem">Small (14px)</SelectItem>
                                                    <SelectItem value="1rem">Medium (16px)</SelectItem>
                                                    <SelectItem value="1.125rem">Large (18px)</SelectItem>
                                                    <SelectItem value="1.25rem">Extra Large (20px)</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>
                                        <div className="space-y-2">
                                            <Label className="text-xs">Line Height</Label>
                                            <Select value={flow.branding?.lineHeight || 'normal'} onValueChange={val => handleBrandingChange('lineHeight', val)}>
                                                <SelectTrigger><SelectValue /></SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="tight">Tight</SelectItem>
                                                    <SelectItem value="normal">Normal</SelectItem>
                                                    <SelectItem value="relaxed">Relaxed</SelectItem>
                                                    <SelectItem value="loose">Loose</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>
                                        <div className="space-y-2">
                                            <Label className="text-xs">Letter Spacing</Label>
                                            <Select value={flow.branding?.letterSpacing || 'normal'} onValueChange={val => handleBrandingChange('letterSpacing', val)}>
                                                <SelectTrigger><SelectValue /></SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="tighter">Tighter</SelectItem>
                                                    <SelectItem value="tight">Tight</SelectItem>
                                                    <SelectItem value="normal">Normal</SelectItem>
                                                    <SelectItem value="wide">Wide</SelectItem>
                                                    <SelectItem value="wider">Wider</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Button Styling */}
                            <div className="space-y-4">
                                <Label className="text-sm font-medium">Button Styling</Label>
                                <div className="grid grid-cols-2 gap-3">
                                    <div className="space-y-2">
                                        <Label className="text-xs">Background</Label>
                                        <ColorPicker color={flow.branding?.buttonStyle?.backgroundColor || '#3B82F6'} onChange={color => handleBrandingChange('buttonStyle.backgroundColor', color)} />
                                    </div>
                                    <div className="space-y-2">
                                        <Label className="text-xs">Text Color</Label>
                                        <ColorPicker color={flow.branding?.buttonStyle?.textColor || '#FFFFFF'} onChange={color => handleBrandingChange('buttonStyle.textColor', color)} />
                                    </div>
                                    <div className="space-y-2">
                                        <Label className="text-xs">Border Color</Label>
                                        <ColorPicker color={flow.branding?.buttonStyle?.borderColor || 'transparent'} onChange={color => handleBrandingChange('buttonStyle.borderColor', color)} />
                                    </div>
                                    <div className="space-y-2">
                                        <Label className="text-xs">Border Width</Label>
                                        <Select value={flow.branding?.buttonStyle?.borderWidth || '0'} onValueChange={val => handleBrandingChange('buttonStyle.borderWidth', val)}>
                                            <SelectTrigger><SelectValue /></SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="0">None</SelectItem>
                                                <SelectItem value="1px">Thin (1px)</SelectItem>
                                                <SelectItem value="2px">Medium (2px)</SelectItem>
                                                <SelectItem value="3px">Thick (3px)</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <div className="space-y-2">
                                        <Label className="text-xs">Border Radius</Label>
                                        <Select value={flow.branding?.buttonStyle?.borderRadius || 'md'} onValueChange={val => handleBrandingChange('buttonStyle.borderRadius', val)}>
                                            <SelectTrigger><SelectValue /></SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="none">None</SelectItem>
                                                <SelectItem value="sm">Small</SelectItem>
                                                <SelectItem value="base">Base</SelectItem>
                                                <SelectItem value="md">Medium</SelectItem>
                                                <SelectItem value="lg">Large</SelectItem>
                                                <SelectItem value="xl">Extra Large</SelectItem>
                                                <SelectItem value="full">Pill</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <div className="space-y-2">
                                        <Label className="text-xs">Button Size</Label>
                                        <Select value={flow.branding?.buttonStyle?.size || 'medium'} onValueChange={val => handleBrandingChange('buttonStyle.size', val)}>
                                            <SelectTrigger><SelectValue /></SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="xs">Extra Small</SelectItem>
                                                <SelectItem value="small">Small</SelectItem>
                                                <SelectItem value="medium">Medium</SelectItem>
                                                <SelectItem value="large">Large</SelectItem>
                                                <SelectItem value="xl">Extra Large</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>
                            </div>

                            {/* Layout & Spacing */}
                            <div className="space-y-4">
                                <Label className="text-sm font-medium flex items-center gap-2">
                                    <Layout className="w-4 h-4" />
                                    Layout & Spacing
                                </Label>
                                <div className="space-y-3">
                                    <div className="grid grid-cols-2 gap-2">
                                        <div className="space-y-2">
                                            <Label className="text-xs">Form Width</Label>
                                            <Select value={flow.branding?.formWidth || 'medium'} onValueChange={val => handleBrandingChange('formWidth', val)}>
                                                <SelectTrigger><SelectValue /></SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="narrow">Narrow (400px)</SelectItem>
                                                    <SelectItem value="small">Small (500px)</SelectItem>
                                                    <SelectItem value="medium">Medium (600px)</SelectItem>
                                                    <SelectItem value="large">Large (800px)</SelectItem>
                                                    <SelectItem value="wide">Wide (1000px)</SelectItem>
                                                    <SelectItem value="full">Full Width</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>
                                        <div className="space-y-2">
                                            <Label className="text-xs">Field Spacing</Label>
                                            <Select value={flow.branding?.fieldSpacing || 'medium'} onValueChange={val => handleBrandingChange('fieldSpacing', val)}>
                                                <SelectTrigger><SelectValue /></SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="tight">Tight</SelectItem>
                                                    <SelectItem value="compact">Compact</SelectItem>
                                                    <SelectItem value="normal">Normal</SelectItem>
                                                    <SelectItem value="medium">Medium</SelectItem>
                                                    <SelectItem value="relaxed">Relaxed</SelectItem>
                                                    <SelectItem value="loose">Loose</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-2 gap-2">
                                        <div className="space-y-2">
                                            <Label className="text-xs">Form Padding</Label>
                                            <Select value={flow.branding?.formPadding || 'medium'} onValueChange={val => handleBrandingChange('formPadding', val)}>
                                                <SelectTrigger><SelectValue /></SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="none">None</SelectItem>
                                                    <SelectItem value="xs">Extra Small</SelectItem>
                                                    <SelectItem value="small">Small</SelectItem>
                                                    <SelectItem value="medium">Medium</SelectItem>
                                                    <SelectItem value="large">Large</SelectItem>
                                                    <SelectItem value="xl">Extra Large</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>
                                        <div className="space-y-2">
                                            <Label className="text-xs">Border Radius</Label>
                                            <Select value={flow.branding?.borderRadius || 'md'} onValueChange={val => handleBrandingChange('borderRadius', val)}>
                                                <SelectTrigger><SelectValue /></SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="none">None</SelectItem>
                                                    <SelectItem value="sm">Small</SelectItem>
                                                    <SelectItem value="base">Base</SelectItem>
                                                    <SelectItem value="md">Medium</SelectItem>
                                                    <SelectItem value="lg">Large</SelectItem>
                                                    <SelectItem value="xl">Extra Large</SelectItem>
                                                    <SelectItem value="2xl">2X Large</SelectItem>
                                                    <SelectItem value="full">Full (Pills)</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-2 gap-2">
                                        <div className="space-y-2">
                                            <Label className="text-xs">Container Shadow</Label>
                                            <Select value={flow.branding?.boxShadow || 'none'} onValueChange={val => handleBrandingChange('boxShadow', val)}>
                                                <SelectTrigger><SelectValue /></SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="none">None</SelectItem>
                                                    <SelectItem value="sm">Small</SelectItem>
                                                    <SelectItem value="base">Base</SelectItem>
                                                    <SelectItem value="md">Medium</SelectItem>
                                                    <SelectItem value="lg">Large</SelectItem>
                                                    <SelectItem value="xl">Extra Large</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>
                                        <div className="space-y-2">
                                            <Label className="text-xs">Border Width</Label>
                                            <Select value={flow.branding?.borderWidth || '0'} onValueChange={val => handleBrandingChange('borderWidth', val)}>
                                                <SelectTrigger><SelectValue /></SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="0">None</SelectItem>
                                                    <SelectItem value="1px">Thin (1px)</SelectItem>
                                                    <SelectItem value="2px">Medium (2px)</SelectItem>
                                                    <SelectItem value="4px">Thick (4px)</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Advanced Styling */}
                            <div className="space-y-4">
                                <Label className="text-sm font-medium">Advanced Styling</Label>
                                <div className="space-y-3">
                                    <div className="space-y-2">
                                        <Label className="text-xs">Custom CSS Classes</Label>
                                        <Input 
                                            value={flow.branding?.customClasses || ''} 
                                            onChange={e => handleBrandingChange('customClasses', e.target.value)}
                                            placeholder="my-custom-form elegant-style"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label className="text-xs">Custom CSS (Advanced)</Label>
                                        <Textarea 
                                            value={flow.branding?.customCSS || ''} 
                                            onChange={e => handleBrandingChange('customCSS', e.target.value)}
                                            placeholder=".my-form { box-shadow: 0 4px 6px rgba(0,0,0,0.1); }"
                                            className="min-h-20 font-mono text-sm"
                                        />
                                    </div>
                                </div>
                            </div>
                        </AccordionContent>
                    </AccordionItem>
                </Accordion>
            </div>
        </aside>
    );
}
