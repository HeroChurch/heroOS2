
import React, { useState, useEffect } from "react";
import { Visit } from "@/api/entities";
import { Client } from "@/api/entities";
import { Plan } from "@/api/entities";
import { Subscription } from "@/api/entities";
import AdminStats from "../components/admin/AdminStats";
import ClientManagementTable from "../components/admin/ClientManagementTable";
import RecentActivityFeed from "../components/admin/RecentActivityFeed";
import { Skeleton } from "@/components/ui/skeleton";

export default function AdminPage() {
  const [visits, setVisits] = useState([]);
  const [clients, setClients] = useState([]);
  const [plans, setPlans] = useState([]);
  const [subscriptions, setSubscriptions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [visitData, clientData, planData, subData] = await Promise.all([
        Visit.list("-created_date"),
        Client.list("-created_date"),
        Plan.list("price_monthly"),
        Subscription.list(),
      ]);
      setVisits(visitData);
      setClients(clientData);
      setPlans(planData);
      setSubscriptions(subData);
    } catch (error) {
      console.error("Failed to load admin dashboard data:", error);
      // Depending on the desired error handling, you might want to:
      // 1. Set an error state to display a message to the user.
      // 2. Clear existing data or set default empty states.
      // For now, we'll just log the error.
    } finally {
      setIsLoading(false);
    }
  };

  const onClientUpdate = () => {
    loadData();
  }

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Admin Dashboard</h1>
        <p className="text-slate-600 mt-1">
          Platform-wide overview and management for heroOS.
        </p>
      </div>

      {/* Stats */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Skeleton className="h-28 w-full" />
          <Skeleton className="h-28 w-full" />
          <Skeleton className="h-28 w-full" />
        </div>
      ) : (
        <AdminStats clients={clients} visits={visits} subscriptions={subscriptions} />
      )}

      {/* Main Content Grid */}
      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <ClientManagementTable
            clients={clients}
            visits={visits}
            plans={plans}
            subscriptions={subscriptions}
            onClientUpdate={onClientUpdate}
            isLoading={isLoading}
          />
        </div>
        <div className="lg:col-span-1">
          <RecentActivityFeed visits={visits} clients={clients} isLoading={isLoading} />
        </div>
      </div>
    </div>
  );
}
