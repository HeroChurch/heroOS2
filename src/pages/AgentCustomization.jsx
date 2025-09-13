import React, { useState, useEffect } from 'react';
import { Client } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Save, Loader2, Link, Bot, DollarSign, Users, UserPlus } from 'lucide-react';
import { toast } from 'sonner';

const customLinkFields = [
    { id: 'giving_url', label: 'Giving Page URL', icon: DollarSign, description: 'Link to your main online giving page.' },
    { id: 'connection_card_url', label: 'Connection Card URL', icon: UserPlus, description: 'Link to your digital connection card form.' },
    { id: 'small_groups_url', label: 'Small Groups Finder URL', icon: Users, description: 'Link to your small group directory or sign-up page.' },
    { id: 'new_here_url', label: 'New Here / Plan Visit URL', icon: Link, description: 'Link to your page for first-time visitors.' }
];

export default function AgentCustomization() {
    const [client, setClient] = useState(null);
    const [customLinks, setCustomLinks] = useState({});
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        const loadClientData = async () => {
            setIsLoading(true);
            try {
                const clientData = await Client.list();
                if (clientData.length > 0) {
                    setClient(clientData[0]);
                    setCustomLinks(clientData[0].agent_custom_links || {});
                }
            } catch (error) {
                console.error("Failed to load client data", error);
                toast.error("Failed to load settings.");
            } finally {
                setIsLoading(false);
            }
        };
        loadClientData();
    }, []);

    const handleLinkChange = (id, value) => {
        setCustomLinks(prev => ({ ...prev, [id]: value }));
    };

    const handleSave = async () => {
        if (!client) return;
        setIsSaving(true);
        try {
            await Client.update(client.id, { agent_custom_links: customLinks });
            toast.success("AI Agent links saved successfully!");
        } catch (error) {
            console.error("Failed to save agent links", error);
            toast.error("An error occurred while saving settings.");
        } finally {
            setIsSaving(false);
        }
    };

    if (isLoading) {
        return <div className="p-6 flex items-center justify-center h-full"><Loader2 className="animate-spin w-8 h-8" /></div>;
    }

    return (
        <div className="p-6 max-w-4xl mx-auto">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h1 className="text-3xl font-bold text-foreground flex items-center gap-2">
                        <Bot /> AI Agent Customization
                    </h1>
                    <p className="text-muted-foreground mt-1">
                        Provide custom links to make your AI agents' responses more personal and effective.
                    </p>
                </div>
                <Button onClick={handleSave} disabled={isSaving}>
                    {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                    Save Changes
                </Button>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Custom Links</CardTitle>
                    <CardDescription>
                        These URLs will be used by AI agents when they suggest next steps like giving, connecting, or joining a group.
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    {customLinkFields.map(field => {
                        const Icon = field.icon;
                        return (
                            <div key={field.id}>
                                <Label htmlFor={field.id} className="flex items-center gap-2 mb-1">
                                    <Icon className="w-4 h-4 text-muted-foreground" />
                                    {field.label}
                                </Label>
                                <Input
                                    id={field.id}
                                    value={customLinks[field.id] || ''}
                                    onChange={(e) => handleLinkChange(field.id, e.target.value)}
                                    placeholder="https://..."
                                />
                                <p className="text-xs text-muted-foreground mt-1">{field.description}</p>
                            </div>
                        );
                    })}
                </CardContent>
            </Card>
        </div>
    );
}