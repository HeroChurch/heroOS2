import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Flow, User } from '@/api/entities';
import { demoFlows } from '@/data/demoFlows';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import { ArrowLeft, Save, Loader2, Undo, Redo, Share2, Eye, PlusCircle, GripVertical, Edit, Trash2, Hash, Type, Mail, Phone, Calendar, FileImage, Star, CheckSquare, Radio } from 'lucide-react';
import { createPageUrl } from '@/utils';
// Rebuilding with new, stable components
import FlowCanvas from '../components/flows/FlowCanvas';
import SidePanelEditor from '../components/flows/SidePanelEditor';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
    DragDropContext,
    Droppable,
    Draggable
} from '@hello-pangea/dnd';

// Helper function to normalize legacy field types
const normalizeFieldType = (type) => {
    // Handle legacy field types
    switch (type) {
        case 'tel': return 'phone';
        default: return type;
    }
};

// Helper function to get field type icons
const getFieldTypeIcon = (type) => {
    const iconProps = { className: "w-4 h-4" };
    const normalizedType = normalizeFieldType(type);
    
    switch (normalizedType) {
        case 'text': return <Type {...iconProps} />;
        case 'email': return <Mail {...iconProps} />;
        case 'phone': return <Phone {...iconProps} />;
        case 'number': return <Hash {...iconProps} />;
        case 'date': return <Calendar {...iconProps} />;
        case 'file': return <FileImage {...iconProps} />;
        case 'choice': return <Radio {...iconProps} />;
        case 'multi-choice': return <CheckSquare {...iconProps} />;
        case 'rating': return <Star {...iconProps} />;
        default: return <Type {...iconProps} />;
    }
};

// Enhanced StepDragList component with drag-and-drop
const StepDragList = ({ steps, onStepsReorder, onStepSelect, onStepRemove, selectedStepId }) => {
    const handleDragEnd = (result) => {
        if (!result.destination) return;

        const newSteps = Array.from(steps);
        const [reorderedItem] = newSteps.splice(result.source.index, 1);
        newSteps.splice(result.destination.index, 0, reorderedItem);

        onStepsReorder(newSteps);
    };

    return (
        <DragDropContext onDragEnd={handleDragEnd}>
            <Droppable droppableId="steps">
                {(provided, snapshot) => (
                    <div
                        {...provided.droppableProps}
                        ref={provided.innerRef}
                        className={`space-y-4 ${snapshot.isDraggingOver ? 'bg-blue-50 rounded-lg p-2' : ''}`}
                    >
                        {steps.map((step, index) => (
                            <Draggable key={step.id} draggableId={String(step.id)} index={index}>
                                {(provided, snapshot) => (
                                    <Card
                                        ref={provided.innerRef}
                                        {...provided.draggableProps}
                                        className={`transition-all duration-200 ${
                                            snapshot.isDragging ? 'shadow-lg scale-105 rotate-1' : 'shadow-sm hover:shadow-md'
                                        } ${selectedStepId === step.id ? 'ring-2 ring-blue-500 border-blue-300' : ''}`}
                                    >
                                        <CardHeader className="pb-3">
                                            <div className="flex items-center justify-between">
                                                <div className="flex items-center gap-3">
                                                    <div {...provided.dragHandleProps} className="cursor-grab hover:cursor-grabbing">
                                                        <GripVertical className="w-5 h-5 text-slate-400" />
                                                    </div>
                                                    <div className="flex items-center gap-2">
                                                        <Badge variant="outline" className="text-xs">
                                                            Step {index + 1}
                                                        </Badge>
                                                        <CardTitle className="text-lg">{step.label || 'Untitled Step'}</CardTitle>
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        onClick={() => onStepSelect(step.id)}
                                                        className="text-blue-600 hover:text-blue-700"
                                                    >
                                                        <Edit className="w-4 h-4 mr-2" />
                                                        Edit
                                                    </Button>
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        onClick={() => onStepRemove(step.id)}
                                                        className="text-red-500 hover:text-red-600"
                                                    >
                                                        <Trash2 className="w-4 h-4" />
                                                    </Button>
                                                </div>
                                            </div>
                                        </CardHeader>
                                        <CardContent className="pt-0">
                                            <div className="space-y-2">
                                                {step.fields?.length > 0 ? (
                                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                                                        {step.fields.map((field) => (
                                                            <div
                                                                key={field.id}
                                                                className="flex items-center gap-2 p-2 bg-slate-50 rounded-md border"
                                                            >
                                                                {getFieldTypeIcon(field.inputType)}
                                                                <span className="text-sm font-medium truncate">{field.label}</span>
                                                                <Badge variant="secondary" className="text-xs ml-auto">
                                                                    {field.inputType}
                                                                </Badge>
                                                            </div>
                                                        ))}
                                                    </div>
                                                ) : (
                                                    <p className="text-slate-500 text-sm italic">No fields added yet</p>
                                                )}
                                                <div className="flex items-center gap-4 text-xs text-slate-600 mt-3">
                                                    <span>{step.fields?.length || 0} field{step.fields?.length !== 1 ? 's' : ''}</span>
                                                </div>
                                            </div>
                                        </CardContent>
                                    </Card>
                                )}
                            </Draggable>
                        ))}
                        {provided.placeholder}
                        {steps.length === 0 && (
                            <Card className="border-dashed border-2 border-slate-300">
                                <CardContent className="flex flex-col items-center justify-center py-8 text-slate-500">
                                    <PlusCircle className="w-12 h-12 mb-3 text-slate-400" />
                                    <p className="text-lg font-medium">No steps yet</p>
                                    <p className="text-sm">Click "Add Step" to get started</p>
                                </CardContent>
                            </Card>
                        )}
                    </div>
                )}
            </Droppable>
        </DragDropContext>
    );
};

