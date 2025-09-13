
import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Flow } from '@/api/entities';
import { FlowSubmission } from '@/api/entities';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, Eye, ArrowLeft } from 'lucide-react';
import { format } from 'date-fns';
import { toast } from 'sonner';
import { createPageUrl } from '@/utils';
import SubmissionDetailsDialog from '../components/flows/SubmissionDetailsDialog';
import { exportFlowSubmissions } from '@/api/functions';

export default function FlowSubmissionsPage() {
    const { flowId } = useParams();
    
    const [flow, setFlow] = useState(null);
    const [submissions, setSubmissions] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [selectedSubmission, setSelectedSubmission] = useState(null);
    const [isExporting, setIsExporting] = useState(false);

    const loadData = useCallback(async () => {
        if (!flowId) {
            toast.error("No flow ID provided in URL.");
            setIsLoading(false);
            return;
        }
        setIsLoading(true);
        try {
            const [flowData, submissionsData] = await Promise.all([
                Flow.get(flowId),
                FlowSubmission.filter({ flow_id: flowId }, '-submitted_at')
            ]);
            setFlow(flowData);
            setSubmissions(submissionsData);
        } catch (error) {
            toast.error("Failed to load flow data and submissions.");
            console.error(error);
        } finally {
            setIsLoading(false);
        }
    }, [flowId]);

    useEffect(() => {
        loadData();
    }, [loadData]);

    const handleExport = async () => {
        if (!flowId || !flow) {
            toast.error("Cannot export: Flow ID or flow data is missing.");
            return;
        }

        setIsExporting(true);
        try {
            // The exportFlowSubmissions function is expected to return the raw CSV data
            const response = await exportFlowSubmissions({ flowId });
            
            // Assuming response.data contains the CSV string
            const blob = new Blob([response.data], { type: 'text/csv' });
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            // Sanitize flow name for filename
            const sanitizedFlowName = flow.name.replace(/[^a-zA-Z0-9_]/g, '_');
            a.download = `flow-${sanitizedFlowName}-submissions.csv`;
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(url);
            a.remove();
            
            toast.success("Submissions exported successfully.");
        } catch (error) {
            toast.error("Failed to export submissions.");
            console.error("Export error:", error);
        } finally {
            setIsExporting(false);
        }
    };

    const getStepLabel = (stepId) => {
        return flow?.steps?.find(s => s.id === stepId)?.title || stepId;
    };

    if (isLoading) {
        return <div className="flex h-full items-center justify-center"><Loader2 className="h-8 w-8 animate-spin" /></div>;
    }

    if (!flow) {
        return (
            <div className="p-6 text-center">
                <p>Flow not found.</p>
                <Link to={createPageUrl('Flows')}><Button variant="link">Back to Flows</Button></Link>
            </div>
        );
    }
    
    // Dynamically create columns but limit to first few for overview
    const columns = flow.steps.slice(0, 4).map(step => ({
        id: step.id,
        label: step.title
    }));

    return (
        <div className="p-6 space-y-6">
            <div>
                <Link to={createPageUrl('Flows')} className="flex items-center gap-2 text-sm text-slate-500 hover:text-slate-800 mb-2">
                    <ArrowLeft className="w-4 h-4" />
                    Back to Flows
                </Link>
                <h1 className="text-3xl font-bold">Submissions for "{flow.name}"</h1>
                <p className="text-slate-500 mt-1">Total Submissions: {submissions.length}</p>
            </div>

            <div className="flex justify-end">
                <Button onClick={handleExport} disabled={isExporting || submissions.length === 0}>
                    {isExporting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                    Export CSV
                </Button>
            </div>

            <Card>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Submitted At</TableHead>
                                {columns.map(col => <TableHead key={col.id}>{col.label}</TableHead>)}
                                <TableHead><span className="sr-only">Actions</span></TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {submissions.length > 0 ? submissions.map(sub => (
                                <TableRow key={sub.id}>
                                    <TableCell>{format(new Date(sub.submitted_at), 'MMM d, yyyy h:mm a')}</TableCell>
                                    {columns.map(col => (
                                        <TableCell key={col.id} className="truncate max-w-xs">{sub.responses[col.id] || 'N/A'}</TableCell>
                                    ))}
                                    <TableCell className="text-right">
                                        <Button variant="ghost" size="icon" onClick={() => setSelectedSubmission(sub)}>
                                            <Eye className="w-4 h-4" />
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            )) : (
                                <TableRow>
                                    <TableCell colSpan={columns.length + 2} className="text-center h-24">No submissions yet.</TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

            {selectedSubmission && (
                <SubmissionDetailsDialog
                    submission={selectedSubmission}
                    flow={flow}
                    isOpen={!!selectedSubmission}
                    onOpenChange={() => setSelectedSubmission(null)}
                />
            )}
        </div>
    );
}
