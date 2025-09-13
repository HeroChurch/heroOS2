import React, { useState, useEffect } from 'react';
import { BaptismPrepProgress, BaptismSignUp } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  Mail, 
  Phone, 
  Calendar, 
  MapPin, 
  CheckCircle, 
  Clock, 
  User, 
  Heart,
  MessageSquare
} from 'lucide-react';
import { format } from 'date-fns';

export default function BaptismCandidateDetails({ candidate, prepSteps, onUpdate, onClose }) {
  const [progress, setProgress] = useState([]);
  const [notes, setNotes] = useState(candidate.notes || '');
  const [status, setStatus] = useState(candidate.status);
  const [scheduledDate, setScheduledDate] = useState(candidate.scheduled_date || '');
  const [scheduledTime, setScheduledTime] = useState(candidate.scheduled_time || '');
  const [baptizingPastor, setBaptizingPastor] = useState(candidate.baptizing_pastor || '');

  useEffect(() => {
    loadProgress();
  }, [candidate.id]);

  const loadProgress = async () => {
    try {
      const progressData = await BaptismPrepProgress.filter({
        baptism_signup_id: candidate.id
      });
      setProgress(progressData);
    } catch (error) {
      console.error('Failed to load progress:', error);
    }
  };

  const handleSave = async () => {
    try {
      await BaptismSignUp.update(candidate.id, {
        notes,
        status,
        scheduled_date: scheduledDate,
        scheduled_time: scheduledTime,
        baptizing_pastor: baptizingPastor
      });
      onUpdate();
      onClose();
    } catch (error) {
      console.error('Failed to update candidate:', error);
    }
  };

  const getStepProgress = (stepId) => {
    return progress.find(p => p.prep_step_id === stepId);
  };

  const getProgressBadge = (stepId) => {
    const stepProgress = getStepProgress(stepId);
    if (!stepProgress) return <Badge variant="outline">Pending</Badge>;
    
    switch (stepProgress.status) {
      case 'sent':
        return <Badge className="bg-blue-100 text-blue-800">Sent</Badge>;
      case 'viewed':
        return <Badge className="bg-yellow-100 text-yellow-800">Viewed</Badge>;
      case 'completed':
        return <Badge className="bg-green-100 text-green-800">Completed</Badge>;
      case 'skipped':
        return <Badge variant="outline">Skipped</Badge>;
      default:
        return <Badge variant="outline">Pending</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Candidate Info */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User className="w-5 h-5" />
            Candidate Information
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <User className="w-4 h-4 text-slate-500" />
                <span className="font-medium">{candidate.candidate_name}</span>
                <span className="text-slate-500">({candidate.candidate_age} years old)</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-slate-500" />
                <span>{candidate.candidate_email}</span>
              </div>
              {candidate.candidate_phone && (
                <div className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-slate-500" />
                  <span>{candidate.candidate_phone}</span>
                </div>
              )}
              {candidate.campus && (
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-slate-500" />
                  <span>{candidate.campus}</span>
                </div>
              )}
            </div>
            
            <div className="space-y-3">
              {candidate.guardian_name && (
                <div>
                  <p className="text-sm font-medium text-slate-700">Guardian:</p>
                  <p className="text-sm text-slate-600">{candidate.guardian_name}</p>
                  <p className="text-sm text-slate-600">{candidate.guardian_email}</p>
                </div>
              )}
              {candidate.preferred_date && (
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-slate-500" />
                  <span>Preferred: {format(new Date(candidate.preferred_date), 'MMM d, yyyy')}</span>
                </div>
              )}
            </div>
          </div>

          {candidate.baptism_story && (
            <div className="mt-4">
              <div className="flex items-center gap-2 mb-2">
                <Heart className="w-4 h-4 text-slate-500" />
                <span className="font-medium">Baptism Story:</span>
              </div>
              <div className="bg-slate-50 p-3 rounded-lg">
                <p className="text-slate-700 text-sm">{candidate.baptism_story}</p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Preparation Progress */}
      <Card>
        <CardHeader>
          <CardTitle>Preparation Progress</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {prepSteps.map((step, index) => {
              const stepProgress = getStepProgress(step.id);
              return (
                <div key={step.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center font-semibold text-blue-600">
                      {step.order}
                    </div>
                    <div>
                      <h4 className="font-medium text-slate-900">{step.name}</h4>
                      <p className="text-sm text-slate-600">{step.description}</p>
                      {stepProgress?.sent_date && (
                        <p className="text-xs text-slate-500">
                          Sent: {format(new Date(stepProgress.sent_date), 'MMM d, yyyy')}
                        </p>
                      )}
                    </div>
                  </div>
                  {getProgressBadge(step.id)}
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Scheduling & Status */}
      <Card>
        <CardHeader>
          <CardTitle>Baptism Scheduling</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label>Status</Label>
              <Select value={status} onValueChange={setStatus}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="submitted">Submitted</SelectItem>
                  <SelectItem value="approved">Approved</SelectItem>
                  <SelectItem value="scheduled">Scheduled</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="declined">Declined</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Scheduled Date</Label>
              <Input
                type="date"
                value={scheduledDate}
                onChange={(e) => setScheduledDate(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>Scheduled Time</Label>
              <Input
                type="time"
                value={scheduledTime}
                onChange={(e) => setScheduledTime(e.target.value)}
              />
            </div>
          </div>
          
          <div className="space-y-2">
            <Label>Baptizing Pastor</Label>
            <Input
              value={baptizingPastor}
              onChange={(e) => setBaptizingPastor(e.target.value)}
              placeholder="Pastor's name"
            />
          </div>
        </CardContent>
      </Card>

      {/* Notes */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageSquare className="w-5 h-5" />
            Staff Notes
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Add notes about this candidate..."
            rows={4}
          />
        </CardContent>
      </Card>

      {/* Actions */}
      <div className="flex justify-end gap-3">
        <Button variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button onClick={handleSave} className="bg-blue-600 hover:bg-blue-700">
          Save Changes
        </Button>
      </div>
    </div>
  );
}