const migrateOldFlow = (oldFlow) => {
    // This function is for migrating legacy data structures if needed.
    // Based on the new prompt, we assume a flow has steps and fields.
    // If the old structure was just a list of fields, we can wrap it in a single step.
    const now = new Date().toISOString();
    
    // Normalize field types in migrated flows
    const normalizeFields = (fields) => {
        return fields?.map(field => ({
            ...field,
            inputType: normalizeFieldType(field.inputType)
        })) || [];
    };
    
    const normalizeSteps = (steps) => {
        return steps?.map(step => ({
            ...step,
            fields: normalizeFields(step.fields)
        })) || [];
    };
    
    return {
        id: oldFlow.id,
        name: oldFlow.name || 'Migrated Flow',
        type: 'form', // or 'flow'
        steps: oldFlow.steps 
            ? normalizeSteps(oldFlow.steps)
            : [{ id: 'step_1', fields: normalizeFields(oldFlow.fields) }],
        branding: oldFlow.branding || {},
        client_id: oldFlow.client_id,
    };
};

const createNewFlow = (clientId) => {
    return {
        client_id: clientId,
        name: 'Untitled Flow',
        type: 'form',
        steps: [{
            id: `step_${Date.now()}`,
            label: 'Step 1',
            fields: []
        }],
        branding: {
            primaryColor: '#FFFFFF',
            secondaryColor: '#000000',
            buttonStyle: {
                backgroundColor: '#3B82F6',
                textColor: '#FFFFFF',
                borderRadius: '6px',
            },
        },
    };
};

