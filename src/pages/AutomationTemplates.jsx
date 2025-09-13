
import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Automation } from '@/api/entities';
import { AutomationTriggerDefinition } from '@/api/entities';
import { AutomationActionDefinition } from '@/api/entities';
import { User } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Loader2, ArrowRight, Plus, ArrowLeft } from 'lucide-react';
import { toast } from 'sonner';
import { createPageUrl } from '@/utils';

const PREBUILT_TEMPLATES = [
    {
        name: "New Visitor Follow-up",
        description: "A 7-day sequence to welcome first-time visitors via email and SMS, and create a task for personal follow-up.",
        category: "Visitors",
        triggers: [{ name: "Visit Confirmed" }],
        actions: [
            { name: "Wait", config: { wait_duration: 1, wait_unit: 'days' } },
            { name: "Send Email", config: { subject: "Welcome to {{client.name}}!", message: "Hi {{visitor.name}}, we're so glad you joined us..." } },
            { name: "Wait", config: { wait_duration: 3, wait_unit: 'days' } },
            { name: "Send SMS", config: { message: "Hope you enjoyed your visit to {{client.name}}! Let us know if you have any questions." } },
            { name: "Wait", config: { wait_duration: 3, wait_unit: 'days' } },
            { name: "Send Email", config: { subject: "Your next steps at {{client.name}}", message: "Here are some ways to get connected..." } },
            { name: "Add Task", config: { title: "Call new visitor: {{visitor.name}}", assigned_to_user_id: null } }
        ]
    },
    {
        name: "Plan Your Visit Follow-up",
        description: "Welcome guests who plan a visit with a warm welcome and helpful reminders before they arrive.",
        category: "Visitors",
        triggers: [{ name: "Plan a Visit Form Submitted" }],
        actions: [
            { name: "Send Email", config: { subject: "We're excited for your visit to {{client.name}}!", message: "Hi {{visitor.name}}, thanks for planning a visit! Here are some details to help you prepare..." } },
            { name: "Wait", config: { wait_duration: 2, wait_unit: 'days' } },
            { name: "Send Email", config: { subject: "Your visit to {{client.name}} is just a couple of days away!", message: "A friendly reminder about your upcoming visit..." } },
            { name: "Wait", config: { wait_duration: 1, wait_unit: 'days' } },
            { name: "Send SMS", config: { message: "We can't wait to see you tomorrow at {{client.name}}! The service starts at {{service.time}}." } },
            { name: "Add Task", config: { title: "Greet planned visitor: {{visitor.name}}", assigned_to_user_id: null } }
        ]
    },
    {
        name: "First-Time Giver Thank You",
        description: "Thank first-time givers and let them know the impact of their donation.",
        category: "Giving",
        triggers: [{ name: "First Donation Made" }],
        actions: [
            { name: "Send Email", config: { subject: "Thank you for your first gift!", message: "Your generosity is making a difference..." } },
            { name: "Wait", config: { wait_duration: 7, wait_unit: 'days' } },
            { name: "Send Email", config: { subject: "See the impact of your giving", message: "Here's a story about how your gift helps..." } },
            { name: "Add Contact Tag", config: { tag: "First-Time Giver" } }
        ]
    },
    {
        name: "New Member Onboarding",
        description: "Welcome new members and guide them to their next steps over a few weeks.",
        category: "Members",
        triggers: [{ name: "Contact Tag Added", config: { tag: "New Member" } }],
        actions: [
            { name: "Send Email", config: { subject: "Welcome to the family!", message: "A personal welcome message from the pastor..." } },
            { name: "Wait", config: { wait_duration: 7, wait_unit: 'days' } },
            { name: "Add To Workflow", config: { workflow_id: null, workflow_name: "Next Steps Pathway" } },
            { name: "Wait", config: { wait_duration: 14, wait_unit: 'days' } },
            { name: "Send SMS", config: { message: "We're having a new members' lunch soon! Would you like to join?" } }
        ]
    },
    {
        name: "Happy Birthday Celebration",
        description: "A simple, personal touch to celebrate a member's birthday via email and SMS.",
        category: "Members",
        triggers: [{ name: "Birthday Today" }],
        actions: [
            { name: "Send Email", config: { subject: "Happy Birthday, {{contact.first_name}}!", message: "..." } },
            { name: "Send SMS", config: { message: "Happy Birthday from all of us at {{client.name}}!" } }
        ]
    },
    {
        name: "Small Group Interest Follow-up",
        description: "Instantly notifies a small group leader when someone expresses interest in their group.",
        category: "Small Groups",
        triggers: [{ name: "Small Group Form Submitted" }],
        actions: [
            { name: "Send Email", config: { subject: "Thanks for your interest in {{small_group.name}}", message: "We've received your request..." } },
            { name: "Send Internal Notification", config: { user_id: "{{small_group.leader_id}}", message: "{{contact.name}} is interested in your group!" } },
            { name: "Add Task", config: { title: "Contact {{contact.name}} about {{small_group.name}}", assigned_to_user_id: null } }
        ]
    },
    {
        name: "Volunteer Application Process",
        description: "Streamlines the application and review process for new volunteers.",
        category: "Volunteers",
        triggers: [{ name: "Volunteer Form Submitted" }],
        actions: [
            { name: "Add Contact Tag", config: { tag: "Volunteer Applicant" } },
            { name: "Send Email", config: { subject: "Thanks for your interest in volunteering!", message: "Here are the next steps..." } },
            { name: "Add Task", config: { title: "Review volunteer application for {{contact.name}}", assigned_to_user_id: null } }
        ]
    },
    {
        name: "Post-Baptism Follow-up",
        description: "A celebratory workflow for after someone has been baptized, guiding them to what's next.",
        category: "Spiritual & Care",
        triggers: [{ name: "Baptism Completed" }],
        actions: [
            { name: "Wait", config: { wait_duration: 1, wait_unit: 'days' } },
            { name: "Send Email", config: { subject: "Congratulations on your baptism!", message: "We are so excited for you..." } },
            { name: "Wait", config: { wait_duration: 7, wait_unit: 'days' } },
            { name: "Add To Workflow", config: { workflow_id: null, workflow_name: "Next Steps Pathway" } }
        ]
    },
    {
        name: "'We Miss You' Re-engagement",
        description: "A gentle sequence to reconnect with members who haven't attended in a while. (Triggered by adding a tag).",
        category: "Engagement",
        triggers: [{ name: "Contact Tag Added", config: { tag: "Start Re-engagement" } }],
        actions: [
            { name: "Send Email", config: { subject: "We've missed you at {{client.name}}", message: "Just wanted to reach out and say we're thinking of you..." } },
            { name: "Wait", config: { wait_duration: 7, wait_unit: 'days' } },
            { name: "Send SMS", config: { message: "Hey {{contact.first_name}}, this is Pastor {{pastor.name}}. Just thinking about you. Hope you're doing well." } },
            { name: "Add Task", config: { title: "Personally reach out to {{contact.name}}", assigned_to_user_id: null } }
        ]
    },
    {
        name: "Event Registration & Reminders",
        description: "Confirms event sign-ups and sends automated email and SMS reminders before the event.",
        category: "Events",
        triggers: [{ name: "Event Registration Created" }],
        actions: [
            { name: "Send Email", config: { subject: "You're registered for {{event.name}}!", message: "Here are your event details..." } },
            { name: "Wait", config: { wait_duration: 3, wait_unit: 'days', wait_until_condition: 'before_event_start' } },
            { name: "Send Email", config: { subject: "{{event.name}} is just a few days away!", message: "A friendly reminder about the upcoming event..." } },
            { name: "Wait", config: { wait_duration: 1, wait_unit: 'days', wait_until_condition: 'before_event_start' } },
            { name: "Send SMS", config: { message: "{{event.name}} is tomorrow! We can't wait to see you." } }
        ]
    },
    {
        name: "Prayer Request Follow-up",
        description: "Creates a task for the pastoral team to follow up on prayer requests that ask for contact.",
        category: "Spiritual & Care",
        triggers: [{ name: "Prayer Request Submitted" }],
        actions: [
            {
                name: "If / Else",
                config: { condition_property: 'prayer_request.wants_follow_up', condition_operator: 'equals', condition_value: 'true' },
                yes_branch: [
                    { name: "Add Task", config: { title: "Follow up with {{contact.name}} about their prayer request.", assigned_to_user_id: null } }
                ],
                no_branch: []
            }
        ]
    }
];

