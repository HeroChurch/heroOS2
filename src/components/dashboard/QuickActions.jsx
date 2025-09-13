import React from 'react';
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Plus, UserPlus, Calendar, Heart, Ticket } from "lucide-react";

export default function QuickActions({ clientExists }) {
  const quickActions = [
    {
      label: "Create Event",
      icon: Ticket,
      href: createPageUrl("Events"),
      disabled: !clientExists,
      primary: true
    },
    {
      label: "View Prayer Requests",
      icon: Heart,
      href: createPageUrl("PrayerRequests"),
      disabled: !clientExists
    },
    {
      label: "Add Visitor",
      icon: Plus,
      href: createPageUrl("Visits"),
      disabled: !clientExists
    }
  ];

  return (
    <div className="flex gap-3 flex-wrap">
      {quickActions.map((action) => (
        <Link key={action.label} to={action.href}>
          <Button 
            variant={action.primary ? "default" : "outline"}
            className={`gap-2 ${action.primary ? 'bg-gradient-to-r from-blue-600 to-teal-600 hover:from-blue-700 hover:to-teal-700' : ''}`}
            disabled={action.disabled}
          >
            <action.icon className="w-4 h-4" />
            {action.label}
          </Button>
        </Link>
      ))}
    </div>
  );
}