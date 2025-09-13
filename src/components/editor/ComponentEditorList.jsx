import React, { useState } from 'react';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragOverlay,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@hello-pangea/dnd';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Edit3, Trash2, GripVertical } from 'lucide-react';

// A dedicated, stable component for rendering the card.
// It receives all functions as props, which is a more robust pattern.
const DraggableComponentCard = ({ component, renderEditor, onRemove, isOverlay, ...props }) => (
    <Card className="mb-3 bg-white" {...props}>
        <CardContent className="p-3">
            <div className="flex justify-between items-center mb-2">
                <div className="flex items-center gap-2">
                    <GripVertical className="w-5 h-5 text-slate-400 cursor-grab" />
                    <h4 className="font-semibold capitalize">{component.type}</h4>
                </div>
                {!isOverlay && (
                    <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => onRemove(component.id)}>
                        <Trash2 className="w-4 h-4 text-red-500"/>
                    </Button>
                )}
            </div>
            {renderEditor(component)}
        </CardContent>
    </Card>
);

const SortableItem = ({ id, children }) => {
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
    } = useSortable({id: id});

    const style = {
        transform: transform ? `translate3d(${transform.x}px, ${transform.y}px, 0)` : undefined,
        transition,
    };

    return (
        <div ref={setNodeRef} style={style} {...attributes} {...listeners}>
            {children}
        </div>
    );
};

export default function ComponentEditorList({ components, setComponents, renderComponentEditor, removeComponent }) {
    const [activeId, setActiveId] = useState(null);

    const sensors = useSensors(
        useSensor(PointerSensor),
        useSensor(KeyboardSensor, {
            coordinateGetter: sortableKeyboardCoordinates,
        })
    );

    const handleDragStart = (event) => {
        setActiveId(event.active.id);
    };

    const handleDragEnd = (event) => {
        const { active, over } = event;
        if (active.id !== over.id) {
            const oldIndex = components.findIndex(c => String(c.id) === String(active.id));
            const newIndex = components.findIndex(c => String(c.id) === String(over.id));
            
            if (oldIndex === -1 || newIndex === -1) return;

            const newComponents = [...components];
            const [movedItem] = newComponents.splice(oldIndex, 1);
            newComponents.splice(newIndex, 0, movedItem);
            setComponents(newComponents);
        }
        setActiveId(null);
    };
    
    const handleDragCancel = () => {
        setActiveId(null);
    };

    const activeComponent = activeId ? components.find(c => String(c.id) === String(activeId)) : null;

    return (
        <DndContext 
            sensors={sensors} 
            collisionDetection={closestCenter} 
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd} 
            onDragCancel={handleDragCancel}
        >
            <SortableContext items={components.map(c => String(c.id))} strategy={verticalListSortingStrategy}>
                {components.map(component => (
                    <SortableItem key={component.id} id={String(component.id)}>
                       <DraggableComponentCard
                           component={component}
                           renderEditor={renderComponentEditor}
                           onRemove={removeComponent}
                       />
                    </SortableItem>
                ))}
            </SortableContext>
            <DragOverlay>
                {activeComponent ? (
                     <DraggableComponentCard
                         component={activeComponent}
                         renderEditor={renderComponentEditor}
                         isOverlay={true}
                         style={{ cursor: 'grabbing' }}
                     />
                ) : null}
            </DragOverlay>
        </DndContext>
    );
}