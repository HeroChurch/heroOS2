import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Flow, User } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import { ArrowLeft, Save, Loader2, Undo, Redo, Share2, Eye } from 'lucide-react';
import { createPageUrl } from '@/utils';
// Rebuilding with new, stable components
import FlowCanvas from '../components/flows/FlowCanvas';
import SidePanelEditor from '../components/flows/SidePanelEditor';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';

const migrateOldFlow = (oldFlow) => {
    // This function is for migrating legacy data structures if needed.
    // Based on the new prompt, we assume a flow has steps and fields.
    // If the old structure was just a list of fields, we can wrap it in a single step.
    const now = new Date().toISOString();
    return {
        id: oldFlow.id,
        name: oldFlow.name || 'Migrated Flow',
        type: 'form', // or 'flow'
        steps: oldFlow.steps || [{ id: 'step_1', fields: oldFlow.fields || [] }],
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
    const { id: flowId } = useParams();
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
        const initializeBuilder = async () => {
            if (isNew) {
                if (user && user.client_id) {
                    const newFlow = createNewFlow(user.client_id);
                    setFlow(newFlow);
                    setHistory([newFlow]);
                    setHistoryIndex(0);
                    setIsLoading(false);
                }
            } else if (flowId) {
                setIsLoading(true);
                try {
                    const data = await Flow.get(flowId);
                    // For now, we assume data structure is correct. Migration logic can be added here.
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
            }
        };
        
        if (user || !isNew) {
             initializeBuilder();
        }
       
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
        <div className="flows-builder-root flex flex-col h-screen bg-slate-100 relative overflow-hidden">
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
            <div className="flex-grow flex">
                <main className="flex-grow p-8 overflow-auto">
                    {/* This would be replaced by FlowCanvas for 'flow' type */}
                    <div className="max-w-3xl mx-auto bg-white p-8 rounded-lg shadow-md">
                         <h2 className="text-2xl font-bold mb-6">{flow.name}</h2>
                         {flow.steps.map(step => (
                            <div key={step.id} className="border-l-4 border-blue-500 pl-4 mb-8">
                                <h3 className="text-lg font-medium">{step.label || 'Step'}</h3>
                                {step.fields.map(field => (
                                    <div key={field.id} className="my-4 p-4 border rounded-md bg-slate-50">
                                        <p className="font-semibold">{field.label}</p>
                                        <p className="text-sm text-slate-500">Type: {field.inputType}</p>
                                    </div>
                                ))}
                                <Button size="sm" variant="outline" onClick={() => setSelectedStepId(step.id)}>Edit Step</Button>
                            </div>
                         ))}
                          <Button 
                            onClick={() => {
                                const newStepId = `step_${Date.now()}`;
                                updateFlow({
                                    ...flow,
                                    steps: [...flow.steps, { id: newStepId, label: `Step ${flow.steps.length + 1}`, fields: [] }]
                                });
                                setSelectedStepId(newStepId);
                            }}
                          >
                            Add Step
                          </Button>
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