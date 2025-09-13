import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Calendar, Clock, MapPin } from "lucide-react";
import { format, parseISO, isToday, isTomorrow } from "date-fns";
import { Skeleton } from "@/components/ui/skeleton";

export default function UpcomingVisits({ visits, isLoading }) {
  const getDateLabel = (dateString) => {
    const date = parseISO(dateString);
    if (isToday(date)) return "Today";
    if (isTomorrow(date)) return "Tomorrow"; 
    return format(date, 'MMM d');
  };

  return (
    <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
      <CardHeader className="pb-4">
        <CardTitle className="text-xl font-bold text-slate-900">Upcoming Visits</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {isLoading ? (
          Array(3).fill(0).map((_, i) => (
            <div key={i} className="p-3 bg-slate-50 rounded-lg">
              <Skeleton className="h-4 w-24 mb-2" />
              <Skeleton className="h-5 w-32 mb-1" />
              <Skeleton className="h-4 w-28" />
            </div>
          ))
        ) : visits.length > 0 ? (
          visits.slice(0, 6).map((visit) => (
            <div key={visit.id} className="p-3 bg-gradient-to-r from-blue-50 to-teal-50 rounded-lg border border-blue-100">
              <div className="flex items-center gap-2 text-xs font-medium text-blue-700 mb-1">
                <Calendar className="w-3 h-3" />
                <span>{getDateLabel(visit.visit_date)}</span>
              </div>
              <h4 className="font-semibold text-slate-900 mb-1">{visit.visitor_name}</h4>
              <div className="flex items-center gap-4 text-sm text-slate-600">
                <div className="flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  <span>{visit.service_time}</span>
                </div>
                <div className="flex items-center gap-1">
                  <MapPin className="w-3 h-3" />
                  <span>{visit.campus}</span>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="text-center py-8">
            <Clock className="w-12 h-12 text-slate-300 mx-auto mb-4" />
            <p className="text-slate-500">No upcoming visits</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}