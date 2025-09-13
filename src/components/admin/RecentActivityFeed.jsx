
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDistanceToNow } from "date-fns";
import { Skeleton } from "@/components/ui/skeleton";
import { CalendarPlus, UserPlus } from 'lucide-react';

export default function RecentActivityFeed({ visits, clients, isLoading }) {
  // Combine and sort activities
  const clientActivity = clients.map(c => ({ type: 'new_client', ...c }));
  const visitActivity = visits.map(v => ({ type: 'new_visit', ...v }));
  
  const combinedActivity = [...clientActivity, ...visitActivity]
    .sort((a, b) => new Date(b.created_date) - new Date(a.created_date))
    .slice(0, 10);

  const getClientName = (clientId) => clients.find(c => c.id === clientId)?.name || 'a client';

  return (
    <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
      <CardHeader>
        <CardTitle>Recent Activity</CardTitle>
      </CardHeader>
      <CardContent>
        <ul className="space-y-4">
          {isLoading ? (
            Array(5).fill(0).map((_, i) => (
              <li key={i} className="flex items-start gap-3">
                <Skeleton className="h-8 w-8 rounded-full" />
                <div className="space-y-2">
                  <Skeleton className="h-4 w-48" />
                  <Skeleton className="h-3 w-24" />
                </div>
              </li>
            ))
          ) : combinedActivity.map(item => (
            <li key={`${item.type}-${item.id}`} className="flex items-start gap-4">
              <div className="p-2 bg-slate-100 rounded-full">
                {item.type === 'new_visit' ? <CalendarPlus className="w-4 h-4 text-blue-600" /> : <UserPlus className="w-4 h-4 text-purple-600" />}
              </div>
              <div>
                <p className="text-sm text-slate-800">
                  {item.type === 'new_visit' ? (
                    <>
                      <strong>{item.visitor_name}</strong> scheduled a visit at <strong>{getClientName(item.client_id)}</strong>
                    </>
                  ) : (
                    <>
                      New client <strong>{item.name}</strong> joined heroOS
                    </>
                  )}
                </p>
                <p className="text-xs text-slate-500">
                  {formatDistanceToNow(new Date(item.created_date), { addSuffix: true })}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
