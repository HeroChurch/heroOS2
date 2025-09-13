import React, { useState, useEffect } from 'react';
import { Agent, Client, User } from '@/api/entities';
import AgentList from '../components/ai/AgentList';
import BotTrainingForm from '../components/ai/BotTrainingForm';
import { Loader2 } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function AIStudioPage() {
    const [agents, setAgents] = useState([]);
    const [client, setClient] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const loadData = async () => {
            setIsLoading(true);
            try {
                // Use demo data for AI Studio without authentication requirements
                const demoAgents = [
                    { id: 'agent1', name: 'Sermon Assistant', description: 'Helps create sermon outlines and content', category: 'content', enabled: true },
                    { id: 'agent2', name: 'Visitor Follow-up', description: 'Creates personalized follow-up messages', category: 'communication', enabled: true },
                    { id: 'agent3', name: 'Social Media Manager', description: 'Generates social media content', category: 'marketing', enabled: false },
                    { id: 'agent4', name: 'Bible Study Creator', description: 'Develops Bible study materials', category: 'education', enabled: true },
                    { id: 'agent5', name: 'Prayer Request Assistant', description: 'Organizes and responds to prayer requests', category: 'pastoral', enabled: false }
                ];
                setAgents(demoAgents);

                const demoClient = {
                    id: 'demo-client',
                    name: 'Demo Church Community',
                    ai_settings: {
                        enabled_agents: ['agent1', 'agent2', 'agent4'],
                        safety_filters: true,
                        content_moderation: true
                    }
                };
                setClient(demoClient);
            } catch (error) {
                console.error("Error loading AI Studio data:", error);
                setAgents([]);
                setClient(null);
            } finally {
                setIsLoading(false);
            }
        };
        loadData();
    }, []);

    if (isLoading) {
        return (
            <div className="flex justify-center items-center h-screen">
                <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
            </div>
        );
    }

    return (
        <div className="p-6 max-w-7xl mx-auto">
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-slate-900">AI Studio</h1>
                <p className="text-slate-600 mt-1">
                    Manage, configure, and train your suite of AI assistants.
                </p>
            </div>

            <Tabs defaultValue="agents" className="w-full">
                <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="agents">AI Agents</TabsTrigger>
                    <TabsTrigger value="training">Knowledge Base</TabsTrigger>
                </TabsList>
                <TabsContent value="agents" className="mt-6">
                    <AgentList 
                        agents={agents} 
                        onSelectAgent={(agent) => console.log('Selected agent:', agent)}
                        favorites={[]}
                        onToggleFavorite={(agentName) => console.log('Toggle favorite:', agentName)}
                        enabledAgents={client?.ai_settings?.enabled_agents || []}
                        onToggleAgent={(agentName, enabled) => {
                            console.log('Toggle agent:', agentName, enabled);
                            // In a real app, this would update the client settings
                            setClient(prev => ({
                                ...prev,
                                ai_settings: {
                                    ...prev.ai_settings,
                                    enabled_agents: enabled 
                                        ? [...(prev.ai_settings.enabled_agents || []), agentName]
                                        : (prev.ai_settings.enabled_agents || []).filter(name => name !== agentName)
                                }
                            }));
                        }}
                        userRole="church_admin"
                    />
                </TabsContent>
                <TabsContent value="training" className="mt-6">
                    <BotTrainingForm client={client} />
                </TabsContent>
            </Tabs>
        </div>
    );
}