const requiredTriggerDefs = [
    { "name": "Visit Confirmed", "category": "People / Members", "description": "Triggers when a new visitor confirms their plan to visit." },
    { "name": "Plan a Visit Form Submitted", "category": "People / Members", "description": "Triggers when someone submits the Plan a Visit form." },
    { "name": "First Donation Made", "category": "Giving / Finance", "description": "Triggers when a contact makes their first donation." },
    { "name": "Contact Tag Added", "category": "People / Members", "description": "Triggers when a specific tag is added to a contact.", "config_schema": { "type": "object", "properties": { "tag": { "type": "string", "description": "Tag Name" } } } },
    { "name": "Birthday Today", "category": "People / Members", "description": "Triggers on the morning of a contact's birthday." },
    { "name": "Small Group Form Submitted", "category": "Events & Groups", "description": "Triggers when a small group interest form is submitted." },
    { "name": "Volunteer Form Submitted", "category": "Volunteers", "description": "Triggers when a volunteer application form is submitted." },
    { "name": "Baptism Completed", "category": "Spiritual & Care", "description": "Triggers after a contact's baptism date has passed." },
    { "name": "Event Registration Created", "category": "Events & Groups", "description": "Triggers when a new registration for an event is created." },
    { "name": "Prayer Request Submitted", "category": "Spiritual & Care", "description": "Triggers when a new prayer request is submitted." }
];

