
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Automation } from '@/api/entities';
import { AutomationEnrollment } from '@/api/entities';
import { AutomationExecutionLog } from '@/api/entities';
import { AutomationTriggerDefinition } from '@/api/entities';
import { AutomationActionDefinition } from '@/api/entities';
import { User } from '@/api/entities';
import { Client } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { toast } from 'sonner';
import { ArrowLeft, Plus, Save, Zap, PlayCircle, X, ArrowDown, Loader2, TestTube, Edit, GitBranch, Clock, AlertTriangle, History, Bot } from 'lucide-react';
import { createPageUrl } from '@/utils';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogClose } from '@/components/ui/dialog';
import EmailBuilder from '../components/email-builder/EmailBuilder';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { format } from 'date-fns';
import { InvokeLLM } from '@/api/integrations';

const requiredActionDefs = [
    // Logic & Flow
    {
        "name": "If / Else",
        "description": "Branch your workflow based on specific conditions.",
        "category": "Logic & Flow",
        "config_schema": { "type": "object", "properties": { "condition_property": { "type": "string", "description": "Contact Property" }, "condition_operator": { "type": "string", "enum": ["equals", "contains", "is_not"] }, "condition_value": { "type": "string", "description": "Value" } } }
    },
    { "name": "Wait", "description": "Pause the workflow for a specific amount of time or until a date.", "category": "Logic & Flow", "config_schema": { "type": "object", "properties": { "wait_duration": { "type": "number", "description": "Duration" }, "wait_unit": { "type": "string", "enum": ["minutes", "hours", "days", "weeks"], "default": "days" } } } },
    { "name": "Goal Event", "description": "End automation for a contact when a specific goal is met.", "category": "Logic & Flow" },
    { "name": "Split", "description": "A/B test different branches of your automation.", "category": "Logic & Flow" },
    { "name": "Go To", "description": "Jump to another step in the workflow.", "category": "Logic & Flow" },
    {
        "name": "Add To Workflow",
        "description": "Enroll contact in a different automation workflow.",
        "category": "Logic & Flow",
        "config_schema": { "type": "object", "properties": { "workflow_id": { "type": "string", "description": "Workflow" } } }
    },
    { "name": "Remove From Workflow", "description": "Unenroll contact from another workflow.", "category": "Logic & Flow" },
    { "name": "Drip", "description": "Release content over time. (Same as Wait)", "category": "Logic & Flow" },

    // Communication
    { "name": "Send Email", "description": "Send an email to the contact.", "category": "Communication" },
    { "name": "Send SMS", "description": "Send an SMS message to the contact.", "category": "Communication" },
    { "name": "Send Internal Notification", "description": "Notify a staff member or team.", "category": "Communication", "config_schema": { "type": "object", "properties": { "user_id": { "type": "string", "description": "User to notify" }, "message": { "type": "string" } } } },
    { "name": "Send Review Request", "description": "Ask for a review on a platform like Google.", "category": "Communication", "config_schema": { "type": "object", "properties": { "platform": { "type": "string", "enum": ["google", "facebook", "yelp"], "description": "Platform" } } } },
    { "name": "Slack", "description": "Send a message to a Slack channel.", "category": "Communication", "meta": { "requires_integration": "slack" }, "config_schema": { "type": "object", "properties": { "channel": { "type": "string", "description": "#channel or @user" }, "message": { "type": "string" } } } },
    { "name": "Call", "description": "Initiate an automated call.", "category": "Communication" },
    { "name": "Voicemail", "description": "Send a pre-recorded voicemail.", "category": "Communication" },
    { "name": "Messenger", "description": "Send a Facebook Messenger message.", "category": "Communication", "meta": { "requires_integration": "facebook" } },
    { "name": "Instagram DM", "description": "Send an Instagram Direct Message.", "category": "Communication", "meta": { "requires_integration": "instagram" } },
    { "name": "GMB Messaging", "description": "Send a message via Google Business Profile.", "category": "Communication", "meta": { "requires_integration": "google_my_business" } },
    { "name": "WhatsApp", "description": "Send a WhatsApp message.", "category": "Communication", "meta": { "requires_integration": "whatsapp" } },
    { "name": "WhatsApp Media", "description": "Send a WhatsApp message with media.", "category": "Communication", "meta": { "requires_integration": "whatsapp" } },
    { "name": "WhatsApp Interactive Messages", "description": "Send interactive messages via WhatsApp.", "category": "Communication", "meta": { "requires_integration": "whatsapp" } },
    
    // CRM
    { "name": "Create Contact", "description": "Create a new contact in the system.", "category": "CRM" },
    { "name": "Find Contact", "description": "Find an existing contact.", "category": "CRM" },
    { "name": "Update Contact Field", "description": "Update a specific field on a contact's record.", "category": "CRM", "config_schema": { "type": "object", "properties": { "field_name": { "type": "string" }, "new_value": { "type": "string" } } } },
    { "name": "Add Contact Tag", "description": "Add a tag to a contact.", "category": "CRM", "config_schema": { "type": "object", "properties": { "tag": { "type": "string" } } } },
    { "name": "Remove Contact Tag", "description": "Remove a tag from a contact.", "category": "CRM", "config_schema": { "type": "object", "properties": { "tag": { "type": "string" } } } },
    { "name": "Assign to User", "description": "Assign a contact to a staff member.", "category": "CRM" },
    { "name": "Remove Assigned User", "description": "Unassign a contact from a staff member.", "category": "CRM" },
    { "name": "Enable/Disable DND", "description": "Change Do Not Disturb status for a contact.", "category": "CRM" },
    { "name": "Add to Notes", "description": "Add a note to a contact's record.", "category": "CRM" },
    { "name": "Copy Contact", "description": "Duplicate a contact record.", "category": "CRM" },
    { "name": "Edit Conversation", "description": "Modify a conversation (e.g., add tags, archive).", "category": "CRM" },
    { "name": "Add Task", "description": "Create a task related to a contact.", "category": "CRM" },
    { "name": "Delete Contact", "description": "Permanently delete a contact.", "category": "CRM" },
    { "name": "Modify Contact Engagement Score", "description": "Adjust a contact's engagement score.", "category": "CRM" },
    { "name": "Add Contact Followers", "description": "Add followers to a contact record.", "category": "CRM" },
    { "name": "Remove Contact Followers", "description": "Remove followers from a contact record.", "category": "CRM" },
    
    // Data & Formatting
    { "name": "Update Custom Value", "description": "Update a field on a contact's profile.", "category": "Data & Formatting" },
    { "name": "Date/Time Formatter", "description": "Change the format of a date or time value.", "category": "Data & Formatting" },
    { "name": "Number Formatter", "description": "Change the format of a number (e.g., currency, decimals).", "category": "Data & Formatting" },
    { "name": "Math Operation", "description": "Perform calculations on number values.", "category": "Data & Formatting" },
    { "name": "Text Formatter", "description": "Modify text (e.g., capitalize, trim).", "category": "Data & Formatting" },
    { "name": "Array Functions", "description": "Perform operations on lists of items.", "category": "Data & Formatting" },
    { "name": "Set Event Start Date", "description": "Set a specific date/time for use in other steps.", "category": "Data & Formatting" },
    
    // Scheduling
    { "name": "Book Appointment", "description": "Schedule an appointment for the contact.", "category": "Scheduling" },
    { "name": "Log External Call", "description": "Log a call that happened outside the system.", "category": "Scheduling" },

    // Social Media
    { "name": "Reply In Comments", "description": "Post a reply to a social media comment.", "category": "Social Media", "meta": { "requires_integration": "facebook" } },
    { "name": "Facebook Interactive Messenger", "description": "Send an interactive message via Facebook Messenger.", "category": "Social Media", "meta": { "requires_integration": "facebook" } },
    { "name": "Instagram Interactive Messenger", "description": "Send an interactive message via Instagram.", "category": "Social Media", "meta": { "requires_integration": "instagram" } },

    // AI
    { "name": "Conversation AI", "description": "Engage the contact with an AI bot.", "category": "AI" },
    { "name": "Appointment Booking Conversation AI Bot", "description": "Use an AI bot to book an appointment.", "category": "AI" },
    { "name": "Update Conversation AI Bot and Status", "description": "Change the AI bot or its status in a conversation.", "category": "AI" },
    
    // Advanced
    { "name": "Custom Code", "description": "Execute a custom JavaScript snippet (Advanced).", "category": "Advanced" },
    { "name": "Manual Action To SMS", "description": "Create a manual task to send an SMS.", "category": "Advanced" },
    { "name": "Manual Action To Call", "description": "Create a manual task to make a call.", "category": "Advanced" }
];

