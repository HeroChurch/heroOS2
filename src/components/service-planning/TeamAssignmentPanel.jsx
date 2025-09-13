import React, { useState, useMemo } from 'react';
import { ServicePlan } from '@/api/entities';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Users, Mail, CheckCircle, Loader2 } from 'lucide-react';
import { sendVolunteerNotification } from '@/api/functions';

export default function TeamAssignmentPanel({ servicePlan, teamMembers, teamRoles, onSave }) {
  const [assignments, setAssignments] = useState(servicePlan.team_assignments || {});
  const [isSaving, setIsSaving] = useState(false);
  const [notifying, setNotifying] = useState([]);

  const assignedMemberIds = useMemo(() => {
    const ids = new Set();
    Object.values(assignments).forEach(id => {
      if (typeof id === 'string') ids.add(id);
      else if (Array.isArray(id)) id.forEach(i => ids.add(i));
    });
    servicePlan.flow_elements?.forEach(el => {
      el.assigned_team?.forEach(id => ids.add(id));
    });
    return Array.from(ids);
  }, [assignments, servicePlan.flow_elements]);

  const assignedMembers = useMemo(() => {
    return teamMembers.filter(m => assignedMemberIds.includes(m.id));
  }, [teamMembers, assignedMemberIds]);
  
  const handleSaveAssignments = async () => {
    setIsSaving(true);
    try {
      const updatedPlan = await ServicePlan.update(servicePlan.id, { team_assignments: assignments });
      onSave(updatedPlan);
      alert('Team assignments saved!');
    } catch (error) {
      console.error('Failed to save assignments', error);
      alert('Failed to save assignments.');
    }
    setIsSaving(false);
  };
  
  const handleNotify = async (memberIds) => {
    setNotifying(prev => [...prev, ...memberIds]);
    try {
      const { data } = await sendVolunteerNotification({
        servicePlanId: servicePlan.id,
        teamMemberIds: memberIds
      });
      onSave({ ...servicePlan, notified_team_members: data.notified });
    } catch(error) {
      console.error('Failed to send notification', error);
      alert('Failed to send notifications. Please try again.');
    } finally {
      setNotifying(prev => prev.filter(id => !memberIds.includes(id)));
    }
  };

  const handleNotifyAll = () => {
    const unnotified = assignedMemberIds.filter(id => !servicePlan.notified_team_members?.includes(id));
    if (unnotified.length > 0) {
      handleNotify(unnotified);
    }
  };

  const leadershipRoles = [
    { key: 'worship_leader', label: 'Worship Leader' },
    { key: 'speaker', label: 'Speaker/Preacher' },
    { key: 'host', label: 'Host/MC' },
    { key: 'technical_director', label: 'Technical Director' },
  ];

  return (
    <div className="h-full flex flex-col p-6 space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold">Team Assignments</h3>
        <div>
           <Button onClick={handleNotifyAll} variant="outline" size="sm" className="mr-2 gap-2" disabled={notifying.length > 0}>
            {notifying.length > 0 ? <Loader2 className="w-4 h-4 animate-spin" /> : <Mail className="w-4 h-4" />}
            Notify All Unsent
          </Button>
          <Button onClick={handleSaveAssignments} disabled={isSaving}>
            {isSaving ? 'Saving...' : 'Save Assignments'}
          </Button>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {leadershipRoles.map(role => (
          <div key={role.key}>
            <label className="font-medium">{role.label}</label>
            <Select
              value={assignments[role.key] || ''}
              onValueChange={(value) => setAssignments(prev => ({...prev, [role.key]: value}))}
            >
              <SelectTrigger className="mt-1">
                <SelectValue placeholder="Select a team member..." />
              </SelectTrigger>
              <SelectContent>
                {teamMembers.map(member => (
                  <SelectItem key={member.id} value={member.id}>
                    {member.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="w-5 h-5 text-blue-600" />
            Assigned Team ({assignedMembers.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {assignedMembers.map(member => (
            <div key={member.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
              <div className="flex items-center gap-3">
                <Avatar className="w-10 h-10">
                  <AvatarImage src={member.photo_url} />
                  <AvatarFallback>{member.name.split(' ').map(n => n[0]).join('')}</AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-medium">{member.name}</p>
                  <p className="text-sm text-slate-500">{member.email}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                {servicePlan.notified_team_members?.includes(member.id) ? (
                  <Badge variant="secondary" className="text-green-600 gap-1">
                    <CheckCircle className="w-3 h-3" />
                    Notified
                  </Badge>
                ) : (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleNotify([member.id])}
                    disabled={notifying.includes(member.id)}
                    className="gap-2"
                  >
                    {notifying.includes(member.id) ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Mail className="w-4 h-4" />
                    )}
                    Notify
                  </Button>
                )}
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}