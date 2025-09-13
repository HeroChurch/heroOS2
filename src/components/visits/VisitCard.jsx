
import React, { useState } from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuCheckboxItem, DropdownMenuSeparator } from '@/components/ui/dropdown-menu';
import { User, Phone, Mail, Calendar, Clock, MapPin, Building, Sparkles, Send, Loader2, Check, X } from 'lucide-react';
import { format } from 'date-fns';
import { Client } from '@/api/entities';
// Import the new generic sync function
import { processIntegrationSync } from '@/api/functions';
import { toast } from 'sonner';

export default function VisitCard({ visit, onEdit, onStatusChange }) {
  const [client, setClient] = useState(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const [selectedIntegrations, setSelectedIntegrations] = useState({});

  React.useEffect(() => {
    async function fetchClient() {
      if (visit.client_id) {
        const clientData = await Client.get(visit.client_id);
        setClient(clientData);
      }
    }
    fetchClient();
  }, [visit.client_id]);

  const enabledIntegrations = client ? Object.entries(client.integrations_config || {})
    .filter(([key, value]) => value !== undefined && value !== null)
    .map(([key]) => key) : [];

  const handleSync = async () => {
    const integrationsToSync = Object.keys(selectedIntegrations).filter(key => selectedIntegrations[key]);
    if (integrationsToSync.length === 0) {
      toast.warning("Please select at least one integration to sync.");
      return;
    }

    setIsSyncing(true);
    toast.info(`Syncing ${visit.visitor_name} to ${integrationsToSync.length} integration(s)...`);

    // Create the standardized data payload from the visit object
    const nameParts = visit.visitor_name.split(' ');
    const dataPayload = {
        firstName: nameParts[0] || '',
        lastName: nameParts.slice(1).join(' ') || '',
        email: visit.visitor_email,
        phone: visit.visitor_phone,
        campus: visit.campus,
        source: visit.source,
        tags: visit.tags || [],
    };

    try {
      // Call the new universal sync function
      const { data: response } = await processIntegrationSync({
        dataType: 'visitor', // Specify the type of data we're sending
        dataPayload: dataPayload,
        integrations: integrationsToSync
      });
      
      let successMessages = [];
      let errorMessages = [];

      for (const [key, result] of Object.entries(response.results)) {
        if (result.success) {
          successMessages.push(key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()));
        } else {
          errorMessages.push(`${key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}: ${result.error}`);
        }
      }

      if (successMessages.length > 0) {
        toast.success(`Successfully synced to: ${successMessages.join(', ')}.`);
      }
      if (errorMessages.length > 0) {
        toast.error(`Failed to sync to: ${errorMessages.join(', ')}.`);
      }

    } catch (error) {
      toast.error("An unexpected error occurred during sync.");
      console.error(error);
    } finally {
      setIsSyncing(false);
      setSelectedIntegrations({});
    }
  };

  const statusColors = {
    confirmed: 'bg-blue-100 text-blue-800',
    completed: 'bg-green-100 text-green-800',
    cancelled: 'bg-red-100 text-red-800',
    follow_up_completed: 'bg-purple-100 text-purple-800',
  };

  return (
    <Card className="flex flex-col h-full">
      <CardHeader>
        <div className="flex justify-between items-start">
          <div>
            <CardTitle className="text-xl flex items-center gap-2">
              <User className="w-5 h-5 text-slate-600" />
              {visit.visitor_name}
            </CardTitle>
            <CardDescription>
              <Badge className={statusColors[visit.status] || 'bg-gray-100 text-gray-800'}>
                {visit.status.replace(/_/g, ' ')}
              </Badge>
            </CardDescription>
          </div>
          <Button variant="ghost" size="sm" onClick={() => onEdit(visit)}>Edit</Button>
        </div>
      </CardHeader>
      <CardContent className="flex-grow space-y-3 text-sm text-slate-700">
        <div className="flex items-center gap-2">
          <Mail className="w-4 h-4 text-slate-500" />
          <a href={`mailto:${visit.visitor_email}`} className="hover:underline">{visit.visitor_email}</a>
        </div>
        <div className="flex items-center gap-2">
          <Phone className="w-4 h-4 text-slate-500" />
          <a href={`tel:${visit.visitor_phone}`}>{visit.visitor_phone}</a>
        </div>
        <div className="flex items-center gap-2">
          <Calendar className="w-4 h-4 text-slate-500" />
          <span>{format(new Date(visit.visit_date), 'EEEE, MMMM d, yyyy')}</span>
        </div>
        <div className="flex items-center gap-2">
          <Clock className="w-4 h-4 text-slate-500" />
          <span>{visit.service_time}</span>
        </div>
        <div className="flex items-center gap-2">
          <Building className="w-4 h-4 text-slate-500" />
          <span>{visit.campus}</span>
        </div>
        {visit.notes && (
          <div className="flex items-start gap-2 pt-2">
            <Sparkles className="w-4 h-4 text-slate-500 mt-0.5 shrink-0" />
            <p className="italic text-slate-600 bg-slate-50 p-2 rounded-md">{visit.notes}</p>
          </div>
        )}
      </CardContent>
      <CardFooter className="bg-slate-50/50 p-4 border-t flex justify-between items-center">
        <p className="text-xs text-slate-500">
          Source: <Badge variant="outline">{visit.source}</Badge>
        </p>
        
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" disabled={isSyncing || enabledIntegrations.length === 0}>
              {isSyncing ? <Loader2 className="w-4 h-4 animate-spin mr-2"/> : <Send className="w-4 h-4 mr-2" />}
              Sync
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <div className="px-2 py-1.5 text-sm font-semibold">Sync to...</div>
            <DropdownMenuSeparator />
            {enabledIntegrations.map(intId => (
              <DropdownMenuCheckboxItem
                key={intId}
                checked={selectedIntegrations[intId]}
                onCheckedChange={(checked) => setSelectedIntegrations(prev => ({...prev, [intId]: checked}))}
              >
                {intId.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
              </DropdownMenuCheckboxItem>
            ))}
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={handleSync} disabled={isSyncing || Object.values(selectedIntegrations).every(v => !v)}>
              {isSyncing ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Send className="w-4 h-4 mr-2" />}
              Sync Selected
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

      </CardFooter>
    </Card>
  );
}
