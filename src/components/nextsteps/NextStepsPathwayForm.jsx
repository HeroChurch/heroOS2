
import React, { useState, useEffect } from 'react';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { toast } from 'sonner';
import { NextStepsPathway } from '@/api/entities';
import { Plus, GripVertical, Trash2, Save, Loader2 } from 'lucide-react';

const stepTypes = [
    { value: 'custom', label: 'Custom Step' },
    { value: 'class', label: 'Attend a Class' },
    { value: 'meeting', label: 'Meet with Someone' },
    { value: 'small_group', label: 'Join a Small Group' },
    { value: 'event', label: 'Attend an Event' },
    { value: 'baptism', label: 'Get Baptized' },
    { value: 'reading', label: 'Reading Material' },
    { value: 'video', label: 'Watch a Video' },
    { value: 'survey', label: 'Complete a Form/Survey' },
];

const StepEditor = ({ step, onUpdate, onRemove }) => {
    return (
        <div className="p-4 border rounded-lg bg-slate-50 space-y-3">
            <Input 
                placeholder="Step Title (e.g., 'Attend Welcome Lunch')"
                value={step.title}
                onChange={(e) => onUpdate({ ...step, title: e.target.value })}
            />
             <Select value={step.step_type} onValueChange={(value) => onUpdate({ ...step, step_type: value })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                    {stepTypes.map(st => <SelectItem key={st.value} value={st.value}>{st.label}</SelectItem>)}
                </SelectContent>
            </Select>
            <Textarea 
                placeholder="Step description..."
                value={step.description}
                onChange={(e) => onUpdate({ ...step, description: e.target.value })}
                rows={2}
            />
            <div className="flex justify-end">
                <Button variant="ghost" size="icon" onClick={onRemove}><Trash2 className="w-4 h-4 text-destructive"/></Button>
            </div>
        </div>
    );
};

export default function NextStepsPathwayForm({ isOpen, onClose, pathway, clientId, onSave }) {
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [isActive, setIsActive] = useState(true);
    const [steps, setSteps] = useState([]);
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        if (pathway) {
            setName(pathway.name || '');
            setDescription(pathway.description || '');
            setIsActive(pathway.is_active !== false);
            setSteps(pathway.steps || []);
        } else {
            setName('');
            setDescription('');
            setIsActive(true);
            setSteps([]);
        }
    }, [pathway, isOpen]);

    const addStep = () => {
        const newStep = {
            id: `step_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
            order: steps.length,
            title: '',
            description: '',
            step_type: 'custom',
            is_required: true
        };
        setSteps([...steps, newStep]);
    };

    const updateStep = (index, updatedStep) => {
        const newSteps = [...steps];
        newSteps[index] = updatedStep;
        setSteps(newSteps);
    };

    const removeStep = (index) => {
        setSteps(steps.filter((_, i) => i !== index));
    };

    const onDragEnd = (result) => {
        if (!result.destination) return;
        const newSteps = Array.from(steps);
        const [reorderedItem] = newSteps.splice(result.source.index, 1);
        newSteps.splice(result.destination.index, 0, reorderedItem);
        setSteps(newSteps.map((s, i) => ({ ...s, order: i })));
    };

    const handleSubmit = async () => {
        setIsSaving(true);
        const dataToSave = {
            name,
            description,
            is_active: isActive,
            steps: steps.map((s,i) => ({...s, order: i})), // ensure order is correct
            client_id: clientId
        };

        try {
            if (pathway) {
                await NextStepsPathway.update(pathway.id, dataToSave);
                toast.success("Pathway updated successfully.");
            } else {
                await NextStepsPathway.create(dataToSave);
                toast.success("Pathway created successfully.");
            }
            onSave();
        } catch (error) {
            toast.error("Failed to save pathway.");
        } finally {
            setIsSaving(false);
        }
    };

    if (!isOpen) return null;

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="max-w-2xl">
                <DialogHeader>
                    <DialogTitle>{pathway ? 'Edit Pathway' : 'Create New Pathway'}</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 max-h-[70vh] overflow-y-auto p-4">
                    <div className="space-y-2">
                        <Label htmlFor="name">Pathway Name</Label>
                        <Input id="name" value={name} onChange={e => setName(e.target.value)} />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="description">Description</Label>
                        <Textarea id="description" value={description} onChange={e => setDescription(e.target.value)} />
                    </div>
                     <div className="flex items-center space-x-2">
                        <Switch id="is_active" checked={isActive} onCheckedChange={setIsActive} />
                        <Label htmlFor="is_active">Active and available for enrollment</Label>
                    </div>

                    <h3 className="font-semibold pt-4">Pathway Steps</h3>
                    <DragDropContext onDragEnd={onDragEnd}>
                        <Droppable droppableId="steps">
                            {(provided) => (
                                <div {...provided.droppableProps} ref={provided.innerRef} className="space-y-2">
                                    {steps.map((step, index) => (
                                        <Draggable key={step.id} draggableId={step.id} index={index}>
                                            {(provided) => (
                                                <div ref={provided.innerRef} {...provided.draggableProps} className="flex items-center gap-2">
                                                    <span {...provided.dragHandleProps}><GripVertical className="text-slate-400" /></span>
                                                    <div className="flex-grow">
                                                        <StepEditor step={step} onUpdate={(updated) => updateStep(index, updated)} onRemove={() => removeStep(index)} />
                                                    </div>
                                                </div>
                                            )}
                                        </Draggable>
                                    ))}
                                    {provided.placeholder}
                                </div>
                            )}
                        </Droppable>
                    </DragDropContext>

                    <Button variant="outline" onClick={addStep} className="w-full">
                        <Plus className="w-4 h-4 mr-2" /> Add Step
                    </Button>
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={onClose}>Cancel</Button>
                    <Button onClick={handleSubmit} disabled={isSaving}>
                        {isSaving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                        Save Pathway
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
