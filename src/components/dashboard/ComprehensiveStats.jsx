
import React from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import {
  ArrowRight,
  BookOpen,
  Calendar,
  CheckCircle,
  Clock,
  Heart,
  Ticket,
  TrendingUp,
  UserPlus,
  Users
} from "lucide-react";
import { isToday, parseISO, addDays } from "date-fns"; // Corrected from date-ns to date-fns

export default function ComprehensiveStats({ data, isLoading }) {
  if (isLoading) {
    return (
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="h-28 bg-slate-200 rounded-lg animate-pulse" />
        ))}
      </div>
    );
  }

  // Calculate stats for the upcoming week
  const now = new Date();
  const nextSevenDays = addDays(now, 7);
  
  const thisWeeksVisits = (data.visits || []).filter(visit => {
    if (!visit.visit_date) return false;
    try {
      const visitDate = parseISO(visit.visit_date);
      // Ensure visitDate is not in the past and is within the next 7 days, and status is confirmed
      return visitDate >= now && visitDate <= nextSevenDays && visit.status === 'confirmed';
    } catch (e) {
      return false;
    }
  });

  const activeEvents = data.events.filter(event => 
    new Date(event.start_date) >= new Date() && event.is_active
  );

  const activeSmallGroups = data.smallGroups.filter(group => group.is_open);

  const pendingItems = [
    ...(data.baptismSignUps || []).filter(b => b.status === 'submitted'),
    ...(data.prayerRequests || []).filter(p => p.status === 'pending'),
    ...(data.volunteerInterests || []).filter(v => v.status === 'submitted')
  ];

  const stats = [
    {
      title: "This Week's Visitors",
      value: thisWeeksVisits.length,
      icon: Calendar,
      color: "blue",
      description: "Confirmed for this week",
      link: createPageUrl("Visits")
    },
    {
      title: "Active Events",
      value: activeEvents.length,
      icon: Ticket,
      color: "teal",
      description: "Upcoming & accepting registrations",
      link: createPageUrl("Events")
    },
    {
      title: "Small Groups",
      value: activeSmallGroups.length,
      icon: UserPlus,
      color: "purple",
      description: "Open for new members",
      link: createPageUrl("SmallGroups")
    },
    {
      title: "Pending Items",
      value: pendingItems.length,
      icon: Clock,
      color: "amber",
      description: "Require your attention",
      link: createPageUrl("PrayerRequests") // A sensible default link for pending items
    }
  ];

  const colorClasses = {
    blue: "text-blue-600 bg-blue-100",
    teal: "text-teal-600 bg-teal-100", 
    purple: "text-purple-600 bg-purple-100",
    amber: "text-amber-600 bg-amber-100",
    green: "text-green-600 bg-green-100"
  };

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat) => (
        <Link to={stat.link} key={stat.title} className="block hover:-translate-y-1 transition-transform duration-300">
          <Card className="border-0 shadow-lg bg-card text-card-foreground h-full">
            <CardContent className="p-6 flex flex-col justify-between h-full">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">{stat.title}</p>
                  <p className="text-3xl font-bold text-foreground mt-1">{stat.value}</p>
                </div>
                <div className={`p-3 rounded-xl ${colorClasses[stat.color]}`}>
                  <stat.icon className="w-6 h-6" />
                </div>
              </div>
              <div className="flex items-center text-xs text-muted-foreground mt-4">
                  <span>{stat.description}</span>
                  <ArrowRight className="w-4 h-4 ml-auto text-primary" />
              </div>
            </CardContent>
          </Card>
        </Link>
      ))}
    </div>
  );
}
