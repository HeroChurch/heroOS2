import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Users, Heart, Shield, Clock, CheckCircle, AlertTriangle } from 'lucide-react';

export default function VolunteerStats({ opportunities, interests, isLoading }) {
  const stats = {
    totalOpportunities: opportunities.length,
    activeOpportunities: opportunities.filter(o => o.is_active).length,
    totalApplications: interests.length,
    pendingReview: interests.filter(i => i.status === 'submitted' || i.status === 'under_review').length,
    backgroundChecksPending: interests.filter(i => i.background_check?.status === 'pending' || i.background_check?.status === 'in_progress').length,
    approved: interests.filter(i => i.status === 'approved').length,
    needsBackgroundCheck: opportunities.filter(o => o.requires_background_check).length
  };

  const statCards = [
    {
      title: 'Active Opportunities',
      value: stats.activeOpportunities,
      total: stats.totalOpportunities,
      icon: <Heart className="w-5 h-5 text-blue-600" />,
      bgColor: 'bg-blue-100'
    },
    {
      title: 'Total Applications',
      value: stats.totalApplications,
      icon: <Users className="w-5 h-5 text-green-600" />,
      bgColor: 'bg-green-100'
    },
    {
      title: 'Pending Review',
      value: stats.pendingReview,
      icon: <Clock className="w-5 h-5 text-yellow-600" />,
      bgColor: 'bg-yellow-100'
    },
    {
      title: 'Background Checks',
      value: stats.backgroundChecksPending,
      icon: <Shield className="w-5 h-5 text-orange-600" />,
      bgColor: 'bg-orange-100'
    },
    {
      title: 'Approved Volunteers',
      value: stats.approved,
      icon: <CheckCircle className="w-5 h-5 text-green-600" />,
      bgColor: 'bg-green-100'
    },
    {
      title: 'Youth/Kids Roles',
      value: stats.needsBackgroundCheck,
      icon: <Shield className="w-5 h-5 text-purple-600" />,
      bgColor: 'bg-purple-100'
    }
  ];

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {[...Array(6)].map((_, i) => (
          <Card key={i} className="border-0 shadow-sm">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className="space-y-2">
                  <div className="h-4 bg-slate-200 rounded animate-pulse w-24"></div>
                  <div className="h-8 bg-slate-200 rounded animate-pulse w-16"></div>
                </div>
                <div className="w-12 h-12 bg-slate-200 rounded-full animate-pulse"></div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {statCards.map((stat, index) => (
        <Card key={index} className="border-0 shadow-sm hover:shadow-lg transition-shadow">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600">{stat.title}</p>
                <p className="text-3xl font-bold text-slate-900">
                  {stat.value}
                  {stat.total && <span className="text-lg text-slate-500">/{stat.total}</span>}
                </p>
              </div>
              <div className={`w-12 h-12 ${stat.bgColor} rounded-full flex items-center justify-center`}>
                {stat.icon}
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}