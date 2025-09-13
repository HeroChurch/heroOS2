import React from 'react';
import {
  DragDropContext,
  Droppable,
  Draggable
} from '@hello-pangea/dnd';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Trash2, GripVertical } from 'lucide-react';

// A dedicated, stable component for rendering the card.
const DraggableComponentCard = ({ component, renderEditor, onRemove, isDragging, ...props }) => (
    <Card className={`mb-3 bg-white ${isDragging ? 'shadow-lg' : ''}`} {...props}>
        <CardContent className="p-3">
            <div className="flex justify-between items-center mb-2">
                <div className="flex items-center gap-2">
                    <GripVertical className="w-5 h-5 text-slate-400 cursor-grab" />
                    <h4 className="font-semibold capitalize">{component.type}</h4>
                </div>
                <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => onRemove(component.id)}>
                    <Trash2 className="w-4 h-4 text-red-500"/>
                </Button>
            </div>
            {renderEditor(component)}
        </CardContent>
    </Card>
);

export default function ComponentEditorList({ components, setComponents, renderComponentEditor, removeComponent }) {
    const handleDragEnd = (result) => {
        if (!result.destination) return;

        const newComponents = Array.from(components);
        const [reorderedItem] = newComponents.splice(result.source.index, 1);
        newComponents.splice(result.destination.index, 0, reorderedItem);

        setComponents(newComponents);
    };

    return (
        <DragDropContext onDragEnd={handleDragEnd}>
            <Droppable droppableId="components">
                {(provided, snapshot) => (
                    <div
                        {...provided.droppableProps}
                        ref={provided.innerRef}
                        className={snapshot.isDraggingOver ? 'bg-blue-50 rounded-lg p-2' : ''}
                    >
                        {components.map((component, index) => (
                            <Draggable key={component.id} draggableId={String(component.id)} index={index}>
                                {(provided, snapshot) => (
                                    <div
                                        ref={provided.innerRef}
                                        {...provided.draggableProps}
                                        {...provided.dragHandleProps}
                                    >
                                        <DraggableComponentCard
                                            component={component}
                                            renderEditor={renderComponentEditor}
                                            onRemove={removeComponent}
                                            isDragging={snapshot.isDragging}
                                        />
                                    </div>
                                )}
                            </Draggable>
                        ))}
                        {provided.placeholder}
                    </div>
                )}
            </Droppable>
        </DragDropContext>
    );
}