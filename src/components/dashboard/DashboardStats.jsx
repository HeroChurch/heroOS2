import React from 'react';
import { isToday, parseISO } from 'date-fns';
import StatsCard from './StatsCard';
import { Calendar, Users, CheckCircle, Clock } from 'lucide-react';

export default function DashboardStats({ data }) {
  // Safely access visits from the data prop, defaulting to an empty array
  const visits = data?.visits || [];

  const upcomingVisits = visits
    .filter(v => {
        try {
            return v.visit_date && new Date(v.visit_date) >= new Date() && v.status === 'confirmed';
        } catch(e) {
            console.warn("Invalid date for upcoming visit filter:", v.visit_date);
            return false;
        }
    });
  
  const todayVisits = visits.filter(visit => {
    try {
      return isToday(parseISO(visit.visit_date)) && visit.status === 'confirmed';
    } catch (e) {
      return false;
    }
  });

  const completedVisits = visits.filter(visit => visit.status === 'completed');

  const stats = [
    {
      title: "Today's Visits",
      value: todayVisits.length,
      icon: Calendar,
      color: "blue"
    },
    {
      title: "Upcoming Visits",
      value: upcomingVisits.length,
      icon: Clock,
      color: "teal"
    },
    {
      title: "Completed Visits",
      value: completedVisits.length,
      icon: CheckCircle,
      color: "green"
    },
    {
      title: "Total Visitors",
      value: visits.length,
      icon: Users,
      color: "purple"
    }
  ];

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat) => (
        <StatsCard
          key={stat.title}
          title={stat.title}
          value={stat.value}
          icon={stat.icon}
          color={stat.color}
        />
      ))}
    </div>
  );
}