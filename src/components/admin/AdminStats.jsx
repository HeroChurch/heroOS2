
import React from 'react';
import StatsCard from '../dashboard/StatsCard';
import { Shield, Users, Calendar } from 'lucide-react';

export default function AdminStats({ clients, visits, subscriptions }) {
  const totalClients = clients.length;
  const activeSubscriptions = subscriptions.filter(s => s.status === 'active' || s.status === 'trialing');
  const activeClients = activeSubscriptions.length;
  const totalVisits = visits.length;

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      <StatsCard
        title="Total Clients"
        value={totalClients}
        icon={Shield}
        trend={`${activeClients} active`}
        color="purple"
      />
      <StatsCard
        title="Total Visits"
        value={totalVisits}
        icon={Calendar}
        trend="Across all clients"
        color="blue"
      />
      <StatsCard
        title="Active Subscriptions"
        value={activeClients}
        icon={Users}
        trend={`${((activeClients / totalClients) * 100 || 0).toFixed(0)}% of total`}
        color="teal"
      />
    </div>
  );
}
