
import React, { useState } from 'react';
import { SmallGroupSignUp } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { 
  CheckCircle, 
  XCircle, 
  Clock, 
  Mail, 
  Phone, 
  User,
  MessageSquare
} from 'lucide-react';
import { format } from 'date-fns';

export default function SmallGroupSignUpsList({ group, signUps, onRefresh }) {
  const [updatingIds, setUpdatingIds] = useState(new Set());

  const handleStatusUpdate = async (signUpId, newStatus) => {
    setUpdatingIds(prev => new Set([...prev, signUpId]));
    try {
      await SmallGroupSignUp.update(signUpId, { status: newStatus });
      
      // If approving, send the detailed location info to the participant
      if (newStatus === 'approved') {
        // This would typically trigger an email with full address/meeting link
        console.log('Member approved - they should receive location details via email');
      }
      
      onRefresh();
    } catch (error) {
      console.error('Failed to update sign-up status:', error);
    } finally {
      setUpdatingIds(prev => {
        const newSet = new Set(prev);
        newSet.delete(signUpId);
        return newSet;
      });
    }
  };

  const getStatusBadge = (status) => {
    const badges = {
      pending: <Badge className="bg-yellow-100 text-yellow-800"><Clock className="w-3 h-3 mr-1" /> Pending</Badge>,
      approved: <Badge className="bg-green-100 text-green-800"><CheckCircle className="w-3 h-3 mr-1" /> Approved</Badge>,
      declined: <Badge className="bg-red-100 text-red-800"><XCircle className="w-3 h-3 mr-1" /> Declined</Badge>
    };
    return badges[status] || badges.pending;
  };

  if (signUps.length === 0) {
    return (
      <div className="text-center py-8">
        <User className="w-12 h-12 text-slate-300 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-slate-900 mb-2">No Sign-ups Yet</h3>
        <p className="text-slate-500">When people sign up for this group, they'll appear here.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4 max-h-96 overflow-y-auto">
      {signUps.map(signUp => (
        <Card key={signUp.id} className="border-0 shadow-sm">
          <CardContent className="p-4">
            <div className="flex justify-between items-start mb-3">
              <div>
                <h4 className="font-medium text-slate-900">{signUp.participant_name}</h4>
                <div className="flex items-center gap-4 text-sm text-slate-500 mt-1">
                  <div className="flex items-center gap-1">
                    <Mail className="w-4 h-4" />
                    {signUp.participant_email}
                  </div>
                  {signUp.participant_phone && (
                    <div className="flex items-center gap-1">
                      <Phone className="w-4 h-4" />
                      {signUp.participant_phone}
                    </div>
                  )}
                </div>
              </div>
              {getStatusBadge(signUp.status)}
            </div>

            {signUp.age_range && (
              <p className="text-sm text-slate-600 mb-2">
                <strong>Age:</strong> {signUp.age_range}
              </p>
            )}

            {signUp.how_did_you_hear && (
              <p className="text-sm text-slate-600 mb-2">
                <strong>How they heard:</strong> {signUp.how_did_you_hear}
              </p>
            )}

            {signUp.questions_comments && (
              <div className="bg-slate-50 p-3 rounded-lg mb-3">
                <div className="flex items-start gap-2">
                  <MessageSquare className="w-4 h-4 text-slate-400 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-slate-700">Questions/Comments:</p>
                    <p className="text-sm text-slate-600 mt-1">{signUp.questions_comments}</p>
                  </div>
                </div>
              </div>
            )}

            <div className="flex justify-between items-center">
              <p className="text-xs text-slate-400">
                Submitted {format(new Date(signUp.created_date), 'MMM d, yyyy')}
              </p>
              
              {signUp.status === 'pending' && (
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleStatusUpdate(signUp.id, 'declined')}
                    disabled={updatingIds.has(signUp.id)}
                    className="text-red-600 hover:text-red-700"
                  >
                    <XCircle className="w-4 h-4 mr-1" />
                    Decline
                  </Button>
                  <Button
                    size="sm"
                    onClick={() => handleStatusUpdate(signUp.id, 'approved')}
                    disabled={updatingIds.has(signUp.id)}
                    className="bg-green-600 hover:bg-green-700"
                  >
                    <CheckCircle className="w-4 h-4 mr-1" />
                    Approve
                  </Button>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
