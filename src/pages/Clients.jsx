
import React, { useState, useEffect } from "react";
import { Client } from "@/api/entities";
import { TenDLCBrand } from "@/api/entities";
import { Subscription } from "@/api/entities";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Card } from "@/components/ui/card";
import {
  Loader2,
  RefreshCw,
  Plus
} from 'lucide-react';
import ClientForm from "../components/clients/ClientForm";
import ClientList from "../components/clients/ClientList";
import { Skeleton } from "@/components/ui/skeleton";
import { syncClientToGHL } from '@/api/functions';
import { syncAllClientsToGHL } from '@/api/functions';
import { Badge } from "@/components/ui/badge";

export default function ClientsPage() {
  const [clients, setClients] = useState([]);
  const [brands, setBrands] = useState([]);
  const [subscriptions, setSubscriptions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingClient, setEditingClient] = useState(null);
  const [syncingClient, setSyncingClient] = useState(null);
  const [isSyncingAll, setIsSyncingAll] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [clientData, brandData, subData] = await Promise.all([
        Client.list(), // Removed "name" argument to fix potential data loading error
        TenDLCBrand.list(),
        Subscription.list()
      ]);
      setClients(clientData);
      setBrands(brandData);
      setSubscriptions(subData);
    } catch (error) {
      console.error("Failed to load data:", error);
      // Optionally handle error, e.g., show a message to the user
    } finally {
      setIsLoading(false);
    }
  };

  const getBrandStatusForClient = (clientId) => {
    const brand = brands.find(b => b.client_id === clientId);
    return brand ? (
      <Badge variant={brand.status === 'approved' ? 'success' : 'warning'}>
        {brand.status.charAt(0).toUpperCase() + brand.status.slice(1).replace(/_/g, ' ')}
      </Badge>
    ) : (
      <Badge variant="outline">Inactive</Badge>
    );
  };

  const getSubscriptionStatus = (client) => {
      if (client.is_beta_tester) {
          return <Badge variant="secondary">Beta Tester</Badge>
      }
      const sub = subscriptions.find(s => s.client_id === client.id);
      if (!sub) return <Badge variant="outline">No Subscription</Badge>;
      
      const statusMap = {
          trialing: { variant: 'default', text: 'Trialing' },
          active: { variant: 'success', text: 'Active' },
          paused: { variant: 'warning', text: 'Paused' },
          past_due: { variant: 'destructive', text: 'Past Due' },
          canceled: { variant: 'destructive', text: 'Canceled' }
      };

      const { variant, text } = statusMap[sub.status] || { variant: 'secondary', text: 'Inactive' };
      return <Badge variant={variant}>{text}</Badge>;
  };

  const handleEdit = (client) => {
    setEditingClient(client);
    setShowForm(true);
  };

  const handleSyncToGHL = async (clientId) => {
    setSyncingClient(clientId);
    try {
      const result = await syncClientToGHL({ client_id: clientId });
      if (result.data.success) {
        alert(result.data.message);
      } else {
        throw new Error(result.data.error || 'Unknown sync error');
      }
    } catch (error) {
      console.error('Failed to sync client to GHL:', error);
      alert(`Failed to sync to GHL: ${error.message}`);
    } finally {
      setSyncingClient(null);
    }
  };

  const handleSyncAllToGHL = async () => {
    if (!window.confirm(`This will sync all ${clients.length} clients to GoHighLevel. This may take some time. Continue?`)) {
      return;
    }
    setIsSyncingAll(true);
    try {
      const result = await syncAllClientsToGHL();
      alert(result.data.message);
      if (result.data.errors && result.data.errors.length > 0) {
        console.error("Sync errors:", result.data.errors);
      }
    } catch (error) {
      console.error('Failed to sync all clients to GHL:', error);
      alert(`Failed to sync all clients to GHL: ${error.message}`);
    } finally {
      setIsSyncingAll(false);
    }
  };

  const handleDelete = async (clientId) => {
    if (window.confirm("Are you sure you want to delete this client? This action cannot be undone.")) {
      await Client.delete(clientId);
      loadData();
    }
  };

  const handleSubmit = async (clientData) => {
    if (editingClient) {
      await Client.update(editingClient.id, clientData);
    } else {
      await Client.create(clientData);
    }
    loadData();
    setShowForm(false);
    setEditingClient(null);
  };

  const handleFormClose = () => {
    setShowForm(false);
    setEditingClient(null);
  };

  if (isLoading) {
    return (
      <div className="p-6 max-w-7xl mx-auto space-y-4">
        <Skeleton className="h-20 w-full" />
        <Skeleton className="h-20 w-full" />
        <Skeleton className="h-20 w-full" />
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Clients</h1>
          <p className="text-muted-foreground mt-1">
            Add, edit, and manage your church clients.
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleSyncAllToGHL} disabled={isSyncingAll}>
            {isSyncingAll ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <RefreshCw className="mr-2 h-4 w-4" />
            )}
            Sync All to GHL
          </Button>
          <Dialog open={showForm} onOpenChange={setShowForm}>
            <DialogTrigger asChild>
              <Button className="gap-2 bg-gradient-to-r from-blue-600 to-teal-600" onClick={() => setEditingClient(null)}>
                <Plus className="w-4 h-4" />
                Add New Client
              </Button>
            </DialogTrigger>
            <DialogContent onInteractOutside={handleFormClose} onEscapeKeyDown={handleFormClose}>
              <DialogHeader>
                <DialogTitle>
                  {editingClient ? "Edit Client" : "Add New Client"}
                </DialogTitle>
              </DialogHeader>
              <ClientForm
                client={editingClient}
                onSubmit={handleSubmit}
                onCancel={handleFormClose}
              />
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <ClientList
        clients={clients}
        syncingClient={syncingClient}
        handleEdit={handleEdit}
        handleDelete={handleDelete}
        handleSyncToGHL={handleSyncToGHL}
        getSubscriptionStatus={getSubscriptionStatus}
        getBrandStatusForClient={getBrandStatusForClient}
      />
    </div>
  );
}
