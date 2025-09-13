import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Calendar, Mail, Phone, MapPin } from "lucide-react";
import { format, parseISO } from "date-fns";
import { Skeleton } from "@/components/ui/skeleton";

const statusColors = {
  confirmed: "bg-blue-100 text-blue-800",
  cancelled: "bg-red-100 text-red-800", 
  completed: "bg-green-100 text-green-800"
};

export default function RecentVisits({ visits, isLoading }) {
  const recentVisits = visits.slice(0, 5);

  return (
    <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
      <CardHeader className="pb-4">
        <CardTitle className="text-xl font-bold text-slate-900">Recent Visits</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {isLoading ? (
          Array(3).fill(0).map((_, i) => (
            <div key={i} className="p-4 border border-slate-100 rounded-xl">
              <div className="flex justify-between items-start mb-3">
                <Skeleton className="h-5 w-32" />
                <Skeleton className="h-6 w-16 rounded-full" />
              </div>
              <div className="space-y-2">
                <Skeleton className="h-4 w-48" />
                <Skeleton className="h-4 w-36" />
              </div>
            </div>
          ))
        ) : recentVisits.length > 0 ? (
          recentVisits.map((visit) => (
            <div key={visit.id} className="p-4 border border-slate-100 rounded-xl hover:bg-slate-50/50 transition-colors">
              <div className="flex justify-between items-start mb-3">
                <h3 className="font-semibold text-slate-900">{visit.visitor_name}</h3>
                <Badge className={`${statusColors[visit.status]} border-0`}>
                  {visit.status}
                </Badge>
              </div>
              <div className="space-y-2 text-sm text-slate-600">
                <div className="flex items-center gap-2">
                  <Mail className="w-4 h-4" />
                  <span>{visit.visitor_email}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  <span>{format(parseISO(visit.visit_date), 'MMM d, yyyy')} at {visit.service_time}</span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4" />
                  <span>{visit.campus}</span>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="text-center py-8">
            <Calendar className="w-12 h-12 text-slate-300 mx-auto mb-4" />
            <p className="text-slate-500">No visits yet</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}