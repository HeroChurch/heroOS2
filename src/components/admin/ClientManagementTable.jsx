
import React from 'react';
import { Client, Subscription } from '@/api/entities';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MoreHorizontal, Trash2, XCircle, PlayCircle, PauseCircle } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { format } from "date-fns";
import { Skeleton } from "@/components/ui/skeleton";

export default function ClientManagementTable({ clients, visits, plans, subscriptions, onClientUpdate, isLoading }) {
  const getVisitCount = (clientId) => {
    return visits.filter(v => v.client_id === clientId).length;
  };

  const handleSubscriptionChange = async (client, newStatus) => {
    const standardPlan = plans[0];
    if (!standardPlan) {
      alert("Error: No subscription plan is configured.");
      return;
    }

    const existingSub = subscriptions.find(s => s.client_id === client.id);
    const now = new Date();
    const nextMonth = new Date(now.getFullYear(), now.getMonth() + 1, now.getDate());

    if (existingSub) {
      await Subscription.update(existingSub.id, {
        status: newStatus,
        current_period_start: newStatus === 'active' ? now.toISOString() : existingSub.current_period_start,
        current_period_end: newStatus === 'active' ? nextMonth.toISOString() : existingSub.current_period_end,
      });
    } else if (newStatus === 'active') {
      await Subscription.create({
        client_id: client.id,
        plan_id: standardPlan.id,
        status: 'active',
        current_period_start: now.toISOString(),
        current_period_end: nextMonth.toISOString()
      });
    }
    onClientUpdate();
  };
  
  const deleteClient = async (clientId) => {
    if (window.confirm("Are you sure? This will delete the client and all their associated data. This action is irreversible.")) {
      await Client.delete(clientId);
      onClientUpdate();
    }
  };

  const getSubInfo = (clientId) => {
    const sub = subscriptions.find(s => s.client_id === clientId);
    if (!sub) return { planName: 'N/A', status: 'Inactive', statusColor: 'bg-slate-100 text-slate-800 border-slate-200' };

    const plan = plans.find(p => p.id === sub.plan_id);
    const statusColors = {
      trialing: 'bg-yellow-100 text-yellow-800 border-yellow-200',
      active: 'bg-green-100 text-green-800 border-green-200',
      paused: 'bg-yellow-100 text-yellow-800 border-yellow-200',
      past_due: 'bg-orange-100 text-orange-800 border-orange-200',
      canceled: 'bg-red-100 text-red-800 border-red-200'
    };

    return {
      planName: plan ? plan.name : 'Unknown Plan',
      status: sub.status,
      statusColor: statusColors[sub.status] || 'bg-slate-100 text-slate-800 border-slate-200'
    };
  };

  return (
    <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
      <CardHeader>
        <CardTitle>Client Management</CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Client</TableHead>
              <TableHead>Website</TableHead>
              <TableHead>Plan</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Visits</TableHead>
              <TableHead>Member Since</TableHead>
              <TableHead />
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array(3).fill(0).map((_, i) => (
                <TableRow key={i}>
                  <TableCell><Skeleton className="h-5 w-32" /></TableCell>
                  <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                  <TableCell><Skeleton className="h-5 w-16" /></TableCell>
                  <TableCell><Skeleton className="h-6 w-20" /></TableCell>
                  <TableCell><Skeleton className="h-5 w-8" /></TableCell>
                  <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                  <TableCell />
                </TableRow>
              ))
            ) : clients.map((client) => {
              const subInfo = getSubInfo(client.id);
              return (
              <TableRow key={client.id}>
                <TableCell>
                  <div className="flex items-center gap-3">
                    {client.branding?.logo_url && (
                      <img 
                        src={client.branding.logo_url} 
                        alt={`${client.name} logo`} 
                        className="w-8 h-8 object-contain rounded"
                      />
                    )}
                    <div>
                      <div className="font-medium text-slate-900">{client.name}</div>
                      <div className="text-sm text-slate-500">{client.contact_email}</div>
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  {client.website_url ? (
                    <a 
                      href={client.website_url} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:underline text-sm"
                    >
                      Visit Site
                    </a>
                  ) : (
                    <span className="text-slate-400 text-sm">No website</span>
                  )}
                </TableCell>
                <TableCell className="font-medium">{subInfo.planName}</TableCell>
                <TableCell>
                  <Badge variant="outline" className={`${subInfo.statusColor} capitalize`}>
                    {subInfo.status.replace('_', ' ')}
                  </Badge>
                </TableCell>
                <TableCell className="font-medium">{getVisitCount(client.id)}</TableCell>
                <TableCell>{format(new Date(client.created_date), 'MMM, yyyy')}</TableCell>
                <TableCell className="text-right">
                   <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon"><MoreHorizontal className="w-4 h-4" /></Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuLabel>Actions</DropdownMenuLabel>
                      {(!subInfo.status || subInfo.status === 'Inactive' || subInfo.status === 'canceled' || subInfo.status === 'paused') && (
                        <DropdownMenuItem onClick={() => handleSubscriptionChange(client, 'active')}>
                          <PlayCircle className="w-4 h-4 mr-2" />
                          Activate/Resume Subscription
                        </DropdownMenuItem>
                      )}
                      {subInfo.status === 'active' && (
                        <>
                          <DropdownMenuItem onClick={() => handleSubscriptionChange(client, 'paused')}>
                            <PauseCircle className="w-4 h-4 mr-2 text-yellow-600" />
                            Pause Subscription
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleSubscriptionChange(client, 'canceled')}>
                            <XCircle className="w-4 h-4 mr-2 text-orange-600" />
                            Cancel Subscription
                          </DropdownMenuItem>
                        </>
                      )}
                      <DropdownMenuItem className="text-red-600" onClick={() => deleteClient(client.id)}>
                        <Trash2 className="w-4 h-4 mr-2" />
                        Delete Client
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            )})}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