const automationCreationSchema = {
    type: "object",
    properties: {
        name: { type: "string", description: "A short, descriptive name for the automation workflow." },
        triggers: {
            type: "array",
            description: "The list of triggers that start this workflow. Usually just one.",
            items: {
                type: "object",
                properties: {
                    name: { type: "string", description: "The exact name of the trigger definition. Must be one of the provided trigger names." },
                    config: { type: "object", description: "Configuration for the trigger, if any." }
                },
                required: ["name"]
            }
        },
        actions: {
            type: "array",
            description: "The sequence of actions to perform.",
            items: {
                type: "object",
                properties: {
                    name: { type: "string", description: "The exact name of the action definition. Must be one of the provided action names." },
                    config: { type: "object", description: "Configuration for the action. For 'Wait', it would be {'wait_duration': 1, 'wait_unit': 'days'}." },
                    yes_branch: { type: "array", items: { "$ref": "#/properties/actions/items" }, description: "Actions for the 'YES' path of an If/Else." },
                    no_branch: { type: "array", items: { "$ref": "#/properties/actions/items" }, description: "Actions for the 'NO' path of an If/Else." }
                },
                required: ["name"]
            }
        }
    },
    required: ["name", "triggers", "actions"]
};


const createUniqueId = (prefix) => `${prefix}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

// Helper for deep immutable updates
const updateStateByPath = (state, path, valueOrFn) => {
    if (path.length === 0) {
        return typeof valueOrFn === 'function' ? valueOrFn(state) : valueOrFn;
    }

    const [key, ...restPath] = path;
    const keyAsIndex = parseInt(key, 10);

    if (Array.isArray(state) && !isNaN(keyAsIndex)) {
        const newState = [...state];
        newState[keyAsIndex] = updateStateByPath(newState[keyAsIndex], restPath, valueOrFn);
        return newState;
    }

    if (typeof state === 'object' && state !== null) {
        const newState = { ...state };
        newState[key] = updateStateByPath(newState[key], restPath, valueOrFn);
        return newState;
    }
    
    return state;
};

const defaultSettings = {
    allow_reentry: false,
    allow_multiple: false,
    stop_on_response: true,
    timezone: 'account',
    time_window_enabled: false,
    time_window_start: '09:00',
    time_window_end: '17:00',
    sender_name: '',
    sender_email: '',
    sender_phone: '',
    mark_conversations_as_read: true
};

export default function AutomationBuilderPage() {
    const { id: automationIdFromUrl } = useParams();
    const navigate = useNavigate();
    const automationId = automationIdFromUrl === 'new' ? null : automationIdFromUrl;

    const [automation, setAutomation] = useState({ name: '', triggers: [], actions: [], is_active: false, mode: 'test', settings: defaultSettings });
    const [triggerDefs, setTriggerDefs] = useState([]);
    const [actionDefs, setActionDefs] = useState([]);
    const [allAutomations, setAllAutomations] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [client, setClient] = useState(null);

    const groupedActionDefs = useMemo(() => {
        return actionDefs.reduce((acc, def) => {
            (acc[def.category] = acc[def.category] || []).push(def);
            return acc;
        }, {});
    }, [actionDefs]);

    useEffect(() => {
        const loadInitialData = async () => {
            setIsLoading(true);
            try {
                const user = await User.me();
                const [triggers, existingActions, clientData, automationsList] = await Promise.all([
                    AutomationTriggerDefinition.list(),
                    AutomationActionDefinition.list(),
                    user.client_id ? Client.get(user.client_id) : Promise.resolve(null),
                    user.client_id ? Automation.filter({ client_id: user.client_id }) : Promise.resolve([])
                ]);
                setClient(clientData);
                setAllAutomations(automationsList);

                const existingActionNames = new Set(existingActions.map(a => a.name));
                const allRequiredActions = [...requiredActionDefs];
                const missingActions = allRequiredActions.filter(ra => !existingActionNames.has(ra.name));

                let allActions = [...existingActions];
                if (missingActions.length > 0) {
                    console.log(`Found ${missingActions.length} missing action definitions. Attempting to create them...`);
                    try {
                        const createdActions = await AutomationActionDefinition.bulkCreate(missingActions);
                        allActions = [...existingActions, ...createdActions];
                        toast.success(`Added ${createdActions.length} new automation actions.`);
                    } catch (e) {
                         toast.error(`Failed to create missing actions: ${e.message}. Trying one by one.`);
                         console.error("Failed to bulk create actions, trying one by one.", e);
                         for (const actionDef of missingActions) {
                             try {
                                 const newAction = await AutomationActionDefinition.create(actionDef);
                                 allActions.push(newAction);
                             } catch (singleError) {
                                 console.error(`Failed to create action '${actionDef.name}':`, singleError);
                                 toast.error(`Failed to create action '${actionDef.name}'.`);
                             }
                         }
                    }
                }
                
                setActionDefs(allActions.sort((a,b) => a.name.localeCompare(b.name)));
                setTriggerDefs(triggers);

                if (automationId) {
                    const existingAutomation = await Automation.get(automationId);
                    let migrated = { 
                        ...existingAutomation, 
                        actions: existingAutomation.actions || [], 
                        settings: { ...defaultSettings, ...(existingAutomation.settings || {}) } 
                    };
                    
                    if (existingAutomation.trigger_definition_id && !existingAutomation.triggers) {
                        migrated.triggers = [{
                            id: createUniqueId('trigger'),
                            trigger_definition_id: existingAutomation.trigger_definition_id,
                            config: existingAutomation.trigger_config || {}
                        }];
                        delete migrated.trigger_definition_id;
                        delete migrated.trigger_config;
                    }
                    if (!migrated.mode) migrated.mode = 'live';

                    setAutomation(migrated);
                } else {
                    setAutomation({ name: '', triggers: [{ id: createUniqueId('trigger'), trigger_definition_id: null, config: {} }], actions: [], is_active: false, mode: 'test', settings: defaultSettings });
                }
            } catch (error) {
                toast.error("Failed to load automation data.");
                console.error(error);
            } finally {
                setIsLoading(false);
            }
        };
        loadInitialData();
    }, [automationId]);

    const handleAddTrigger = () => {
        setAutomation(prev => ({
            ...prev,
            triggers: [...prev.triggers, { id: createUniqueId('trigger'), trigger_definition_id: null, config: {} }]
        }));
    };

    const handleRemoveTrigger = (triggerId) => {
        setAutomation(prev => ({
            ...prev,
            triggers: prev.triggers.filter(t => t.id !== triggerId)
        }));
    };

    const handleTriggerChange = (triggerId, field, value) => {
        setAutomation(prev => ({
            ...prev,
            triggers: prev.triggers.map(t => {
                if (t.id === triggerId) {
                    const newTrigger = { ...t, [field]: value };
                    if (field === 'trigger_definition_id') {
                        newTrigger.config = {};
                    }
                    return newTrigger;
                }
                return t;
            })
        }));
    };
    
    const handleAutomationChange = (field, value, isSetting = false) => {
        if (isSetting) {
            setAutomation(prev => ({
                ...prev,
                settings: { ...prev.settings, [field]: value }
            }));
        } else {
            setAutomation(prev => ({ ...prev, [field]: value }));
        }
    };
    
    const updateActionAtPath = (path, valueOrFn) => {
        setAutomation(prev => ({
            ...prev,
            actions: updateStateByPath(prev.actions, path, valueOrFn)
        }));
    };
    
    const handleSave = async () => {
        setIsSaving(true);
        if (!automation.name || automation.triggers.length === 0 || !automation.triggers.every(t => t.trigger_definition_id)) {
            toast.error("Please provide a name and select a definition for all triggers.");
            setIsSaving(false);
            return;
        }

        try {
            const user = await User.me();
            const payload = { ...automation, client_id: user.client_id };
            if (automationId) {
                await Automation.update(automationId, payload);
            } else {
                const newAutomation = await Automation.create(payload);
                navigate(createPageUrl(`FlowBuilder/${newAutomation.id}`), { replace: true });
            }
            toast.success("Automation saved successfully!");
        } catch (error) {
            toast.error(`Failed to save automation: ${error.message || 'Unknown error'}`);
        } finally {
            setIsSaving(false);
        }
    };
    
    const handleTestRun = () => {
        toast.info(`Simulating run for "${automation.name}"...`);
        const testAction = (action, index) => {
            const actionDef = actionDefs.find(def => def.id === action.action_definition_id);
            setTimeout(() => {
                toast.success(`Step ${index + 1}: Would run action "${actionDef?.name || 'Unknown Action'}"`);
            }, (index + 1) * 1000);
        };
        automation.actions.forEach(testAction);
    };

    if (isLoading) {
        return <div className="flex justify-center items-center h-screen"><Loader2 className="w-8 h-8 animate-spin" /></div>;
    }

    return (
        <div className="p-6 h-full flex flex-col bg-slate-50">
            <header className="flex justify-between items-center mb-6 bg-white p-4 rounded-lg border">
                <div className="flex items-center gap-4">
                    <Link to={createPageUrl('Automations')}><Button variant="outline" className="gap-2"><ArrowLeft className="w-4 h-4" /> Back</Button></Link>
                    <Input value={automation.name} onChange={(e) => handleAutomationChange('name', e.target.value)} className="text-2xl font-bold p-2 h-auto w-fit border-0 focus-visible:ring-0" placeholder="Untitled Automation" />
                </div>
                <div className="flex items-center gap-6">
                     <AIBuilderDialog
                        triggerDefs={triggerDefs}
                        actionDefs={actionDefs}
                        onGenerated={(generatedData) => {
                            setAutomation(prev => ({
                                ...prev,
                                name: generatedData.name,
                                triggers: generatedData.triggers,
                                actions: generatedData.actions,
                            }));
                            toast.success("AI has built your workflow! Review and save.");
                        }}
                    />
                    <div className="flex items-center gap-2">
                        <Label htmlFor="mode">Mode:</Label>
                        <Switch id="mode" checked={automation.mode === 'live'} onCheckedChange={(checked) => handleAutomationChange('mode', checked ? 'live' : 'test')} />
                        <span className={`font-medium ${automation.mode === 'live' ? 'text-green-600' : 'text-amber-600'}`}>{automation.mode === 'live' ? 'Live' : 'Test'}</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <Label htmlFor="is_active">Status:</Label>
                        <Switch id="is_active" checked={automation.is_active} onCheckedChange={(checked) => handleAutomationChange('is_active', checked)} />
                        <span className={automation.is_active ? 'text-green-600' : 'text-slate-500'}>{automation.is_active ? 'Active' : 'Inactive'}</span>
                    </div>
                    <Button variant="outline" onClick={handleTestRun} className="gap-2"><TestTube className="w-4 h-4"/> Run Test</Button>
                    <Button onClick={handleSave} disabled={isSaving}>
                        {isSaving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
                        Save
                    </Button>
                </div>
            </header>

            <Tabs defaultValue="builder" className="flex-1 flex flex-col">
                <TabsList className="grid w-full grid-cols-4">
                    <TabsTrigger value="builder">Builder</TabsTrigger>
                    <TabsTrigger value="settings">Settings</TabsTrigger>
                    <TabsTrigger value="history">Enrollment History</TabsTrigger>
                    <TabsTrigger value="logs">Execution Logs</TabsTrigger>
                </TabsList>
                <TabsContent value="builder" className="mt-4 flex-1 overflow-auto">
                    <div className="max-w-4xl mx-auto space-y-4 pb-20">
                        <Card className="shadow-sm">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2 text-xl"><Zap className="w-6 h-6 text-blue-600" /> When ANY of these happen... (Triggers)</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                {automation.triggers.map((trigger) => {
                                    const selectedTriggerDef = triggerDefs.find(t => t.id === trigger.trigger_definition_id);
                                    return (
                                        <div key={trigger.id} className="p-4 border rounded-lg space-y-4 relative bg-white">
                                            <Button variant="ghost" size="icon" className="absolute top-2 right-2 text-slate-400 hover:text-red-500" onClick={() => handleRemoveTrigger(trigger.id)}><X className="w-4 h-4" /></Button>
                                            <Select onValueChange={(value) => handleTriggerChange(trigger.id, 'trigger_definition_id', value)} value={trigger.trigger_definition_id || ''}>
                                                <SelectTrigger><SelectValue placeholder="Select a trigger" /></SelectTrigger>
                                                <SelectContent><div className="max-h-60 overflow-y-auto">{triggerDefs.map(tDef => (<SelectItem key={tDef.id} value={tDef.id}>{tDef.name}</SelectItem>))}</div></SelectContent>
                                            </Select>
                                            {selectedTriggerDef?.config_schema?.properties && Object.entries(selectedTriggerDef.config_schema.properties).map(([key, prop]) => (
                                                <div key={key} className="space-y-2">
                                                    <Label>{prop.description || key}</Label>
                                                    <Input value={trigger.config[key] || ''} onChange={(e) => handleTriggerChange(trigger.id, 'config', { ...trigger.config, [key]: e.target.value })} placeholder={`Enter ${prop.description || key}`} />
                                                </div>
                                            ))}
                                        </div>
                                    );
                                })}
                                <Button variant="outline" onClick={handleAddTrigger} className="w-full bg-white"><Plus className="w-4 h-4 mr-2" /> Add Trigger</Button>
                            </CardContent>
                        </Card>

                        <ActionBranch 
                            actions={automation.actions}
                            actionDefs={actionDefs}
                            groupedActionDefs={groupedActionDefs}
                            path={[]}
                            updateActionAtPath={updateActionAtPath}
                            client={client}
                            allAutomations={allAutomations}
                            currentAutomationId={automationId}
                        />
                    </div>
                </TabsContent>
                <TabsContent value="settings" className="mt-4 flex-1 overflow-auto">
                    <SettingsTab settings={automation.settings} onSettingChange={handleAutomationChange} />
                </TabsContent>
                <TabsContent value="history" className="mt-4 flex-1 overflow-auto">
                    <EnrollmentHistoryTab automationId={automationId} />
                </TabsContent>
                <TabsContent value="logs" className="mt-4 flex-1 overflow-auto">
                    <ExecutionLogsTab automationId={automationId} />
                </TabsContent>
            </Tabs>
        </div>
    );
}

const ActionBranch = ({ actions, path, updateActionAtPath, actionDefs, groupedActionDefs, client, allAutomations, currentAutomationId }) => {
    
    const handleAddAction = () => {
        const newAction = { id: createUniqueId('action'), action_definition_id: null, config: {} };
        updateActionAtPath(path, currentActions => [...(currentActions || []), newAction]);
    };

    const handleRemoveAction = (index) => {
        updateActionAtPath(path, currentActions => currentActions.filter((_, i) => i !== index));
    };

    return (
        <div className="space-y-4">
            <div className="text-center w-full"><ArrowDown className="w-6 h-6 text-slate-300 inline-block" /></div>

            {(actions || []).map((action, index) => (
                <ActionCard
                    key={action.id}
                    action={action}
                    path={[...path, index]}
                    updateActionAtPath={updateActionAtPath}
                    onRemove={() => handleRemoveAction(index)}
                    actionDefs={actionDefs}
                    groupedActionDefs={groupedActionDefs}
                    client={client}
                    allAutomations={allAutomations}
                    currentAutomationId={currentAutomationId}
                />
            ))}
            <div className="text-center">
                <Button variant="outline" size="sm" onClick={handleAddAction} className="bg-white rounded-full z-10 relative">
                    <Plus className="w-4 h-4"/>
                </Button>
            </div>
        </div>
    );
};

const AIBuilderDialog = ({ triggerDefs, actionDefs, onGenerated }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [prompt, setPrompt] = useState('');
    const [isGenerating, setIsGenerating] = useState(false);

    const handleGenerate = async () => {
        if (!prompt.trim()) {
            toast.error("Please describe the automation you want to build.");
            return;
        }
        setIsGenerating(true);

        const availableTriggers = triggerDefs.map(t => t.name).join(', ');
        const availableActions = actionDefs.map(a => a.name).join(', ');
        const triggerMap = new Map(triggerDefs.map(def => [def.name, def.id]));
        const actionMap = new Map(actionDefs.map(def => [def.name, def.id]));

        const systemPrompt = `You are an expert in church ministry automation. Based on the user's request, create a complete automation workflow object that conforms to the provided JSON schema. Ensure trigger and action names match the available options exactly. For actions like 'Send Email' or 'Send SMS', create some appropriate sample content for the subject and message in the config.