export default function FlowBuilder() {
    const params = useParams();
    const flowId = params.id || params.flowId || params.slug;
    const isNew = flowId === 'new';
    const navigate = useNavigate();

    const [flow, setFlow] = useState(null);
    const [history, setHistory] = useState([]);
    const [historyIndex, setHistoryIndex] = useState(-1);
    
    const [selectedStepId, setSelectedStepId] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [user, setUser] = useState(null);

    // Load user data first to get client_id for new flows
    useEffect(() => {
        // Use demo user without authentication requirements
        const demoUser = {
            id: 'demo-user',
            name: 'Demo User',
            client_id: 'demo-client'
        };
        setUser(demoUser);
    }, []);

    useEffect(() => {
        console.log('FlowBuilder effect running with flowId:', flowId, 'isNew:', isNew, 'user:', user);
        
        if (!flowId) {
            toast.error('Invalid flow ID');
            setIsLoading(false);
            navigate(createPageUrl('Flows'));
            return;
        }

        if (isNew) {
            if (user && user.client_id) {
                const newFlow = createNewFlow(user.client_id);
                setFlow(newFlow);
                setHistory([newFlow]);
                setHistoryIndex(0);
                setIsLoading(false);
            }
            return;
        }

        // Try demo data first for faster loading
        const demoFlow = demoFlows.find(flow => flow.id === flowId);
        if (demoFlow) {
            console.log('Loading demo flow:', demoFlow.name);
            setFlow(demoFlow);
            setHistory([demoFlow]);
            setHistoryIndex(0);
            if (demoFlow.steps && demoFlow.steps.length > 0) {
                setSelectedStepId(demoFlow.steps[0].id);
            }
            setIsLoading(false);
            return;
        }

        // Fallback to API if no demo flow found
        (async () => {
            try {
                setIsLoading(true);
                const data = await Flow.get(flowId);
                setFlow(data);
                setHistory([data]);
                setHistoryIndex(0);
                if (data.steps && data.steps.length > 0) {
                    setSelectedStepId(data.steps[0].id);
                }
            } catch (error) {
                toast.error('Failed to load flow.');
                navigate(createPageUrl('Flows'));
            } finally {
                setIsLoading(false);
            }
        })();
       
    }, [flowId, isNew, navigate, user]);

    const updateFlow = useCallback((newFlowData, skipHistory = false) => {
        setFlow(newFlowData);
        if (!skipHistory) {
            const newHistory = history.slice(0, historyIndex + 1);
            newHistory.push(newFlowData);
            setHistory(newHistory);
            setHistoryIndex(newHistory.length - 1);
        }
    }, [history, historyIndex]);

    const handleSave = async () => {
        if (!flow) return;
        setIsSaving(true);
        try {
            let savedFlow;
            const flowDataToSave = { ...flow };
            
            if (isNew || !flow.id) {
                // Remove temporary ID if it exists before creating
                delete flowDataToSave.id;
                savedFlow = await Flow.create(flowDataToSave);
                toast.success('Flow created successfully!');
                navigate(createPageUrl(`FlowBuilder/${savedFlow.id}`), { replace: true });
            } else {
                savedFlow = await Flow.update(flow.id, flowDataToSave);
                toast.success('Flow updated successfully!');
            }
            updateFlow(savedFlow, true); // Update state with data from DB, don't create new history entry
        } catch (error) {
            toast.error('Failed to save flow.');
            console.error(error);
        } finally {
            setIsSaving(false);
        }
    };

    const handleUndo = () => {
        if (historyIndex > 0) {
            setHistoryIndex(historyIndex - 1);
            setFlow(history[historyIndex - 1]);
        }
    };

    const handleRedo = () => {
        if (historyIndex < history.length - 1) {
            setHistoryIndex(historyIndex + 1);
            setFlow(history[historyIndex + 1]);
        }
    };

    const selectedStep = useMemo(() => {
        return flow?.steps?.find(s => s.id === selectedStepId);
    }, [flow, selectedStepId]);

    if (isLoading || !flow) {
        return (
            <div className="flex items-center justify-center h-screen">
                <Loader2 className="w-12 h-12 animate-spin text-blue-600" />
            </div>
        );
    }
    
    // This is a simplified builder for forms, matching the new model.
    // A node-based canvas would replace the main content area for 'flow' type.
    return (
        <div className="flows-builder-root flex flex-col h-screen bg-slate-100 relative">
            <header className="bg-white border-b p-3 flex items-center justify-between gap-4 flex-shrink-0">
                 <div className="flex items-center gap-2">
                    <Button variant="ghost" size="icon" asChild>
                        <Link to={createPageUrl('Flows')}><ArrowLeft className="w-5 h-5" /></Link>
                    </Button>
                    <Input 
                        value={flow.name}
                        onChange={(e) => updateFlow({ ...flow, name: e.target.value })}
                        className="text-lg font-semibold border-none shadow-none focus-visible:ring-0"
                    />
                </div>
                 <div className="flex items-center gap-2">
                    <Button variant="ghost" size="icon" onClick={handleUndo} disabled={historyIndex <= 0}><Undo className="w-5 h-5" /></Button>
                    <Button variant="ghost" size="icon" onClick={handleRedo} disabled={historyIndex >= history.length - 1}><Redo className="w-5 h-5" /></Button>
                    <Button variant="outline" size="sm" asChild>
                        <a href={createPageUrl(`PublicFlow?id=${flow.id}`)} target="_blank" rel="noopener noreferrer">
                            <Eye className="w-4 h-4 mr-2" /> Preview
                        </a>
                    </Button>
                    <Button onClick={handleSave} disabled={isSaving}>
                        {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                        Save
                    </Button>
                 </div>
            </header>
            <div className="flex-grow flex min-h-0">
                <main className={`${selectedStep ? 'flex-1' : 'flex-grow'} p-8 overflow-y-auto bg-slate-50 h-full`}>
                    <div className="max-w-4xl mx-auto min-h-full">
                        <div className="mb-6 flex justify-between items-center">
                            <div>
                                <h2 className="text-2xl font-bold text-slate-900">{flow.name}</h2>
                                <p className="text-slate-600 mt-1">{flow.steps.length} step{flow.steps.length !== 1 ? 's' : ''} configured</p>
                            </div>
                            <Button 
                                onClick={() => {
                                    const newStepId = `step_${Date.now()}`;
                                    updateFlow({
                                        ...flow,
                                        steps: [...flow.steps, { id: newStepId, label: `Step ${flow.steps.length + 1}`, fields: [] }]
                                    });
                                    setSelectedStepId(newStepId);
                                }}
                                className="bg-blue-600 hover:bg-blue-700"
                            >
                                <PlusCircle className="w-4 h-4 mr-2" />
                                Add Step
                            </Button>
                        </div>
                        <div className="pb-8">
                            <StepDragList 
                                steps={flow.steps}
                                onStepsReorder={(newSteps) => updateFlow({ ...flow, steps: newSteps })}
                                onStepSelect={setSelectedStepId}
                                onStepRemove={(stepId) => {
                                    const newSteps = flow.steps.filter(s => s.id !== stepId);
                                    updateFlow({ ...flow, steps: newSteps });
                                    if (selectedStepId === stepId) {
                                        setSelectedStepId(null);
                                    }
                                }}
                                selectedStepId={selectedStepId}
                            />
                        </div>
                    </div>
                </main>
                {selectedStep && (
                     <SidePanelEditor
                        step={selectedStep}
                        flow={flow}
                        updateFlow={updateFlow}
                        onClose={() => setSelectedStepId(null)}
                    />
                )}
            </div>
        </div>
    );
}