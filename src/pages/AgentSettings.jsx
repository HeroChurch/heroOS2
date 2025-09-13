import React, { useState, useEffect, useCallback } from 'react';
import { Client, User, Agent } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Loader2, Save, Bot } from 'lucide-react';
import { toast } from 'sonner';

const AgentCard = ({ agent, isEnabled, onToggle }) => (
    <Card>
        <CardHeader>
            <div className="flex justify-between items-start">
                <div>
                    <CardTitle>{agent.title}</CardTitle>
                    <CardDescription>{agent.description}</CardDescription>
                </div>
                <Switch checked={isEnabled} onCheckedChange={onToggle} />
            </div>
        </CardHeader>
        <CardContent>
            <p className="text-xs text-slate-500">Category: <span className="font-medium text-slate-700">{agent.category}</span></p>
        </CardContent>
    </Card>
);

export default function AgentSettingsPage() {
    const [client, setClient] = useState(null);
    const [allAgents, setAllAgents] = useState([]);
    const [enabledAgents, setEnabledAgents] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);

    const loadData = useCallback(async () => {
        setIsLoading(true);
        try {
            const [userData, clientData, agentsData] = await Promise.all([
                User.me(),
                Client.filter({ id: (await User.me()).client_id }).then(res => res[0]),
                Agent.list()
            ]);
            
            setClient(clientData);
            setAllAgents(agentsData);
            setEnabledAgents(clientData.enabled_agents || []);

        } catch (error) {
            toast.error("Failed to load settings.");
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        loadData();
    }, [loadData]);

    const handleToggleAgent = (agentName) => {
        setEnabledAgents(prev => 
            prev.includes(agentName) 
                ? prev.filter(name => name !== agentName)
                : [...prev, agentName]
        );
    };

    const handleSave = async () => {
        setIsSaving(true);
        try {
            await Client.update(client.id, { enabled_agents: enabledAgents });
            toast.success("Agent settings saved successfully!");
        } catch (error) {
            toast.error("Failed to save settings.");
        } finally {
            setIsSaving(false);
        }
    };
    
    if (isLoading) {
        return <div className="flex items-center justify-center h-screen"><Loader2 className="w-12 h-12 animate-spin text-blue-600" /></div>;
    }

    const agentCategories = [...new Set(allAgents.map(a => a.category))];

    return (
        <div className="max-w-7xl mx-auto p-6 space-y-6">
            <div className="flex justify-between items-start">
                <div>
                    <h1 className="text-3xl font-bold flex items-center gap-3"><Bot className="w-8 h-8 text-green-600"/>Agent Settings</h1>
                    <p className="text-slate-500 mt-1">Enable or disable AI agents available for your church.</p>
                </div>
                <Button onClick={handleSave} disabled={isSaving}>
                    {isSaving ? <Loader2 className="w-4 h-4 mr-2 animate-spin"/> : <Save className="w-4 h-4 mr-2" />}
                    Save Changes
                </Button>
            </div>

            {agentCategories.map(category => (
                <div key={category}>
                    <h2 className="text-xl font-semibold mb-4 text-slate-800">{category}</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {allAgents.filter(a => a.category === category).map(agent => (
                            <AgentCard 
                                key={agent.name}
                                agent={agent}
                                isEnabled={enabledAgents.includes(agent.name)}
                                onToggle={() => handleToggleAgent(agent.name)}
                            />
                        ))}
                    </div>
                </div>
            ))}
        </div>
    );
}