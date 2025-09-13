
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge"; // Retained as per original file, though not directly used in new logic
import { Users, Ticket, UserPlus, Heart, MessageCircle } from "lucide-react"; // Updated icon imports to match new activity types
import { format } from "date-fns";

export default function RecentActivity({ data, isLoading }) {
  if (isLoading) {
    return (
      <Card className="border-0 shadow-lg bg-card">
        <CardHeader>
          <CardTitle className="text-xl font-bold text-foreground">Recent Activity</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="animate-pulse">
              <div className="h-4 bg-slate-200 rounded w-3/4 mb-2"></div>
              <div className="h-3 bg-slate-200 rounded w-1/2"></div>
            </div>
          ))}
        </CardContent>
      </Card>
    );
  }

  // Combine all recent activities with timestamps and apply robust date validation
  const activities = [
    ...(data.visits || []).map(v => ({ type: 'visit', ...v, timestamp: v.created_date })),
    ...(data.events || []).map(e => ({ type: 'event', ...e, timestamp: e.created_date })),
    ...(data.volunteerInterests || []).map(vi => ({ type: 'volunteer', ...vi, timestamp: vi.created_date })),
    ...(data.baptismSignUps || []).map(b => ({ type: 'baptism', ...b, timestamp: b.created_date })),
    ...(data.socialInteractions || []).map(s => ({ type: 'social', ...s, timestamp: s.timestamp }))
  ]
  .filter(activity => {
      // Filter out activities with missing or invalid timestamps
      if (!activity.timestamp) return false;
      const activityDate = new Date(activity.timestamp);
      return !isNaN(activityDate.getTime()); // Check if the date is valid
  })
  .map(activity => {
    let title = '', subtitle = '', icon = Users, color = ''; // Default icon is Users
    switch (activity.type) {
      case 'visit':
        title = `New Visitor: ${activity.visitor_name}`;
        subtitle = `Scheduled for ${activity.campus || 'N/A'}`; // Added fallback for campus
        icon = Users;
        color = 'bg-blue-100 text-blue-600';
        break;
      case 'event':
        title = `New Event: ${activity.name}`;
        subtitle = `Starts ${format(new Date(activity.start_date), 'MMM d')}`;
        icon = Ticket;
        color = 'bg-purple-100 text-purple-600';
        break;
      case 'volunteer':
        title = `New Volunteer Interest`;
        subtitle = `${activity.personal_info?.full_name || 'Anonymous'}`; // Added fallback for full_name
        icon = UserPlus;
        color = 'bg-amber-100 text-amber-600';
        break;
      case 'baptism':
        title = `New Baptism Request`;
        subtitle = `${activity.candidate_name || 'Anonymous'}`; // Added fallback for candidate_name
        icon = Heart;
        color = 'bg-teal-100 text-teal-600';
        break;
      case 'social':
        title = `New Social Interaction`;
        subtitle = `From ${activity.sender_name || 'Unknown'} on ${activity.type || 'N/A'}`; // Added fallbacks
        icon = MessageCircle;
        color = 'bg-pink-100 text-pink-600';
        break;
      default:
        return null; // Filter out activities with unhandled types
    }
    return { ...activity, title, subtitle, icon, color };
  }).filter(Boolean); // Filter out any null entries resulting from the default case

  // Sort by most recent timestamp
  activities.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  
  // Take top 8 most recent activities
  const recentActivities = activities.slice(0, 8);

  return (
    <Card className="border-0 shadow-lg bg-card text-card-foreground">
      <CardHeader>
        <CardTitle className="text-xl font-bold text-foreground">Recent Activity</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {recentActivities.length > 0 ? (
          recentActivities.map((activity, index) => (
            <div key={index} className="flex items-start gap-3 p-3 bg-muted rounded-lg">
              <div className={`p-2 rounded-lg ${activity.color}`}>
                <activity.icon className="w-4 h-4" />
              </div>
              <div className="flex-1">
                <p className="font-medium text-foreground">{activity.title}</p>
                <p className="text-sm text-muted-foreground">{activity.subtitle}</p>
                <p className="text-xs text-muted-foreground mt-1">
                  {/* Format timestamp for display, it's guaranteed to be a valid date after filtering */}
                  {format(new Date(activity.timestamp), 'MMM d, h:mm a')}
                </p>
              </div>
            </div>
          ))
        ) : (
          <div className="text-center py-8">
            <Users className="w-12 h-12 text-muted-foreground/30 mx-auto mb-4" />
            <p className="text-muted-foreground">No recent activity yet</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