User Request: "${prompt}"

Available Triggers: ${availableTriggers}
Available Actions: ${availableActions}`;

        try {
            const result = await InvokeLLM({
                prompt: systemPrompt,
                response_json_schema: automationCreationSchema
            });

            if (!result || !result.triggers || !result.actions) {
                 throw new Error("AI returned an invalid structure or missing triggers/actions.");
            }

            const buildPayloadActions = (actions) => {
                if (!actions) return [];
                return actions.map(a => {
                    const actionDefinitionId = actionMap.get(a.name);
                    if (!actionDefinitionId) {
                        console.warn(`Action definition not found for AI generated action: ${a.name}`);
                        return null;
                    }

                    const newAction = {
                        id: createUniqueId('action'),
                        action_definition_id: actionDefinitionId,
                        config: a.config || {}
                    };
                    if (a.name === 'If / Else') {
                        newAction.yes_branch = buildPayloadActions(a.yes_branch);
                        newAction.no_branch = buildPayloadActions(a.no_branch);
                    }
                    return newAction;
                }).filter(a => a !== null);
            };

            const payload = {
                name: result.name,
                triggers: result.triggers.map(t => {
                    const triggerDef = triggerMap.get(t.name);
                    if (!triggerDef) {
                        console.warn(`Trigger definition not found for AI generated trigger: ${t.name}`);
                        return null;
                    }
                    return {
                        id: createUniqueId('trigger'),
                        trigger_definition_id: triggerDef,
                        config: t.config || {}
                    };
                }).filter(t => t !== null),
                actions: buildPayloadActions(result.actions)
            };

            if (payload.triggers.length === 0 && result.triggers.length > 0) {
                throw new Error("AI generated triggers could not be mapped to existing definitions.");
            }
            if (payload.actions.length === 0 && result.actions.length > 0) {
                throw new Error("AI generated actions could not be mapped to existing definitions.");
            }
            
            onGenerated(payload);
            setIsOpen(false);
            setPrompt('');

        } catch (error) {
            console.error("AI Automation generation failed:", error);
            toast.error("Failed to generate automation. Please try a different prompt or simplify your request.");
        } finally {
            setIsGenerating(false);
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
                <Button variant="outline" className="gap-2"><Bot className="w-4 h-4 text-blue-600"/> Build with AI</Button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Build Automation with AI</DialogTitle>
                </DialogHeader>
                <div className="py-4 space-y-4">
                    <Label htmlFor="ai-prompt">Describe the workflow you want to create:</Label>
                    <Textarea
                        id="ai-prompt"
                        placeholder="e.g., 'When a new visitor signs up, wait 1 day, then send a welcome email. After 3 more days, send a follow-up text message.'"
                        value={prompt}
                        onChange={e => setPrompt(e.target.value)}
                        rows={4}
                        disabled={isGenerating}
                    />
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={() => setIsOpen(false)}>Cancel</Button>
                    <Button onClick={handleGenerate} disabled={isGenerating}>
                        {isGenerating ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Zap className="w-4 h-4 mr-2" />}
                        Generate
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}

const ActionCard = ({ action, path, onRemove, updateActionAtPath, actionDefs, groupedActionDefs, client, allAutomations, currentAutomationId }) => {
    
    const selectedActionDef = actionDefs.find(def => def.id === action.action_definition_id);
    
    const handleConfigChange = (key, value) => {
        updateActionAtPath(path, (currentAction) => ({
            ...currentAction,
            config: { ...currentAction.config, [key]: value },
        }));
    };
    
    const handleActionDefChange = (newDefId) => {
        const def = actionDefs.find(d => d.id === newDefId);
        updateActionAtPath(path, (currentAction) => {
            const newAction = { 
                ...currentAction, 
                action_definition_id: newDefId, 
                config: {} 
            };
            if (def && def.name === 'If / Else') {
                newAction.yes_branch = [];
                newAction.no_branch = [];
            }
            return newAction;
        });
    };

    const renderActionContent = () => {
        if (!selectedActionDef) return <p className="text-sm text-slate-400 p-4">Select an action to configure it.</p>;

        const requiredIntegration = selectedActionDef.meta?.requires_integration;
        const isIntegrationConnected = requiredIntegration ? client?.integrations_config?.[requiredIntegration] : true;

        if (requiredIntegration && !isIntegrationConnected) {
            return (
                <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg text-center">
                    <AlertTriangle className="w-6 h-6 text-yellow-600 mx-auto mb-2" />
                    <p className="text-sm text-yellow-800 font-semibold">Integration Required</p>
                    <p className="text-xs text-yellow-700 mb-3">This action requires the {requiredIntegration} integration to be connected.</p>
                    <Link to={createPageUrl('Integrations')}>
                        <Button variant="outline" size="sm">Configure Integrations</Button>
                    </Link>
                </div>
            );
        }

        if (selectedActionDef.name === "If / Else") {
            return (
                <div className="bg-slate-50 p-4 rounded-b-lg">
                    <div className="grid grid-cols-3 gap-2 items-center mb-4">
                        <Input placeholder="Property" value={action.config.condition_property || ''} onChange={(e) => handleConfigChange('condition_property', e.target.value)} />
                        <Select value={action.config.condition_operator || ''} onValueChange={(val) => handleConfigChange('condition_operator', val)}>
                            <SelectTrigger><SelectValue placeholder="Operator" /></SelectTrigger>
                            <SelectContent>
                                <SelectItem value="equals">equals</SelectItem>
                                <SelectItem value="contains">contains</SelectItem>
                                <SelectItem value="is_not">is not</SelectItem>
                            </SelectContent>
                        </Select>
                        <Input placeholder="Value" value={action.config.condition_value || ''} onChange={(e) => handleConfigChange('condition_value', e.target.value)} />
                    </div>
                    <div className="flex gap-4 mt-4">
                        <div className="w-1/2 p-2 bg-white border-green-200 border rounded-lg">
                            <p className="text-center font-semibold text-green-700">YES</p>
                            <ActionBranch actions={action.yes_branch || []} path={[...path, 'yes_branch']} {...{actionDefs, groupedActionDefs, updateActionAtPath, client, allAutomations, currentAutomationId}} />
                        </div>
                        <div className="w-1/2 p-2 bg-white border-red-200 border rounded-lg">
                            <p className="text-center font-semibold text-red-700">NO</p>
                            <ActionBranch actions={action.no_branch || []} path={[...path, 'no_branch']} {...{actionDefs, groupedActionDefs, updateActionAtPath, client, allAutomations, currentAutomationId}} />
                        </div>
                    </div>
                </div>
            );
        }

        if (selectedActionDef.name === 'Wait') {
            return (
                <div className="flex gap-2 items-center">
                    <Input type="number" placeholder="e.g. 3" className="w-24" value={action.config.wait_duration || ''} onChange={(e) => handleConfigChange('wait_duration', e.target.value)} />
                    <Select value={action.config.wait_unit || 'days'} onValueChange={(val) => handleConfigChange('wait_unit', val)}>
                        <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
                        <SelectContent>
                            <SelectItem value="minutes">Minutes</SelectItem>
                            <SelectItem value="hours">Hours</SelectItem>
                            <SelectItem value="days">Days</SelectItem>
                            <SelectItem value="weeks">Weeks</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
            );
        }
        
        if (selectedActionDef.name === 'Add To Workflow') {
            const availableAutomations = allAutomations.filter(a => a.id !== currentAutomationId);
            return (
                 <div className="p-4 space-y-2 bg-slate-50 rounded-b-lg">
                    <Label htmlFor={`config-${action.id}-workflow`}>Add to Workflow</Label>
                    <Select
                        value={action.config.workflow_id || ''}
                        onValueChange={(val) => handleConfigChange('workflow_id', val)}
                    >
                        <SelectTrigger id={`config-${action.id}-workflow`}>
                            <SelectValue placeholder="Select a workflow..." />
                        </SelectTrigger>
                        <SelectContent>
                            {availableAutomations.length > 0 ? (
                                availableAutomations.map(auto => (
                                    <SelectItem key={auto.id} value={auto.id}>{auto.name}</SelectItem>
                                ))
                            ) : (
                                <div className="p-2 text-sm text-slate-500 text-center">No other workflows available.</div>
                            )}
                        </SelectContent>
                    </Select>
                </div>
            )
        }

        if (selectedActionDef.name === 'Send Email') {
            return (
                <Dialog>
                    <DialogTrigger asChild><Button variant="outline" className="gap-2"><Edit className="w-4 h-4"/> Edit Email Content</Button></DialogTrigger>
                    <DialogContent className="max-w-screen-xl w-full h-screen max-h-screen p-0">
                        <EmailBuilder
                            initialContent={{ subject: action.config.subject, elements: action.config.elements }}
                            onSave={(emailData) => updateActionAtPath(path, (currentAction) => ({ ...currentAction, config: { ...currentAction.config, ...emailData } }))}
                            onCancel={() => {}}
                            isDialog={true}
                        />
                    </DialogContent>
                </Dialog>
            );
        }

        if (selectedActionDef.name === 'Send SMS') {
            return (
                <Dialog>
                    <DialogTrigger asChild><Button variant="outline" className="gap-2"><Edit className="w-4 h-4"/> Edit SMS Content</Button></DialogTrigger>
                    <DialogContent>
                        <DialogHeader><DialogTitle>Edit SMS Message</DialogTitle></DialogHeader>
                        <div className="py-4">
                            <Label htmlFor={`sms-content-${action.id}`}>Message</Label>
                            <Textarea id={`sms-content-${action.id}`} value={action.config.message || ''} onChange={(e) => handleConfigChange('message', e.target.value)} rows={5} />
                            <p className="text-xs text-slate-500 mt-2">Use placeholders like {'{{visitor_name}}'}.</p>
                        </div>
                        <DialogFooter><DialogClose asChild><Button>Done</Button></DialogClose></DialogFooter>
                    </DialogContent>
                </Dialog>
            );
        }
        
        if (selectedActionDef.config_schema?.properties) {
            return (
                <div className="p-4 space-y-2 bg-slate-50 rounded-b-lg">
                    {Object.entries(selectedActionDef.config_schema.properties).map(([key, prop]) => (
                        <div key={key} className="space-y-2">
                            <Label htmlFor={`config-${action.id}-${key}`}>{prop.description || key}</Label>
                            {prop.enum ? (
                                <Select value={action.config[key] || ''} onValueChange={(val) => handleConfigChange(key, val)}>
                                    <SelectTrigger id={`config-${action.id}-${key}`}><SelectValue placeholder={`Select ${prop.description || key}`} /></SelectTrigger>
                                    <SelectContent>
                                        {prop.enum.map(option => (
                                            <SelectItem key={option} value={option}>{option}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            ) : (
                                <Input 
                                    id={`config-${action.id}-${key}`}
                                    type={prop.type === 'number' ? 'number' : 'text'}
                                    value={action.config[key] || ''} 
                                    onChange={(e) => handleConfigChange(key, e.target.value)} 
                                    placeholder={`Enter ${prop.description || key}`} 
                                />
                            )}
                        </div>
                    ))}
                </div>
            );
        }


        return <p className="text-sm text-slate-500 p-4 text-center">Configuration for this action is coming soon.</p>;
    };
    
    const ActionIcon = {
        "If / Else": GitBranch,
        "Wait": Clock,
        "Drip": Clock,
        "Send Email": Zap,
        "Send SMS": Zap,
        "Send Internal Notification": Zap,
        "Send Review Request": Zap,
        "Slack": Zap,
        "Call": Zap,
        "Voicemail": Zap,
        "Messenger": Zap,
        "Instagram DM": Zap,
        "GMB Messaging": Zap,
        "WhatsApp": Zap,
        "WhatsApp Media": Zap,
        "WhatsApp Interactive Messages": Zap,
        "Create Contact": Plus,
        "Find Contact": PlayCircle,
        "Update Contact Field": Edit,
        "Add Contact Tag": Plus,
        "Remove Contact Tag": X,
        "Assign to User": PlayCircle,
        "Remove Assigned User": X,
        "Enable/Disable DND": Edit, // Changed from Switch component to icon
        "Add to Notes": Edit,
        "Copy Contact": PlayCircle,
        "Edit Conversation": Edit,
        "Add Task": Plus,
        "Delete Contact": X,
        "Modify Contact Engagement Score": PlayCircle,
        "Add Contact Followers": Plus,
        "Remove Contact Followers": X,
        "Update Custom Value": Edit,
        "Date/Time Formatter": Clock,
        "Number Formatter": Edit,
        "Math Operation": PlayCircle,
        "Text Formatter": Edit,
        "Array Functions": PlayCircle,
        "Set Event Start Date": Clock,
        "Book Appointment": Clock,
        "Log External Call": PlayCircle,
        "Reply In Comments": PlayCircle,
        "Facebook Interactive Messenger": PlayCircle,
        "Instagram Interactive Messenger": PlayCircle,
        "Conversation AI": TestTube,
        "Appointment Booking Conversation AI Bot": TestTube,
        "Update Conversation AI Bot and Status": TestTube,
        "Custom Code": TestTube,
        "Manual Action To SMS": PlayCircle,
        "Manual Action To Call": PlayCircle,
        "Add To Workflow": Plus
    }[selectedActionDef?.name] || PlayCircle;


    return (
        <Card className="shadow-sm relative bg-white">
            <Button variant="ghost" size="icon" className="absolute top-2 right-2 text-slate-400 hover:text-red-500" onClick={onRemove}><X className="w-4 h-4" /></Button>
            <CardHeader className="flex flex-row justify-between items-center">
                 <div className="flex items-center gap-2">
                    <ActionIcon className="w-5 h-5 text-slate-600" />
                    <CardTitle className="text-base font-semibold">
                         {selectedActionDef?.name || "Untitled Action"}
                    </CardTitle>
                </div>
            </CardHeader>
            <CardContent className="space-y-4">
                 <Select onValueChange={handleActionDefChange} value={action.action_definition_id || ''}>
                    <SelectTrigger><SelectValue placeholder="Select an action" /></SelectTrigger>
                    <SelectContent>
                        <div className="max-h-80 overflow-y-auto">
                        {Object.entries(groupedActionDefs).map(([category, defs]) => (
                            <React.Fragment key={category}>
                                <p className="font-semibold text-xs px-2 py-1 text-slate-500">{category}</p>
                                {defs.map(actDef => (<SelectItem key={actDef.id} value={actDef.id}>{actDef.name}</SelectItem>))}
                            </React.Fragment>
                        ))}
                        </div>
                    </SelectContent>
                </Select>
                {renderActionContent()}
            </CardContent>
        </Card>
    )
}


const SettingsTab = ({ settings, onSettingChange }) => {
    const handleSettingsChange = (field, value) => {
        onSettingChange(field, value, true);
    };

    return (
        <Card className="max-w-4xl mx-auto">
            <CardHeader>
                <CardTitle>Automation Settings</CardTitle>
            </CardHeader>
            <CardContent className="space-y-8">
                <div className="space-y-4">
                    <h3 className="font-semibold text-lg">Contact Rules</h3>
                    <div className="flex items-center justify-between p-4 border rounded-lg">
                        <div>
                            <Label htmlFor="allow-reentry">Allow re-entry</Label>
                            <p className="text-sm text-muted-foreground">Allows a contact to enter this workflow more than once.</p>
                        </div>
                        <Switch id="allow-reentry" checked={settings.allow_reentry} onCheckedChange={(val) => handleSettingsChange('allow_reentry', val)} />
                    </div>
                     <div className="flex items-center justify-between p-4 border rounded-lg">
                        <div>
                            <Label htmlFor="allow-multiple">Allow multiple opportunities</Label>
                            <p className="text-sm text-muted-foreground">Allows a contact with multiple opportunities to enter for each one.</p>
                        </div>
                        <Switch id="allow-multiple" checked={settings.allow_multiple} onCheckedChange={(val) => handleSettingsChange('allow_multiple', val)} />
                    </div>
                    <div className="flex items-center justify-between p-4 border rounded-lg">
                        <div>
                            <Label htmlFor="stop-on-response">Stop on response</Label>
                            <p className="text-sm text-muted-foreground">Ends the workflow for a contact if they respond to a message.</p>
                        </div>
                        <Switch id="stop-on-response" checked={settings.stop_on_response} onCheckedChange={(val) => handleSettingsChange('stop_on_response', val)} />
                    </div>
                </div>

                <div className="space-y-4">
                    <h3 className="font-semibold text-lg">Communication</h3>
                     <div className="p-4 border rounded-lg space-y-4">
                        <Label>Timezone</Label>
                        <Select value={settings.timezone} onValueChange={(val) => handleSettingsChange('timezone', val)}>
                            <SelectTrigger><SelectValue /></SelectTrigger>
                            <SelectContent>
                                <SelectItem value="account">Account Timezone</SelectItem>
                                <SelectItem value="contact">Contact's Timezone</SelectItem>
                            </SelectContent>
                        </Select>
                        <div className="flex items-center space-x-2">
                            <Switch id="time-window-enabled" checked={settings.time_window_enabled} onCheckedChange={(val) => handleSettingsChange('time_window_enabled', val)} />
                            <Label htmlFor="time-window-enabled">Enable Time Window</Label>
                        </div>
                        {settings.time_window_enabled && (
                            <div className="grid grid-cols-2 gap-4">
                                <Input type="time" value={settings.time_window_start} onChange={(e) => handleSettingsChange('time_window_start', e.target.value)} />
                                <Input type="time" value={settings.time_window_end} onChange={(e) => handleSettingsChange('time_window_end', e.target.value)} />
                            </div>
                        )}
                    </div>
                    <div className="p-4 border rounded-lg space-y-4">
                         <h4 className="font-medium">Sender Details</h4>
                         <div className="grid grid-cols-2 gap-4">
                            <Input placeholder="From Name" value={settings.sender_name} onChange={(e) => handleSettingsChange('sender_name', e.target.value)} />
                            <Input placeholder="From Email" value={settings.sender_email} onChange={(e) => handleSettingsChange('sender_email', e.target.value)} />
                         </div>
                         <Input placeholder="From Number (e.g., +1234567890)" value={settings.sender_phone} onChange={(e) => handleSettingsChange('sender_phone', e.target.value)} />
                    </div>
                </div>

                <div className="space-y-4">
                     <h3 className="font-semibold text-lg">Conversations</h3>
                     <div className="flex items-center justify-between p-4 border rounded-lg">
                        <div>
                            <Label htmlFor="mark-as-read">Mark as read</Label>
                            <p className="text-sm text-muted-foreground">Automatically mark conversations as read when this workflow interacts with them.</p>
                        </div>
                        <Switch id="mark-as-read" checked={settings.mark_conversations_as_read} onCheckedChange={(val) => handleSettingsChange('mark_conversations_as_read', val)} />
                    </div>
                </div>
            </CardContent>
        </Card>
    );
};

const EnrollmentHistoryTab = ({ automationId }) => {
    const [enrollments, setEnrollments] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        if (!automationId) {
            setIsLoading(false);
            return;
        }
        const fetchEnrollments = async () => {
            setIsLoading(true);
            try {
                // Assuming AutomationEnrollment.filter can take automation_id directly
                const data = await AutomationEnrollment.filter({ automation_id: automationId });
                setEnrollments(data);
            } catch (error) {
                toast.error("Failed to load enrollment history.");
                console.error("Failed to fetch enrollments:", error);
            } finally {
                setIsLoading(false);
            }
        };
        fetchEnrollments();
    }, [automationId]);
    
    if (isLoading) return <div className="text-center p-8"><Loader2 className="w-6 h-6 animate-spin mx-auto" /></div>;
    if (!automationId) return <div className="text-center text-muted-foreground p-8">Save the automation to view its history.</div>;

    return (
        <Card className="max-w-4xl mx-auto">
            <CardHeader><CardTitle className="flex items-center gap-2"><History className="w-5 h-5" /> Enrollment History</CardTitle></CardHeader>
            <CardContent>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Contact</TableHead>
                            <TableHead>Date Enrolled</TableHead>
                            <TableHead>Status</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {enrollments.length === 0 ? (
                            <TableRow><TableCell colSpan={3} className="text-center text-muted-foreground py-8">No contacts have been enrolled in this automation yet.</TableCell></TableRow>
                        ) : (
                            enrollments.map(e => (
                                <TableRow key={e.id}>
                                    <TableCell>{e.subject_name || 'Unknown Contact'}</TableCell>
                                    <TableCell>{format(new Date(e.created_date), 'PPp')}</TableCell>
                                    <TableCell><span className={`px-2 py-1 text-xs rounded-full ${e.status === 'active' ? 'bg-blue-100 text-blue-800' : 'bg-green-100 text-green-800'}`}>{e.status}</span></TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
    );
};

const ExecutionLogsTab = ({ automationId }) => {
    const [logs, setLogs] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchLogs = async () => {
            if (!automationId) {
                setIsLoading(false);
                return;
            }
            setIsLoading(true);
            try {
                const enrollments = await AutomationEnrollment.filter({ automation_id: automationId });
                let allLogs = [];
                if (enrollments.length > 0) {
                    // This is a simplified demo fetching logs only for the first enrollment
                    // In a real scenario, you might iterate through all enrollment IDs
                    // or have a backend endpoint that aggregates logs by automation_id.
                    const logsForFirstEnrollment = await AutomationExecutionLog.filter({ enrollment_id: enrollments[0].id });
                    allLogs = logsForFirstEnrollment;
                }
                setLogs(allLogs);
            } catch (error) {
                toast.error("Failed to load execution logs.");
                console.error("Failed to fetch execution logs:", error);
            } finally {
                setIsLoading(false);
            }
        };
        fetchLogs();
    }, [automationId]);
    
    if (isLoading) return <div className="text-center p-8"><Loader2 className="w-6 h-6 animate-spin mx-auto" /></div>;
    if (!automationId) return <div className="text-center text-muted-foreground p-8">Save the automation to view its logs.</div>;

    return (
        <Card className="max-w-4xl mx-auto">
            <CardHeader><CardTitle className="flex items-center gap-2"><History className="w-5 h-5" /> Execution Logs</CardTitle></CardHeader>
            <CardContent>
                 <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Action Name</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Executed On</TableHead>
                            <TableHead>Details</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {logs.length === 0 ? (
                             <TableRow><TableCell colSpan={4} className="text-center text-muted-foreground py-8">No actions have been executed yet for the demo enrollment.</TableCell></TableRow>
                        ) : (
                            logs.map(log => (
                                <TableRow key={log.id}>
                                    <TableCell>{log.action_name}</TableCell>
                                    <TableCell>{log.status}</TableCell>
                                    <TableCell>{format(new Date(log.created_date), 'PPp')}</TableCell>
                                    <TableCell className="max-w-xs truncate">{log.details}</TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
    );
};
