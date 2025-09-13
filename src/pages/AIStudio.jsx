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
                const [agentsData, userData] = await Promise.all([
                    Agent.list(),
                    User.me()
                ]);
                setAgents(agentsData);

                if (userData && userData.client_id) {
                    const clientData = await Client.get(userData.client_id);
                    setClient(clientData);
                }
            } catch (error) {
                console.error("Failed to load AI Studio data:", error);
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
                    <AgentList agents={agents} />
                </TabsContent>
                <TabsContent value="training" className="mt-6">
                    <BotTrainingForm client={client} />
                </TabsContent>
            </Tabs>
        </div>
    );
}