export default function AutomationTemplatesPage() {
    const [templates, setTemplates] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isCreating, setIsCreating] = useState(null); // Track which template is being created
    const [user, setUser] = useState(null);
    const navigate = useNavigate();

    useEffect(() => {
        const loadDefinitionsAndBuildTemplates = async () => {
            try {
                const currentUser = await User.me();
                setUser(currentUser);

                const [existingTriggers, existingActions] = await Promise.all([
                    AutomationTriggerDefinition.list(),
                    AutomationActionDefinition.list()
                ]);

                let allTriggers = [...existingTriggers];

                // Self-healing logic for triggers
                const existingTriggerNames = new Set(existingTriggers.map(t => t.name));
                const missingTriggers = requiredTriggerDefs.filter(rt => !existingTriggerNames.has(rt.name));
                
                if (missingTriggers.length > 0) { // Typo fixed here: missingTrachingTriggers -> missingTriggers
                    console.log(`Found ${missingTriggers.length} missing trigger definitions. Creating them now...`);
                    try {
                        const createdTriggers = await AutomationTriggerDefinition.bulkCreate(missingTriggers);
                        allTriggers = [...existingTriggers, ...createdTriggers];
                        toast.success(`Added ${createdTriggers.length} new automation triggers.`);
                    } catch (e) {
                         toast.error(`Failed to create missing triggers. Templates may load incorrectly.`);
                         console.error("Failed to bulk create triggers:", e);
                    }
                }
                
                const triggerMap = new Map(allTriggers.map(def => [def.name, def.id]));
                const actionMap = new Map(existingActions.map(def => [def.name, def.id]));

                const checkActionsExistRecursively = (actions) => {
                    if (!actions) return true;
                    return actions.every(a => {
                        if (!actionMap.has(a.name)) return false;
                        if (a.name === 'If / Else' && (!checkActionsExistRecursively(a.yes_branch) || !checkActionsExistRecursively(a.no_branch))) {
                            return false;
                        }
                        return true;
                    });
                };

                const processedTemplates = PREBUILT_TEMPLATES.map(template => {
                    const triggersExist = template.triggers.every(t => triggerMap.has(t.name));
                    const actionsExist = checkActionsExistRecursively(template.actions);

                    return {
                        ...template,
                        isAvailable: triggersExist && actionsExist,
                    };
                });

                setTemplates(processedTemplates);

            } catch (error) {
                toast.error("Failed to load automation templates.");
                console.error(error);
            } finally {
                setIsLoading(false);
            }
        };

        loadDefinitionsAndBuildTemplates();
    }, []);

    const handleCreateFromTemplate = async (template) => {
        setIsCreating(template.name);
        try {
             const [triggerDefs, actionDefs] = await Promise.all([
                AutomationTriggerDefinition.list(),
                AutomationActionDefinition.list()
             ]);

            if (!user || triggerDefs.length === 0 || actionDefs.length === 0) {
                toast.error("Required data not loaded. Please try again.");
                setIsCreating(null);
                return;
            }

            const createUniqueId = (prefix) => `${prefix}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

            const triggerIdMap = new Map(triggerDefs.map(def => [def.name, def.id]));
            const actionIdMap = new Map(actionDefs.map(def => [def.name, def.id]));

            const buildPayloadActions = (actions) => {
                if (!actions) return [];
                return actions.map(a => {
                    const actionDefinitionId = actionIdMap.get(a.name);
                    if (!actionDefinitionId) {
                        console.warn(`Action definition not found for: ${a.name} during template creation.`);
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

            const newAutomationPayload = {
                name: template.name,
                client_id: user.client_id,
                is_active: false,
                mode: 'test',
                settings: {},
                triggers: template.triggers.map(t => {
                     const triggerDefinitionId = triggerIdMap.get(t.name);
                     if (!triggerDefinitionId) {
                        console.warn(`Trigger definition not found for: ${t.name} during template creation.`);
                        return null; 
                     }
                     return {
                        id: createUniqueId('trigger'),
                        trigger_definition_id: triggerDefinitionId,
                        config: t.config || {}
                     };
                }).filter(t => t !== null),
                actions: buildPayloadActions(template.actions),
            };

            if (newAutomationPayload.triggers.length === 0 && template.triggers.length > 0) {
                 throw new Error(`No valid triggers found for template: ${template.name}`);
            }
            if (newAutomationPayload.actions.length === 0 && template.actions.length > 0) {
                 throw new Error(`No valid actions found for template: ${template.name}`);
            }
            
            const newAutomation = await Automation.create(newAutomationPayload);
            toast.success(`'${template.name}' created! You can now customize it.`);
            navigate(createPageUrl(`AutomationBuilder?id=${newAutomation.id}`));

        } catch(error) {
            toast.error("Failed to create automation from template.");
            console.error(error);
        } finally {
            setIsCreating(null);
        }
    };

    if (isLoading) {
        return (
            <div className="flex justify-center items-center h-screen">
                <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
            </div>
        );
    }

    return (
        <div className="p-6 max-w-7xl mx-auto">
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900">Automation Templates</h1>
                    <p className="text-slate-600 mt-1">Start your next workflow from a pre-built template.</p>
                </div>
                <div className="flex items-center gap-2">
                    <Button asChild>
                        <Link to={createPageUrl('AutomationBuilder')}><Plus className="w-4 h-4 mr-2"/>Create from scratch</Link>
                    </Button>
                    <Button asChild variant="outline">
                        <Link to={createPageUrl('Automations')}><ArrowLeft className="w-4 h-4 mr-2"/> Back to Automations</Link>
                    </Button>
                </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {templates.map((template) => (
                    <Card key={template.name} className="flex flex-col">
                        <CardHeader>
                            <CardTitle>{template.name}</CardTitle>
                            <CardDescription>{template.description}</CardDescription>
                        </CardHeader>
                        <CardContent className="flex-grow">
                            <Badge variant="outline" className="w-fit">{template.category}</Badge>
                        </CardContent>
                        <CardFooter>
                            <Button
                                onClick={() => handleCreateFromTemplate(template)}
                                disabled={!template.isAvailable || isCreating === template.name}
                                className="w-full"
                            >
                                {isCreating === template.name ? (
                                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                ) : template.isAvailable ? (
                                    <>Use Template <ArrowRight className="w-4 h-4 ml-2"/></>
                                ) : (
                                    "Coming Soon"
                                )}
                            </Button>
                        </CardFooter>
                    </Card>
                ))}
            </div>
        </div>
    );
}
