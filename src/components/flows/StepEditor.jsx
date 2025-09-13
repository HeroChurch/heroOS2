import React from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Trash2, PlusCircle, GripVertical } from 'lucide-react';

const FieldEditor = ({ field, onUpdate, onRemove }) => {
    const handleFieldChange = (key, value) => {
        onUpdate(field.id, { ...field, [key]: value });
    };

    return (
        <div className="p-3 border rounded-lg bg-slate-50 space-y-3">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <GripVertical className="w-5 h-5 text-slate-400 cursor-grab" />
                    <p className="font-semibold text-sm">{field.label || 'Untitled Field'}</p>
                </div>
                <Button variant="ghost" size="icon" onClick={() => onRemove(field.id)}><Trash2 className="w-4 h-4 text-destructive" /></Button>
            </div>
            
            <div className="grid grid-cols-2 gap-2">
                 <Input placeholder="Label" value={field.label} onChange={e => handleFieldChange('label', e.target.value)} />
                 <Select value={field.type} onValueChange={val => handleFieldChange('type', val)}>
                    <SelectTrigger><SelectValue/></SelectTrigger>
                    <SelectContent>
                        <SelectItem value="text">Text</SelectItem>
                        <SelectItem value="email">Email</SelectItem>
                        <SelectItem value="phone">Phone</SelectItem>
                        <SelectItem value="textarea">Text Area</SelectItem>
                        <SelectItem value="select">Select</SelectItem>
                        <SelectItem value="checkbox">Checkbox</SelectItem>
                    </SelectContent>
                 </Select>
            </div>
            
            {(field.type === 'select') && (
                <div>
                    <Label className="text-xs">Options (one per line)</Label>
                    <Textarea 
                        value={(field.options || []).join('\n')}
                        onChange={e => handleFieldChange('options', e.target.value.split('\n'))}
                        rows={3}
                    />
                </div>
            )}

            <div className="flex items-center gap-2">
                <Switch id={`required-${field.id}`} checked={field.required} onCheckedChange={val => handleFieldChange('required', val)} />
                <Label htmlFor={`required-${field.id}`} className="text-sm">Required</Label>
            </div>
        </div>
    );
};

const StepEditor = ({ node, onUpdate }) => {
    const fields = node.props.fields || [];

    const handleUpdateField = (fieldId, newFieldData) => {
        const newFields = fields.map(f => f.id === fieldId ? newFieldData : f);
        onUpdate({ fields: newFields });
    };

    const handleAddField = () => {
        const newField = {
            id: `field_${Date.now()}`,
            type: 'text',
            label: 'New Field',
            required: false,
            options: []
        };
        onUpdate({ fields: [...fields, newField] });
    };

    const handleRemoveField = (fieldId) => {
        onUpdate({ fields: fields.filter(f => f.id !== fieldId) });
    };

    return (
        <div className="p-4 space-y-4">
            <h3 className="font-semibold text-lg">Step Fields</h3>
            <div className="space-y-2">
                {fields.map(field => (
                    <FieldEditor 
                        key={field.id}
                        field={field}
                        onUpdate={handleUpdateField}
                        onRemove={handleRemoveField}
                    />
                ))}
            </div>
            <Button variant="outline" className="w-full gap-2" onClick={handleAddField}>
                <PlusCircle className="w-4 h-4" /> Add Field
            </Button>
            <div className="pt-4 border-t">
                 <Label>Completion Message</Label>
                 <Textarea 
                    value={node.props.completion_message || ''}
                    onChange={(e) => onUpdate({ completion_message: e.target.value })}
                 />
            </div>
        </div>
    );
};

export default StepEditor;