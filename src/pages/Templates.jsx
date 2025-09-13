
import React, { useState, useEffect } from "react";
import { EmailTemplate } from '@/api/entities';
import { SMSTemplate } from '@/api/entities';
import { Client } from '@/api/entities';
import { User } from '@/api/entities';
import { Card, CardContent } from "@/components/ui/card";
import { Users } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import TemplateManager from '../components/templates/TemplateManager';

export default function TemplatesPage() {
  const [client, setClient] = useState(null);
  const [isLoadingClient, setIsLoadingClient] = useState(true); // State specifically for loading client data

  useEffect(() => {
    const loadClientData = async () => {
      setIsLoadingClient(true);
      try {
        const currentUser = await User.me();
        if (!currentUser.client_id) {
          // If no client ID, there's no organization data to load for templates
          setClient(null);
          setIsLoadingClient(false);
          return;
        }
        
        const currentClient = await Client.get(currentUser.client_id);
        setClient(currentClient);
      } catch (error) {
        console.error("Failed to load client data:", error);
        setClient(null); // Ensure client is null on error
      } finally {
        setIsLoadingClient(false);
      }
    };

    loadClientData();
  }, []);

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Templates</h1>
          <p className="text-slate-600 mt-1">
            Manage your email and SMS templates for various communications.
          </p>
        </div>
        {/* The 'Create Template' button and its associated dialog logic are now handled within TemplateManager for each tab. */}
      </div>

      {isLoadingClient ? (
        // Loading state for the main client data
        <Card className="border-0 shadow-sm">
          <CardContent className="p-12 text-center">
            <Users className="w-12 h-12 text-slate-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-slate-900 mb-2">Loading Organization Data...</h3>
            <p className="text-slate-500">
              Please wait while we load your organization's information.
            </p>
          </CardContent>
        </Card>
      ) : client ? (
        // Once client data is loaded, display the tabs for template management
        <Tabs defaultValue="email" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="email">Email Templates</TabsTrigger>
            <TabsTrigger value="sms">SMS Templates</TabsTrigger>
          </TabsList>
          <TabsContent value="email">
            {/* TemplateManager component handles the specific logic for Email Templates */}
            <TemplateManager 
              templateType="email" 
              client={client} 
              TemplateService={EmailTemplate} // Pass the specific EmailTemplate service
            />
          </TabsContent>
          <TabsContent value="sms">
            {/* TemplateManager component handles the specific logic for SMS Templates */}
            <TemplateManager 
              templateType="sms" 
              client={client} 
              TemplateService={SMSTemplate} // Pass the specific SMSTemplate service
            />
          </TabsContent>
        </Tabs>
      ) : (
        // State when no client data is found after loading
        <Card className="border-0 shadow-sm">
          <CardContent className="p-12 text-center">
            <Users className="w-12 h-12 text-slate-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-slate-900 mb-2">No Organization Data Found</h3>
            <p className="text-slate-500">
              It seems there's no organization associated with your account or we couldn't load it.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
