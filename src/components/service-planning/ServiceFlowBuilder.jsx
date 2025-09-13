import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { GripVertical, Trash2, PlusCircle, Edit, Save } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';

const flowElementTypes = [
    { value: 'worship', label: 'Worship' },
    { value: 'prayer', label: 'Prayer' },
    { value: 'sermon', label: 'Sermon' },
    { value: 'offering', label: 'Offering' },
    { value: 'announcement', label: 'Announcement' },
    { value: 'video', label: 'Video' },
    { value: 'special_music', label: 'Special Music' },
    { value: 'communion', label: 'Communion' },
    { value: 'baptism', label: 'Baptism' },
    { value: 'altar_call', label: 'Altar Call' },
    { value: 'break', label: 'Break' },
    { value: 'children_dismissal', label: 'Children Dismissal' },
];

export default function ServiceFlowBuilder({ initialElements = [], onUpdate }) {
    const [elements, setElements] = useState(initialElements);
    const [editingElementId, setEditingElementId] = useState(null);

    const handleOnDragEnd = (result) => {
        if (!result.destination) return;
        const items = Array.from(elements);
        const [reorderedItem] = items.splice(result.source.index, 1);
        items.splice(result.destination.index, 0, reorderedItem);
        const updatedItems = items.map((item, index) => ({ ...item, order: index }));
        setElements(updatedItems);
        onUpdate(updatedItems);
    };

    const addElement = (type) => {
        const newElement = {
            id: uuidv4(),
            type: type,
            title: `New ${flowElementTypes.find(t => t.value === type)?.label || 'Element'}`,
            description: '',
            duration: 5,
            order: elements.length,
        };
        const newElements = [...elements, newElement];
        setElements(newElements);
        onUpdate(newElements);
        setEditingElementId(newElement.id);
    };

    const updateElement = (id, field, value) => {
        const newElements = elements.map(el => {
            if (el.id === id) {
                return { ...el, [field]: value };
            }
            return el;
        });
        setElements(newElements);
        onUpdate(newElements);
    };
    
    const removeElement = (id) => {
        const newElements = elements.filter(el => el.id !== id);
        setElements(newElements);
        onUpdate(newElements);
    };

    const ElementEditor = ({ element }) => (
        <div className="space-y-2 p-4 bg-slate-50 rounded-lg border">
            <Input 
                placeholder="Title"
                value={element.title}
                onChange={(e) => updateElement(element.id, 'title', e.target.value)}
            />
            <Textarea
                placeholder="Description or notes"
                value={element.description}
                onChange={(e) => updateElement(element.id, 'description', e.target.value)}
            />
            <Input
                type="number"
                placeholder="Duration (minutes)"
                value={element.duration}
                onChange={(e) => updateElement(element.id, 'duration', parseInt(e.target.value) || 0)}
            />
            <Button size="sm" onClick={() => setEditingElementId(null)}><Save className="w-4 h-4 mr-2" /> Done</Button>
        </div>
    );

    return (
        <Card>
            <CardHeader>
                <CardTitle>Service Flow</CardTitle>
            </CardHeader>
            <CardContent>
                <DragDropContext onDragEnd={handleOnDragEnd}>
                    <Droppable droppableId="flowElements">
                        {(provided) => (
                            <div {...provided.droppableProps} ref={provided.innerRef} className="space-y-2">
                                {elements.map((element, index) => (
                                    <Draggable key={element.id} draggableId={element.id} index={index}>
                                        {(provided) => (
                                            <div
                                                ref={provided.innerRef}
                                                {...provided.draggableProps}
                                                {...provided.dragHandleProps}
                                                className="p-3 bg-white rounded-md shadow-sm border flex items-start gap-3"
                                            >
                                                <GripVertical className="w-5 h-5 mt-1 text-slate-400" />
                                                <div className="flex-grow">
                                                    {editingElementId === element.id ? (
                                                        <ElementEditor element={element} />
                                                    ) : (
                                                        <>
                                                            <div className="flex justify-between items-center">
                                                                <p className="font-semibold">{element.title}</p>
                                                                <span className="text-sm text-slate-500">{element.duration} min</span>
                                                            </div>
                                                            <p className="text-sm text-slate-600">{flowElementTypes.find(t=>t.value === element.type)?.label}</p>
                                                            {element.description && <p className="text-xs text-slate-500 mt-1">{element.description}</p>}
                                                        </>
                                                    )}
                                                </div>
                                                <div className="flex items-center gap-1">
                                                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setEditingElementId(element.id)}>
                                                        <Edit className="w-4 h-4" />
                                                    </Button>
                                                    <Button variant="ghost" size="icon" className="h-8 w-8 text-red-500 hover:text-red-600" onClick={() => removeElement(element.id)}>
                                                        <Trash2 className="w-4 h-4" />
                                                    </Button>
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
                <div className="mt-4">
                     <Select onValueChange={(value) => addElement(value)}>
                        <SelectTrigger className="w-full md:w-auto">
                            <SelectValue placeholder="Add an element..." />
                        </SelectTrigger>
                        <SelectContent>
                            {flowElementTypes.map(type => (
                                <SelectItem key={type.value} value={type.value}>{type.label}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
            </CardContent>
        </Card>
    );
}