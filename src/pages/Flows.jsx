import React, { useState, useEffect, useCallback } from 'react';
import { Flow, Client, User } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardContent, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { PlusCircle, Loader2, Edit, BarChart3, Share2, MoreVertical, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { Link, useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { format, formatDistanceToNow } from 'date-fns';
import { Dialog } from '@/components/ui/dialog';
import ShareFlowDialog from '../components/flows/ShareFlowDialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export default function FlowsPage() {
    const [flows, setFlows] = useState([]);
    const [client, setClient] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [flowToShare, setFlowToShare] = useState(null);
    const navigate = useNavigate();

    const loadData = useCallback(async () => {
        setIsLoading(true);
        try {
            const user = await User.me();
            if (!user.client_id) {
                toast.error("Client not found.");
                setIsLoading(false);
                return;
            }
            const [clientData, flowData] = await Promise.all([
                Client.get(user.client_id),
                Flow.filter({ client_id: user.client_id }, '-updated_date'),
            ]);
            setClient(clientData);
            setFlows(flowData);
        } catch (error) {
            toast.error("Failed to load flows.");
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        loadData();
    }, [loadData]);
    
    const handleCreateNew = () => {
        navigate(createPageUrl('FlowBuilder/new'));
    };

    const handleDelete = async (flowId) => {
        if (window.confirm("Are you sure you want to delete this flow? This action cannot be undone.")) {
            try {
                await Flow.delete(flowId);
                setFlows(prev => prev.filter(f => f.id !== flowId));
                toast.success("Flow deleted successfully.");
            } catch (error) {
                console.error("Failed to delete flow:", error);
                toast.error("Could not delete flow.");
            }
        }
    };

    if (isLoading) {
        return (
            <div className="p-6 max-w-7xl mx-auto">
                <div className="flex justify-between items-center mb-6">
                    <h1 className="text-3xl font-bold">Flows</h1>
                    <Button disabled><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Create New Flow</Button>
                </div>
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {[...Array(3)].map((_, i) => (
                        <Card key={i} className="animate-pulse">
                            <CardHeader><div className="h-6 bg-slate-200 rounded w-3/4"></div></CardHeader>
                            <CardContent><div className="h-4 bg-slate-200 rounded w-full"></div></CardContent>
                            <CardFooter><div className="h-10 bg-slate-200 rounded w-full"></div></CardFooter>
                        </Card>
                    ))}
                </div>
            </div>
        );
    }
    
    return (
        <div className="p-6 max-w-7xl mx-auto">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900">Flows</h1>
                    <p className="text-slate-600 mt-1">Create and manage interactive, multi-step forms for any purpose.</p>
                </div>
                <Button onClick={handleCreateNew}>
                    <PlusCircle className="mr-2 h-4 w-4" /> Create New Flow
                </Button>
            </div>

            {flows.length === 0 ? (
                <Card className="text-center py-12">
                    <CardHeader>
                        <CardTitle>No Flows Yet</CardTitle>
                        <CardDescription>Get started by creating your first interactive flow.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Button onClick={handleCreateNew}>Create Your First Flow</Button>
                    </CardContent>
                </Card>
            ) : (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {flows.map(flow => {
                        const displayName = flow.meta?.name || flow.name || "Untitled Flow";
                        const displayDescription = flow.meta?.description || flow.description || "No description.";
                        const stepCount = flow.nodes?.filter(n => n.type === 'Step').length || flow.steps?.length || 0;
                        
                        return (
                            <Card key={flow.id} className="flex flex-col">
                                <CardHeader>
                                    <div className="flex justify-between items-start">
                                        <CardTitle className="pr-2">{displayName}</CardTitle>
                                        <DropdownMenu>
                                            <DropdownMenuTrigger asChild>
                                                <Button variant="ghost" size="icon" className="h-8 w-8 flex-shrink-0">
                                                    <MoreVertical className="h-4 w-4" />
                                                </Button>
                                            </DropdownMenuTrigger>
                                            <DropdownMenuContent align="end">
                                                <DropdownMenuItem onClick={() => navigate(createPageUrl(`FlowBuilder/${flow.id}`))}>
                                                    <Edit className="mr-2 h-4 w-4" /> Edit
                                                </DropdownMenuItem>
                                                <DropdownMenuItem onClick={() => navigate(createPageUrl(`FlowSubmissions/${flow.id}`))}>
                                                    <BarChart3 className="mr-2 h-4 w-4" /> Results
                                                </DropdownMenuItem>
                                                <DropdownMenuItem onClick={() => setFlowToShare(flow)}>
                                                    <Share2 className="mr-2 h-4 w-4" /> Share
                                                </DropdownMenuItem>
                                                <DropdownMenuItem onClick={() => handleDelete(flow.id)} className="text-red-500">
                                                    <Trash2 className="mr-2 h-4 w-4" /> Delete
                                                </DropdownMenuItem>
                                            </DropdownMenuContent>
                                        </DropdownMenu>
                                    </div>
                                    <CardDescription className="line-clamp-2">{displayDescription}</CardDescription>
                                </CardHeader>
                                <CardContent className="flex-grow">
                                    <p className="text-sm text-slate-500">
                                        {stepCount} steps
                                    </p>
                                    <p className="text-sm text-slate-500">
                                        Updated {formatDistanceToNow(new Date(flow.updated_date || flow.meta?.updatedAt), { addSuffix: true })}
                                    </p>
                                </CardContent>
                                <CardFooter className="flex justify-end">
                                    <Button asChild>
                                        <Link to={createPageUrl(`FlowBuilder/${flow.id}`)}><Edit className="w-4 h-4 mr-2"/> Open Builder</Link>
                                    </Button>
                                </CardFooter>
                            </Card>
                        );
                    })}
                </div>
            )}
            
            <Dialog open={!!flowToShare} onOpenChange={(open) => !open && setFlowToShare(null)}>
                <ShareFlowDialog flow={flowToShare} client={client} />
            </Dialog>

        </div>
    );
}