import React from 'react';
import StatsCard from '../dashboard/StatsCard';
import { Mail, Clock, CheckCircle, AlertCircle } from 'lucide-react';

export default function FollowUpStats({ campaigns, followUpLogs, isLoading }) {
  const activeCampaigns = campaigns.filter(c => c.is_active).length;
  const totalSent = followUpLogs.filter(log => log.status === 'sent').length;
  const scheduledLogs = followUpLogs.filter(log => log.status === 'scheduled').length;
  const failedLogs = followUpLogs.filter(log => log.status === 'failed').length;

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {Array(4).fill(0).map((_, i) => (
          <div key={i} className="h-28 bg-slate-200 rounded animate-pulse" />
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      <StatsCard
        title="Active Campaigns"
        value={activeCampaigns}
        icon={Mail}
        trend={`${campaigns.length} total`}
        color="blue"
      />
      <StatsCard
        title="Emails Sent"
        value={totalSent}
        icon={CheckCircle}
        trend="All time"
        color="green"
      />
      <StatsCard
        title="Scheduled"
        value={scheduledLogs}
        icon={Clock}
        trend="Pending send"
        color="teal"
      />
      <StatsCard
        title="Failed"
        value={failedLogs}
        icon={AlertCircle}
        trend="Need attention"
        color="purple"
      />
    </div>
  );
}