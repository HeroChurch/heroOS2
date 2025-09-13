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

// Demo flows data with comprehensive examples
const demoFlows = [
  {
    id: 'plan-your-visit-flow',
    name: 'Plan Your Visit',
    description: 'Help first-time visitors plan their church visit with personalized information collection.',
    type: 'form',
    status: 'published',
    steps: [{
      id: 'step1',
      label: 'Contact Information',
      fields: [
        { id: 'name', label: 'Full Name', inputType: 'text' },
        { id: 'email', label: 'Email', inputType: 'email' },
        { id: 'phone', label: 'Phone', inputType: 'phone' },
        { id: 'visit_date', label: 'Preferred Visit Date', inputType: 'choice' },
        { id: 'service_time', label: 'Service Time', inputType: 'choice' },
        { id: 'family_size', label: 'Group Size', inputType: 'number' },
        { id: 'special_needs', label: 'Special Needs', inputType: 'textarea' }
      ]
    }],
    submissions: 342,
    updated_date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
    meta: { updatedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) }
  },
  {
    id: 'new-member-onboarding',
    name: 'New Member Onboarding',
    description: 'Multi-step process to gather information from new members and connect them to ministries.',
    type: 'form',
    status: 'published',
    steps: [
      {
        id: 'step1',
        label: 'Personal Information',
        fields: [
          { id: 'full_name', label: 'Full Name', inputType: 'text' },
          { id: 'email', label: 'Email Address', inputType: 'email' },
          { id: 'phone', label: 'Phone Number', inputType: 'phone' },
          { id: 'address', label: 'Address', inputType: 'textarea' },
          { id: 'birthdate', label: 'Birth Date', inputType: 'date' }
        ]
      },
      {
        id: 'step2',
        label: 'Spiritual Journey',
        fields: [
          { id: 'baptism_status', label: 'Baptism Status', inputType: 'choice' },
          { id: 'previous_church', label: 'Previous Church', inputType: 'text' },
          { id: 'spiritual_background', label: 'Spiritual Background', inputType: 'textarea' }
        ]
      },
      {
        id: 'step3',
        label: 'Ministry Interests',
        fields: [
          { id: 'volunteer_interests', label: 'Volunteer Interests', inputType: 'multi-choice' },
          { id: 'skills_talents', label: 'Skills & Talents', inputType: 'textarea' },
          { id: 'availability', label: 'Availability', inputType: 'multi-choice' },
          { id: 'small_group_interest', label: 'Small Group Interest', inputType: 'choice' },
          { id: 'additional_info', label: 'Additional Information', inputType: 'textarea' }
        ]
      }
    ],
    submissions: 128,
    updated_date: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString(),
    meta: { updatedAt: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000) }
  },
  {
    id: 'volunteer-application',
    name: 'Volunteer Application',
    description: 'Comprehensive volunteer application with background check consent and ministry preferences.',
    type: 'form',
    status: 'published',
    steps: [
      {
        id: 'step1',
        label: 'Basic Information',
        fields: [
          { id: 'full_name', label: 'Full Name', inputType: 'text' },
          { id: 'email', label: 'Email Address', inputType: 'email' },
          { id: 'phone', label: 'Phone Number', inputType: 'phone' },
          { id: 'address', label: 'Home Address', inputType: 'textarea' },
          { id: 'emergency_contact', label: 'Emergency Contact', inputType: 'text' },
          { id: 'emergency_phone', label: 'Emergency Contact Phone', inputType: 'phone' }
        ]
      },
      {
        id: 'step2',
        label: 'Ministry Preferences',
        fields: [
          { id: 'ministry_areas', label: 'Ministry Areas of Interest', inputType: 'multi-choice' },
          { id: 'age_groups', label: 'Preferred Age Groups', inputType: 'multi-choice' },
          { id: 'skills', label: 'Special Skills', inputType: 'textarea' },
          { id: 'experience', label: 'Previous Ministry Experience', inputType: 'textarea' }
        ]
      },
      {
        id: 'step3',
        label: 'Availability & Commitment',
        fields: [
          { id: 'availability_days', label: 'Available Days', inputType: 'multi-choice' },
          { id: 'availability_times', label: 'Available Times', inputType: 'multi-choice' },
          { id: 'commitment_level', label: 'Commitment Level', inputType: 'choice' },
          { id: 'start_date', label: 'Preferred Start Date', inputType: 'date' }
        ]
      },
      {
        id: 'step4',
        label: 'Background & References',
        fields: [
          { id: 'background_check_consent', label: 'Background Check Consent', inputType: 'choice' },
          { id: 'reference1_name', label: 'Reference 1 Name', inputType: 'text' },
          { id: 'reference1_phone', label: 'Reference 1 Phone', inputType: 'phone' },
          { id: 'reference2_name', label: 'Reference 2 Name', inputType: 'text' },
          { id: 'reference2_phone', label: 'Reference 2 Phone', inputType: 'phone' },
          { id: 'additional_info', label: 'Additional Information', inputType: 'textarea' }
        ]
      }
    ],
    submissions: 89,
    updated_date: new Date(Date.now() - 21 * 24 * 60 * 60 * 1000).toISOString(),
    meta: { updatedAt: new Date(Date.now() - 21 * 24 * 60 * 60 * 1000) }
  },
  {
    id: 'prayer-request-form',
    name: 'Prayer Request Form',
    description: 'Simple form for congregation members to submit prayer requests.',
    type: 'form',
    status: 'published',
    steps: [{
      id: 'step1',
      label: 'Prayer Request',
      fields: [
        { id: 'requester_name', label: 'Your Name (optional)', inputType: 'text' },
        { id: 'request_type', label: 'Type of Request', inputType: 'choice' },
        { id: 'prayer_request', label: 'Prayer Request', inputType: 'textarea' },
        { id: 'privacy_level', label: 'Privacy Level', inputType: 'choice' }
      ]
    }],
    submissions: 567,
    updated_date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    meta: { updatedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000) }
  },
  {
    id: 'event-feedback-survey',
    name: 'Event Feedback Survey',
    description: 'Post-event feedback collection with rating scales and open-ended questions.',
    type: 'form',
    status: 'draft',
    steps: [
      {
        id: 'step1',
        label: 'Event Experience',
        fields: [
          { id: 'overall_rating', label: 'Overall Experience Rating', inputType: 'choice' },
          { id: 'event_quality', label: 'Event Quality', inputType: 'choice' },
          { id: 'organization_rating', label: 'Organization Rating', inputType: 'choice' },
          { id: 'venue_rating', label: 'Venue Rating', inputType: 'choice' }
        ]
      },
      {
        id: 'step2',
        label: 'Detailed Feedback',
        fields: [
          { id: 'best_part', label: 'Best Part of the Event', inputType: 'textarea' },
          { id: 'improvements', label: 'Suggestions for Improvement', inputType: 'textarea' },
          { id: 'future_events', label: 'Future Event Interests', inputType: 'multi-choice' },
          { id: 'additional_comments', label: 'Additional Comments', inputType: 'textarea' }
        ]
      }
    ],
    submissions: 0,
    updated_date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    meta: { updatedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000) }
  },
  {
    id: 'small-group-signup',
    name: 'Small Group Sign-up',
    description: 'Help members find and join small groups based on their interests and availability.',
    type: 'form',
    status: 'published',
    steps: [
      {
        id: 'step1',
        label: 'Personal Information',
        fields: [
          { id: 'full_name', label: 'Full Name', inputType: 'text' },
          { id: 'email', label: 'Email Address', inputType: 'email' },
          { id: 'phone', label: 'Phone Number', inputType: 'phone' },
          { id: 'age_group', label: 'Age Group', inputType: 'choice' }
        ]
      },
      {
        id: 'step2',
        label: 'Group Preferences',
        fields: [
          { id: 'group_type', label: 'Type of Small Group', inputType: 'choice' },
          { id: 'study_topics', label: 'Preferred Study Topics', inputType: 'multi-choice' },
          { id: 'meeting_day', label: 'Preferred Meeting Day', inputType: 'choice' },
          { id: 'meeting_time', label: 'Preferred Meeting Time', inputType: 'choice' },
          { id: 'location_preference', label: 'Location Preference', inputType: 'choice' },
          { id: 'childcare_needed', label: 'Childcare Needed', inputType: 'choice' },
          { id: 'additional_info', label: 'Additional Information', inputType: 'textarea' },
          { id: 'group_leadership_interest', label: 'Interest in Group Leadership', inputType: 'choice' }
        ]
      }
    ],
    submissions: 234,
    updated_date: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
    meta: { updatedAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000) }
  }
];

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