
import React, { useState, useEffect, useCallback } from 'react';
import { Automation } from '@/api/entities';
import { User } from '@/api/entities';
import { AutomationTriggerDefinition } from '@/api/entities';
import { AutomationActionDefinition } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { Link, useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Plus, Loader2, Zap, MoreHorizontal, Trash2, Edit, TestTube } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { formatDistanceToNow } from 'date-fns';

export default function AutomationsPage() {
    const [automations, setAutomations] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const navigate = useNavigate();

    const loadAutomations = useCallback(async () => {
        setIsLoading(true);
        try {
            const user = await User.me();
            if (user.client_id) {
                // Fetch all trigger and action definitions for hydration
                const [triggerDefs, actionDefs, fetchedAutomations] = await Promise.all([
                    AutomationTriggerDefinition.list(),
                    AutomationActionDefinition.list(),
                    Automation.filter({ client_id: user.client_id })
                ]);

                // Create maps for efficient lookup of definitions by ID
                const triggerDefMap = new Map(triggerDefs.map(def => [def.id, def]));
                const actionDefMap = new Map(actionDefs.map(def => [def.id, def]));

                // For now, we are just setting the fetched automations.
                // If hydration based on triggerDefMap/actionDefMap is needed for display, it would be done here.
                setAutomations(fetchedAutomations);
            }
        } catch (error) {
            console.error("Failed to load automations:", error);
            toast.error("Failed to load automations.");
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        loadAutomations();
    }, [loadAutomations]);

    const handleDelete = async (automationId) => {
        if (window.confirm("Are you sure you want to delete this automation? This action cannot be undone.")) {
            try {
                await Automation.delete(automationId);
                setAutomations(prev => prev.filter(a => a.id !== automationId));
                toast.success("Automation deleted.");
            } catch (error) {
                console.error("Failed to delete automation:", error);
                toast.error("Failed to delete automation.");
            }
        }
    };

    return (
        <div className="p-6 max-w-7xl mx-auto">
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900">Automations</h1>
                    <p className="text-slate-600 mt-1">Create powerful workflows to automate your church's processes.</p>
                </div>
                <div className="flex items-center gap-2">
                    <Button asChild variant="outline">
                        <Link to={createPageUrl('AutomationTemplates')}>
                            <Zap className="w-4 h-4 mr-2" />
                            Browse Templates
                        </Link>
                    </Button>
                    <Button asChild>
                        <Link to={createPageUrl('AutomationBuilder')}>
                            <Plus className="w-4 h-4 mr-2" />
                            Create From Scratch
                        </Link>
                    </Button>
                </div>
            </div>

            {isLoading ? (
                <div className="flex justify-center items-center h-64">
                    <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
                </div>
            ) : automations.length === 0 ? (
                <Card className="text-center py-12">
                    <CardHeader>
                        <Zap className="w-12 h-12 mx-auto text-slate-300 mb-4" />
                        <CardTitle>No Automations Yet</CardTitle>
                        <CardDescription>Get started by creating your first automation workflow.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Button asChild>
                            <Link to={createPageUrl('AutomationBuilder')}>
                                <Plus className="w-4 h-4 mr-2" />
                                Create Automation
                            </Link>
                        </Button>
                    </CardContent>
                </Card>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {automations.map(automation => (
                        <Card key={automation.id} className="flex flex-col">
                            <CardHeader>
                                <div className="flex justify-between items-start">
                                    <span className="font-semibold text-lg">{automation.name}</span>
                                     <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                            <Button variant="ghost" className="h-8 w-8 p-0">
                                                <MoreHorizontal className="h-4 w-4" />
                                            </Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent align="end">
                                            <DropdownMenuItem onClick={() => navigate(createPageUrl(`AutomationBuilder?id=${automation.id}`))}>
                                                <Edit className="mr-2 h-4 w-4" /> Edit
                                            </DropdownMenuItem>
                                            <DropdownMenuItem onClick={() => handleDelete(automation.id)} className="text-red-600">
                                                <Trash2 className="mr-2 h-4 w-4" /> Delete
                                            </DropdownMenuItem>
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                </div>
                                <div className="flex items-center gap-2 text-sm text-slate-500 pt-1">
                                    <Badge variant={automation.is_active ? "default" : "outline"} className={automation.is_active ? 'bg-green-100 text-green-800' : ''}>
                                        {automation.is_active ? 'Active' : 'Inactive'}
                                    </Badge>
                                    <Badge variant={automation.mode === 'live' ? "default" : "outline"} className={automation.mode === 'live' ? 'bg-blue-100 text-blue-800' : 'bg-amber-100 text-amber-800'}>
                                        <TestTube className="w-3 h-3 mr-1.5" />
                                        {automation.mode === 'live' ? 'Live' : 'Test'} Mode
                                    </Badge>
                                </div>
                            </CardHeader>
                            <CardContent className="flex-grow">
                                <p className="text-sm text-slate-600 line-clamp-2">
                                    Triggers: {automation.triggers?.length || 0}. Actions: {automation.actions?.length || 0}
                                </p>
                            </CardContent>
                            <CardFooter className="flex justify-between items-center text-xs text-slate-400">
                               <span>Ran {automation.run_count || 0} times</span>
                               {automation.last_run_date && (
                                   <span>Last run {formatDistanceToNow(new Date(automation.last_run_date), { addSuffix: true })}</span>
                               )}
                            </CardFooter>
                        </Card>
                    ))}
                </div>
            )}
        </div>
    );
}
