
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Mail, MessageSquare, Edit, Trash2, Clock, Calendar } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function FollowUpCampaignList({ campaigns, onEdit, onDelete, onToggleActive, isLoading }) {
  const getTriggerLabel = (campaign) => {
    const labels = {
      visit_completed: 'After visit completed',
      visit_confirmed: 'After visit confirmed',
      days_after_visit: 'Days after visit',
      connection_card_submitted: 'After connection card submitted'
    };
    return `${labels[campaign.trigger_event] || campaign.trigger_event} (${campaign.delay_days} day${campaign.delay_days !== 1 ? 's' : ''} delay)`;
  };

  if (isLoading) {
    return (
      <Card className="border-0 shadow-sm">
        <CardContent className="p-6 space-y-4">
          {Array(3).fill(0).map((_, i) => (
            <Skeleton key={i} className="h-24 w-full" />
          ))}
        </CardContent>
      </Card>
    );
  }

  if (campaigns.length === 0) {
    return (
      <Card className="border-0 shadow-sm">
        <CardContent className="p-12 text-center">
          <Mail className="w-12 h-12 text-slate-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-slate-900 mb-2">No Follow-up Campaigns</h3>
          <p className="text-slate-500">
            Create your first automated follow-up campaign to start nurturing visitor relationships.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Mail className="w-5 h-5 text-blue-600" />
          Follow-up Campaigns
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {campaigns.map((campaign) => (
          <div key={campaign.id} className="p-4 border border-slate-200 rounded-xl bg-white hover:shadow-sm transition-shadow">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1 space-y-2">
                <div className="flex items-center gap-3">
                  <h3 className="font-semibold text-slate-900">{campaign.name}</h3>
                  <Badge className={campaign.is_active ? "bg-green-100 text-green-800" : "bg-slate-100 text-slate-800"}>
                    {campaign.is_active ? 'Active' : 'Inactive'}
                  </Badge>
                </div>
                
                <p className="text-sm text-slate-600 font-medium">{campaign.email_subject}</p>
                
                <div className="flex items-center gap-4 text-xs text-slate-500">
                  <div className="flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    <span>{getTriggerLabel(campaign)}</span>
                  </div>
                  {campaign.send_sms && (
                    <div className="flex items-center gap-1">
                      <MessageSquare className="w-3 h-3" />
                      <span>SMS enabled</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <div className="flex items-center gap-2">
                  <Switch
                    checked={campaign.is_active}
                    onCheckedChange={() => onToggleActive(campaign)}
                    size="sm"
                  />
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => onEdit(campaign)}
                  className="text-slate-400 hover:text-slate-600"
                >
                  <Edit className="w-4 h-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => onDelete(campaign.id)}
                  className="text-slate-400 hover:text-red-600"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
