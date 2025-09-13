import React, { useState, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardContent, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { PlusCircle, Loader2, Edit, BarChart3, Share2, MoreVertical, Trash2, Eye, Copy, FileText } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { Link, useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { formatDistanceToNow } from 'date-fns';
import { Dialog } from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { demoFlows } from '@/data/demoFlows';

export default function FlowsPage() {
    const [flows, setFlows] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [flowToShare, setFlowToShare] = useState(null);
    const navigate = useNavigate();

    const loadData = useCallback(async () => {
        setIsLoading(true);
        try {
            // Simulate loading delay for better UX
            await new Promise(resolve => setTimeout(resolve, 800));
            setFlows(demoFlows);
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
                setFlows(prev => prev.filter(f => f.id !== flowId));
                toast.success("Flow deleted successfully.");
            } catch (error) {
                console.error("Failed to delete flow:", error);
                toast.error("Could not delete flow.");
            }
        }
    };

    const handleDuplicate = async (flow) => {
        try {
            const duplicatedFlow = {
                ...flow,
                id: `${flow.id}-copy-${Date.now()}`,
                name: `${flow.name} (Copy)`,
                status: 'draft',
                submissions: 0,
                updated_date: new Date().toISOString(),
                meta: { updatedAt: new Date() }
            };
            setFlows(prev => [duplicatedFlow, ...prev]);
            toast.success("Flow duplicated successfully.");
        } catch (error) {
            console.error("Failed to duplicate flow:", error);
            toast.error("Failed to duplicate flow.");
        }
    };

    const getStatusBadgeVariant = (status) => {
        switch (status) {
            case 'published': return 'default';
            case 'draft': return 'secondary';
            case 'archived': return 'outline';
            default: return 'secondary';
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
                    <p className="text-slate-600 mt-1">Create and manage multi-step forms and interactive processes for your church.</p>
                </div>
                <div className="flex gap-2">
                    <Button variant="outline" asChild>
                        <Link to={createPageUrl('FlowTemplates')}>
                            <FileText className="w-4 h-4 mr-2" />
                            Templates
                        </Link>
                    </Button>
                    <Button onClick={handleCreateNew}>
                        <PlusCircle className="mr-2 h-4 w-4" /> Create New Flow
                    </Button>
                </div>
            </div>

            {flows.length === 0 ? (
                <Card className="text-center py-12">
                    <CardHeader>
                        <CardTitle>No Flows Yet</CardTitle>
                        <CardDescription>Get started by creating your first interactive flow.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="flex gap-3 justify-center">
                            <Button variant="outline" asChild>
                                <Link to={createPageUrl('FlowTemplates')}>Browse Templates</Link>
                            </Button>
                            <Button onClick={handleCreateNew}>Create Your First Flow</Button>
                        </div>
                    </CardContent>
                </Card>
            ) : (
                <>
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {flows.map(flow => {
                            const displayName = flow.meta?.name || flow.name || "Untitled Flow";
                            const displayDescription = flow.meta?.description || flow.description || "No description.";
                            const stepCount = flow.steps?.length || 0;
                            const fieldCount = flow.steps?.reduce((total, step) => total + (step.fields?.length || 0), 0) || 0;
                            
                            return (
                                <Card key={flow.id} className="flex flex-col hover:shadow-lg transition-shadow">
                                    <CardHeader>
                                        <div className="flex justify-between items-start">
                                            <div className="flex items-center gap-2 flex-1">
                                                <FileText className="w-5 h-5 text-blue-600 flex-shrink-0" />
                                                <CardTitle className="pr-2 line-clamp-1">{displayName}</CardTitle>
                                            </div>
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
                                                    <DropdownMenuItem onClick={() => window.open(createPageUrl(`PublicFlow?id=${flow.id}`), '_blank')}>
                                                        <Eye className="mr-2 h-4 w-4" /> Preview
                                                    </DropdownMenuItem>
                                                    <DropdownMenuItem onClick={() => navigate(createPageUrl(`FlowSubmissions/${flow.id}`))}>
                                                        <BarChart3 className="mr-2 h-4 w-4" /> Results ({flow.submissions})
                                                    </DropdownMenuItem>
                                                    <DropdownMenuItem onClick={() => handleDuplicate(flow)}>
                                                        <Copy className="mr-2 h-4 w-4" /> Duplicate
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
                                        <div className="flex items-center gap-2 mt-2">
                                            <Badge variant={getStatusBadgeVariant(flow.status)}>
                                                {flow.status.charAt(0).toUpperCase() + flow.status.slice(1)}
                                            </Badge>
                                            <span className="text-sm text-slate-500">
                                                {stepCount} step{stepCount !== 1 ? 's' : ''} • {fieldCount} fields
                                            </span>
                                        </div>
                                        <CardDescription className="line-clamp-2 mt-2">{displayDescription}</CardDescription>
                                    </CardHeader>
                                    <CardContent className="flex-grow">
                                        <div className="flex items-center justify-between text-sm text-slate-500">
                                            <span>{flow.submissions} submissions</span>
                                            <span>Updated {formatDistanceToNow(new Date(flow.updated_date || flow.meta?.updatedAt), { addSuffix: true })}</span>
                                        </div>
                                    </CardContent>
                                    <CardFooter className="flex gap-2">
                                        <Button 
                                            variant="outline" 
                                            size="sm" 
                                            className="flex-1"
                                            onClick={() => window.open(createPageUrl(`PublicFlow?id=${flow.id}`), '_blank')}
                                        >
                                            <Eye className="w-4 h-4 mr-2" />
                                            Preview
                                        </Button>
                                        <Button 
                                            size="sm" 
                                            className="flex-1"
                                            asChild
                                        >
                                            <Link to={createPageUrl(`FlowBuilder/${flow.id}`)}>
                                                <Edit className="w-4 h-4 mr-2"/> Open Builder
                                            </Link>
                                        </Button>
                                    </CardFooter>
                                </Card>
                            );
                        })}
                    </div>
                    
                    {/* Stats Summary */}
                    <div className="mt-8 grid grid-cols-1 md:grid-cols-4 gap-4">
                        <Card>
                            <CardContent className="p-4">
                                <div className="text-2xl font-bold text-blue-600">{flows.length}</div>
                                <div className="text-sm text-slate-600">Total Flows</div>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardContent className="p-4">
                                <div className="text-2xl font-bold text-green-600">
                                    {flows.filter(f => f.status === 'published').length}
                                </div>
                                <div className="text-sm text-slate-600">Published</div>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardContent className="p-4">
                                <div className="text-2xl font-bold text-orange-600">
                                    {flows.filter(f => f.status === 'draft').length}
                                </div>
                                <div className="text-sm text-slate-600">Drafts</div>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardContent className="p-4">
                                <div className="text-2xl font-bold text-purple-600">
                                    {flows.reduce((sum, flow) => sum + flow.submissions, 0)}
                                </div>
                                <div className="text-sm text-slate-600">Total Submissions</div>
                            </CardContent>
                        </Card>
                    </div>
                </>
            )}
            
            {/* Share Flow Dialog - Simple fallback for missing component */}
            <Dialog open={!!flowToShare} onOpenChange={(open) => !open && setFlowToShare(null)}>
                {flowToShare && (
                    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4">
                        <div className="bg-white rounded-lg p-6 max-w-md w-full">
                            <h3 className="text-lg font-semibold mb-4">Share Flow: {flowToShare.name}</h3>
                            <p className="text-slate-600 mb-4">Share this flow with others using the public URL:</p>
                            <div className="bg-slate-100 p-3 rounded border text-sm font-mono break-all mb-4">
                                {window.location.origin}{createPageUrl(`PublicFlow?id=${flowToShare.id}`)}
                            </div>
                            <div className="flex gap-2">
                                <Button
                                    variant="outline"
                                    onClick={() => {
                                        navigator.clipboard.writeText(
                                            `${window.location.origin}${createPageUrl(`PublicFlow?id=${flowToShare.id}`)}`
                                        );
                                        toast.success('URL copied to clipboard!');
                                    }}
                                >
                                    Copy URL
                                </Button>
                                <Button onClick={() => setFlowToShare(null)}>Close</Button>
                            </div>
                        </div>
                    </div>
                )}
            </Dialog>

        </div>
    );
}