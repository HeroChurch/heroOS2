import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { format } from 'date-fns';

export default function SubmissionDetailsDialog({ submission, flow, isOpen, onOpenChange }) {
    if (!submission || !flow) return null;

    const getStepTitle = (stepId) => {
        const step = flow.steps.find(s => s.id === stepId);
        return step ? step.title : 'Unknown Question';
    };

    return (
        <Dialog open={isOpen} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-2xl">
                <DialogHeader>
                    <DialogTitle>Submission Details</DialogTitle>
                    <DialogDescription>
                        Submitted on {format(new Date(submission.submitted_at), 'PPP p')}
                    </DialogDescription>
                </DialogHeader>
                <div className="py-4 space-y-4 max-h-[60vh] overflow-y-auto">
                    {Object.entries(submission.responses).map(([stepId, answer]) => (
                        <div key={stepId} className="p-3 bg-slate-50 rounded-lg">
                            <Label className="font-semibold text-slate-700">{getStepTitle(stepId)}</Label>
                            <p className="text-slate-900 mt-1 whitespace-pre-wrap">{String(answer) || '(No answer provided)'}</p>
                        </div>
                    ))}
                </div>
            </DialogContent>
        </Dialog>
    );
}