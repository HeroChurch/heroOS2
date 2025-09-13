import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { GripVertical, X } from 'lucide-react';
import { Checkbox } from '@/components/ui/checkbox';
import { cn } from '@/lib/utils';

export default function CustomizeDashboardDialog({ open, onOpenChange, availableWidgets, enabledWidgets, onSave }) {
    const [activeWidgets, setActiveWidgets] = useState([]);

    useEffect(() => {
        if (open) {
            const initialActive = enabledWidgets
                .map(id => availableWidgets.find(w => w.id === id))
                .filter(Boolean); // Filter out any undefined if an ID is not found

            setActiveWidgets(initialActive);
        }
    }, [open, enabledWidgets, availableWidgets]);

    const handleDragEnd = (result) => {
        if (!result.destination) {
            return;
        }

        const items = Array.from(activeWidgets);
        const [reorderedItem] = items.splice(result.source.index, 1);
        items.splice(result.destination.index, 0, reorderedItem);

        setActiveWidgets(items);
    };
    
    const handleToggleWidget = (widgetId) => {
        setActiveWidgets(prev => {
            const isCurrentlyActive = prev.some(w => w.id === widgetId);

            if (isCurrentlyActive) {
                return prev.filter(w => w.id !== widgetId);
            } else {
                const widgetToAdd = availableWidgets.find(w => w.id === widgetId);
                return widgetToAdd ? [...prev, widgetToAdd] : prev;
            }
        });
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-2xl">
                <DialogHeader>
                    <DialogTitle>Customize Dashboard</DialogTitle>
                    <DialogDescription>
                        Drag and drop to reorder. Check or uncheck to show or hide widgets.
                    </DialogDescription>
                </DialogHeader>
                <div className="py-4 space-y-4 max-h-[60vh] overflow-y-auto pr-2">
                    <DragDropContext onDragEnd={handleDragEnd}>
                        <Droppable droppableId="dashboard-widgets">
                            {(provided) => (
                                <div {...provided.droppableProps} ref={provided.innerRef} className="space-y-2">
                                    {activeWidgets.length > 0 ? (
                                        activeWidgets.map((widget, index) => (
                                            <Draggable key={widget.id} draggableId={widget.id} index={index}>
                                                {(provided, snapshot) => (
                                                    <div
                                                        ref={provided.innerRef}
                                                        {...provided.draggableProps}
                                                        className={cn("flex items-center justify-between p-3 border rounded-lg bg-slate-50", snapshot.isDragging && "shadow-lg")}
                                                    >
                                                        <div className="flex items-center gap-3">
                                                            <div {...provided.dragHandleProps} className="cursor-grab">
                                                                <GripVertical className="w-5 h-5 text-slate-400" />
                                                            </div>
                                                            <span className="font-medium">{widget.name}</span>
                                                        </div>
                                                        <Button variant="ghost" size="icon" onClick={() => handleToggleWidget(widget.id)}>
                                                            <X className="w-4 h-4 text-slate-500" />
                                                        </Button>
                                                    </div>
                                                )}
                                            </Draggable>
                                        ))
                                    ) : (
                                        <p className="text-sm text-slate-500 text-center py-4">No widgets are currently active. Add some from below!</p>
                                    )}
                                    {provided.placeholder}
                                </div>
                            )}
                        </Droppable>
                    </DragDropContext>

                    <div className="border-t pt-4 mt-6">
                        <h4 className="font-semibold mb-2">Available Widgets</h4>
                        <div className="space-y-2">
                            {availableWidgets
                                .filter(w => !activeWidgets.some(aw => aw.id === w.id))
                                .map(widget => (
                                    <div key={widget.id} className="flex items-center p-3 border rounded-lg bg-white">
                                        <Checkbox
                                            id={`widget-toggle-${widget.id}`}
                                            onCheckedChange={() => handleToggleWidget(widget.id)}
                                        />
                                        <Label htmlFor={`widget-toggle-${widget.id}`} className="ml-3 font-medium cursor-pointer">
                                            {widget.name}
                                        </Label>
                                    </div>
                                ))
                            }
                            {availableWidgets.filter(w => !activeWidgets.some(aw => aw.id === w.id)).length === 0 && (
                                <p className="text-sm text-slate-500 text-center py-4">All available widgets are currently active.</p>
                            )}
                        </div>
                    </div>
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
                    <Button onClick={() => onSave(activeWidgets.map(w => w.id))}>Save Layout</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}