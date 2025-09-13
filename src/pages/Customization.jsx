
import React, { useState, useEffect, useMemo } from "react";
import { Ministry, Client, User } from "@/api/entities";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Palette, Code, Users, Building2 } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

import WidgetPreview from "../components/customization/WidgetPreview";
import CustomizationPanel from "../components/customization/CustomizationPanel";
import { createPageUrl } from '@/utils';

const defaultConfig = {
  widget_type: 'inline',
  button_position: 'bottom-right',
  title: 'Plan Your Visit',
  description: "We'd love to have you visit us!",
  primary_color: '#3B82F6',
  accent_color: '#10B981',
  button_text: 'Schedule Visit',
  success_message: 'Thank you!',
  logo_url: '',
  video_url: '',
};

// This function ensures a ministry/client object is always complete and safe to use.
const getSafeEntity = (entity) => {
  if (!entity) return null;
  const safeConfig = { ...defaultConfig, ...(entity.widget_config || {}) };
  return {
    ...entity,
    widget_config: safeConfig,
    available_services: entity.available_services || [],
    campuses: entity.campuses || [],
  };
};

export default function Customization() {
  const [ministries, setMinistries] = useState([]);
  const [client, setClient] = useState(null);
  const [selectedEntityId, setSelectedEntityId] = useState(null);
  const [selectedEntityType, setSelectedEntityType] = useState('client'); // 'client' or 'ministry'
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const currentUser = await User.me();
      if (!currentUser.client_id) {
          setIsLoading(false);
          return;
      }
      
      const [ministryData, clientData] = await Promise.all([
        Ministry.list("name"), // SDK scopes this to user's client_id
        Client.get(currentUser.client_id)
      ]);
      
      setMinistries(ministryData || []);
      setClient(clientData);
      setSelectedEntityId(clientData.id);
      setSelectedEntityType('client');
    } catch (error) {
      console.error("Failed to load customization data:", error);
    }
    setIsLoading(false);
  };

  const handleEntityUpdate = (updatedEntity) => {
    if (selectedEntityType === 'ministry') {
      setMinistries(ministries.map(m => m.id === updatedEntity.id ? updatedEntity : m));
    } else {
      setClient(updatedEntity);
    }
  };

  const handleEntityChange = (value) => {
    if (value === 'main-church') {
      setSelectedEntityId(client.id);
      setSelectedEntityType('client');
    } else {
      setSelectedEntityId(value);
      setSelectedEntityType('ministry');
    }
  };
  
  // Create the safe, sanitized entity object here, once.
  const selectedEntity = useMemo(() => {
    if (selectedEntityType === 'ministry') {
      const rawMinistry = ministries.find(m => m.id === selectedEntityId); // Corrected the find logic
      return getSafeEntity(rawMinistry);
    } else {
      return getSafeEntity(client);
    }
  }, [ministries, client, selectedEntityId, selectedEntityType]);

  // Generate the entity parameter string for URLs
  const entityParam = useMemo(() => {
    if (!selectedEntity) return '';
    return selectedEntityType === 'ministry'
      ? `ministry_id=${selectedEntity.id}`
      : `client_id=${selectedEntity.id}`;
  }, [selectedEntity, selectedEntityType]);

  // Generate the correct public URL for the iframe
  const widgetUrl = useMemo(() => {
    if (!selectedEntity || !entityParam) return '';
    return `https://heroos.hero.church/Widget?${entityParam}`;
  }, [selectedEntity, entityParam]);

  // Generate the embed codes
  const inlineEmbedCode = `<iframe src="${widgetUrl}" style="border:0; width:100%; height:700px;"></iframe>`;
  const popupEmbedCode = `<script src="https://heroos.hero.church/api/functions/widgetScript?${entityParam}" async defer></script>`;

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Widget Customization</h1>
        <p className="text-slate-600 mt-1">
          Customize the appearance and behavior of the visit planner widget.
        </p>
      </div>

      {/* Entity Selector */}
      <Card className="border-0 shadow-sm bg-white/80 backdrop-blur-sm">
        <CardContent className="p-6">
          <div className="flex items-center gap-4">
            <label className="font-medium text-slate-700">Customize Widget For:</label>
            {isLoading ? (
              <Skeleton className="h-10 w-64" />
            ) : (
              <Select value={selectedEntityType === 'client' ? 'main-church' : selectedEntityId || ''} onValueChange={handleEntityChange}>
                <SelectTrigger className="w-64 bg-white border-slate-200">
                  <SelectValue placeholder="Choose what to customize..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="main-church">
                    <div className="flex items-center gap-2">
                      <Building2 className="w-4 h-4" />
                      Main Church Services
                    </div>
                  </SelectItem>
                  {ministries.length > 0 && (
                    <>
                      <div className="px-2 py-1.5 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                        Ministries
                      </div>
                      {ministries.map(ministry => (
                        <SelectItem key={ministry.id} value={ministry.id}>
                          <div className="flex items-center gap-2">
                            <Users className="w-4 h-4" />
                            {ministry.name}
                          </div>
                        </SelectItem>
                      ))}
                    </>
                  )}
                </SelectContent>
              </Select>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Main Content */}
      {selectedEntity ? (
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Customization Panel */}
          <div className="lg:col-span-1">
            <CustomizationPanel 
              key={`${selectedEntityType}-${selectedEntityId}`}
              entity={selectedEntity}
              entityType={selectedEntityType}
              onUpdate={handleEntityUpdate}
            />
          </div>

          {/* Preview */}
          <div className="lg:col-span-2">
            <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
              <CardHeader className="border-b border-slate-200/60">
                <CardTitle className="flex items-center gap-2">
                  <Palette className="w-5 h-5 text-blue-600" />
                  Live Preview
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6 bg-slate-100 flex items-center justify-center min-h-[600px] rounded-b-lg">
                <WidgetPreview entity={selectedEntity} />
              </CardContent>
            </Card>
            <Card className="mt-6 border-0 shadow-lg bg-white/80 backdrop-blur-sm">
              <CardHeader className="border-b border-slate-200/60">
                 <CardTitle className="flex items-center gap-2">
                  <Code className="w-5 h-5 text-teal-600" />
                  Embed Instructions
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4">
                <Tabs defaultValue={selectedEntity.widget_config?.widget_type || 'inline'}>
                    <TabsList className="grid w-full grid-cols-2">
                        <TabsTrigger value="inline">Inline Embed</TabsTrigger>
                        <TabsTrigger value="popup">Popup from Link/Button</TabsTrigger>
                    </TabsList>
                    <TabsContent value="inline" className="mt-4 p-4 bg-slate-50 rounded-lg">
                        <h4 className="font-semibold text-slate-800 mb-2">How to embed on your website:</h4>
                        <ol className="list-decimal list-inside space-y-2 text-sm text-slate-600">
                          <li>Copy the code snippet below.</li>
                          <li>On your website editor (e.g., WordPress, Squarespace, Wix), find the page where you want the "Plan Your Visit" form to appear.</li>
                          <li>Add an "HTML Block", "Code Block", or "Embed" element to your page.</li>
                          <li>Paste the copied code into that block and save.</li>
                        </ol>
                        <p className="text-xs text-slate-500 mt-3">This will display the full form directly on your page.</p>
                        <pre className="bg-slate-800 text-white p-4 rounded-lg text-sm overflow-x-auto mt-3">
                            <code>{inlineEmbedCode}</code>
                        </pre>
                    </TabsContent>
                    <TabsContent value="popup" className="mt-4 space-y-4 p-4 bg-slate-50 rounded-lg">
                        <div>
                            <h4 className="font-semibold text-slate-800 mb-2">Step 1: Add script to your website</h4>
                            <p className="text-sm text-slate-600 mb-2">Copy this script and paste it anywhere on your website. The best place is usually in your site-wide settings, in a "Custom Code" or "Footer Code" section, right before the closing <code>&lt;/body&gt;</code> tag.</p>
                            <pre className="bg-slate-800 text-white p-4 rounded-lg text-sm overflow-x-auto">
                                <code>{popupEmbedCode}</code>
                            </pre>
                        </div>
                         <div>
                            <h4 className="font-semibold text-slate-800 mb-2">Step 2: Trigger the popup</h4>
                            <p className="text-sm text-slate-600 mb-2">On your website, create a button or a link (e.g., "Plan a Visit"). In your website editor, set the link's URL or Hyperlink to the special text below. When a visitor clicks it, the widget will open as a popup.</p>
                            <pre className="bg-slate-200 text-slate-800 p-4 rounded-lg text-sm overflow-x-auto">
                                <code>#plan-a-visit</code>
                            </pre>
                        </div>
                    </TabsContent>
                </Tabs>
              </CardContent>
            </Card>
          </div>
        </div>
      ) : (
         <Card className="border-0 shadow-sm">
            <CardContent className="p-12 text-center">
              <Building2 className="w-12 h-12 text-slate-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-slate-900 mb-2">Loading...</h3>
              <p className="text-slate-500">
                Please wait while we load your customization options.
              </p>
            </CardContent>
          </Card>
      )}
    </div>
  );
}
