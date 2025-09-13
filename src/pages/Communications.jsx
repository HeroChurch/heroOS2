import React, { useState, useEffect } from "react";
import { Client } from "@/api/entities";
import { User } from "@/api/entities";
import { EmailTemplate } from "@/api/entities";
import { TenDLCBrand } from "@/api/entities";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Mail, MessageSquare, Settings, Users, MapPin, Send, Loader2, List, Trash2, Edit, Plus, Wand2, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { InvokeLLM } from "@/api/integrations";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

import EmailTemplateEditor from "../components/communications/EmailTemplateEditor";
import SMSTemplateEditor from "../components/communications/SMSTemplateEditor";
import EmailBuilder from "@/components/email-builder/EmailBuilder";
import HeroTextUpsell from '../components/herotext/HeroTextUpsell';

const defaultCommunicationSettings = {
  visitor_confirmation_email: {
    enabled: true,
    subject: "Your Upcoming Visit to {{church_name}}",
    template: "Hi {{visitor_name}},<br><br>Thank you for planning a visit! Here are your details:<br><br>Service: {{service_name}}<br>Day: {{day_of_week}}<br>Time: {{service_time}}<br>Campus: {{campus}}<br>Address: {{campus_address}}<br><br>We look forward to seeing you!<br><br>The Team at {{church_name}}",
    elements: null, // For EmailBuilder
    recipients: [],
  },
  admin_notification_email: {
    enabled: true,
    subject: "New Visit Planned: {{visitor_name}}",
    template: "A new visit has been scheduled.<br><br>Name: {{visitor_name}}<br>Email: {{visitor_email}}<br>Phone: {{visitor_phone}}<br>Service: {{service_name}}<br>Day: {{day_of_week}}<br>Time: {{service_time}}<br>Campus: {{campus}}",
    elements: null,
    recipients: []
  },
  reminder_email: {
    enabled: false,
    days_before: 1,
    subject: "Reminder: Your Visit to {{church_name}}",
    template: "Hi {{visitor_name}},<br><br>This is a friendly reminder about your upcoming visit:<br><br>Service: {{service_name}}<br>Day: {{day_of_week}}<br>Time: {{service_time}}<br>Campus: {{campus}}<br>Address: {{campus_address}}<br><br>We can't wait to see you!<br><br>{{church_name}}",
    elements: null,
    recipients: [],
  },
  visitor_confirmation_sms: {
    enabled: false,
    template: "Hi {{visitor_name}}! Thanks for planning your visit to {{church_name}}. {{service_name}} on {{day_of_week}} at {{service_time}} at {{campus}} ({{campus_address}}). See you there!"
  },
  reminder_sms: {
    enabled: false,
    days_before: 1,
    template: "Reminder: Your visit to {{church_name}} is coming up! {{service_name}} on {{day_of_week}} at {{service_time}} at {{campus}} ({{campus_address}}). We're excited to see you!"
  }
};


const TemplateSection = ({ title, description, children, onEdit }) => (
    <div className="p-4 border rounded-lg bg-slate-50/50">
        <div className="flex justify-between items-start">
            <div>
                <h4 className="font-semibold text-slate-800">{title}</h4>
                <p className="text-sm text-slate-500">{description}</p>
            </div>
            <Button variant="outline" size="sm" onClick={onEdit} className="gap-2">
                <Edit className="w-3 h-3" /> Edit
            </Button>
        </div>
    </div>
);


export default function CommunicationsPage() {
  const [client, setClient] = useState(null);
  const [brand, setBrand] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // State for managing modals
  const [isEmailEditorOpen, setIsEmailEditorOpen] = useState(false);
  const [isSmsEditorOpen, setIsSmsEditorOpen] = useState(false);
  const [editingTemplateKey, setEditingTemplateKey] = useState(null);
  const [editingTemplate, setEditingTemplate] = useState(null);
  const [editingTemplateType, setEditingTemplateType] = useState(null);


  useEffect(() => {
    loadClient();
  }, []);

  const loadClient = async () => {
    setIsLoading(true);
    try {
      const currentUser = await User.me();
      if (!currentUser.client_id) {
        setIsLoading(false);
        return;
      }
      const [clientData, brandData] = await Promise.all([
        Client.get(currentUser.client_id),
        TenDLCBrand.filter({ client_id: currentUser.client_id })
      ]);
      
      const mergedSettings = {
          ...defaultCommunicationSettings,
          ...(clientData.communication_settings || {})
      };
      
      clientData.communication_settings = mergedSettings;
      
      setClient(clientData);
      setBrand(brandData.length > 0 ? brandData[0] : null);
    } catch (error) {
      console.error("Failed to load client settings:", error);
    }
    setIsLoading(false);
  };
  
  const handleOpenEditor = (templateKey, type) => {
    setEditingTemplateKey(templateKey);
    setEditingTemplate(client.communication_settings[templateKey]);
    setEditingTemplateType(type);
    if (type === 'email') {
        setIsEmailEditorOpen(true);
    } else {
        setIsSmsEditorOpen(true);
    }
  };
  
  const handleCloseEditor = () => {
    setIsEmailEditorOpen(false);
    setIsSmsEditorOpen(false);
    setEditingTemplateKey(null);
    setEditingTemplate(null);
    setEditingTemplateType(null);
  };

  const handleSettingsUpdate = async (newSettings) => {
    if (!client || !editingTemplateKey) return;
    
    try {
      const updatedClient = await Client.update(client.id, {
        communication_settings: {
            ...client.communication_settings,
            [editingTemplateKey]: newSettings
        }
      });
      
      setClient(updatedClient);
      handleCloseEditor(); // Close modal on success
      toast.success("Communication settings updated successfully!");
    } catch (error) {
      console.error("Failed to update client settings:", error);
      toast.error("Failed to update settings. Please try again.");
    }
  };

  if (isLoading) {
      return (
        <div className="p-6 space-y-6 max-w-7xl mx-auto">
            <Skeleton className="h-12 w-1/3" />
            <Skeleton className="h-24 w-full" />
            <div className="grid lg:grid-cols-2 gap-6">
                <Skeleton className="h-96 w-full" />
                <Skeleton className="h-96 w-full" />
            </div>
        </div>
      );
  }

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Visitor Communication</h1>
        <p className="text-slate-600 mt-1">
          Customize email and SMS templates sent to visitors and your team.
        </p>
      </div>

      {!brand && <HeroTextUpsell />}

      <Card className="border-0 shadow-sm bg-blue-50/80 backdrop-blur-sm border-blue-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-blue-900">
            <Settings className="w-5 h-5" />
            Available Variables
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-blue-800 mb-3">You can use these variables in your templates (they'll be automatically replaced):</p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-sm">
            <code className="bg-blue-100 px-2 py-1 rounded text-blue-900">{"{{church_name}}"}</code>
            <code className="bg-blue-100 px-2 py-1 rounded text-blue-900">{"{{visitor_name}}"}</code>
            <code className="bg-blue-100 px-2 py-1 rounded text-blue-900">{"{{visitor_email}}"}</code>
            <code className="bg-blue-100 px-2 py-1 rounded text-blue-900">{"{{visitor_phone}}"}</code>
            <code className="bg-blue-100 px-2 py-1 rounded text-blue-900">{"{{service_name}}"}</code>
            <code className="bg-blue-100 px-2 py-1 rounded text-blue-900">{"{{day_of_week}}"}</code>
            <code className="bg-blue-100 px-2 py-1 rounded text-blue-900">{"{{service_time}}"}</code>
            <code className="bg-blue-100 px-2 py-1 rounded text-blue-900">{"{{campus}}"}</code>
            <code className="bg-blue-100 px-2 py-1 rounded text-blue-900">{"{{campus_address}}"}</code>
          </div>
        </CardContent>
      </Card>

      <Card className="border-0 shadow-sm bg-green-50/80 backdrop-blur-sm border-green-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-green-900">
            <MapPin className="w-5 h-5" />
            Adding Maps, Videos & Rich Content
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-2 gap-6 text-sm">
            <div>
              <h4 className="font-semibold text-green-800 mb-2">📍 Google Maps</h4>
              <ol className="list-decimal list-inside space-y-1 text-green-700">
                <li>Go to <strong>maps.google.com</strong></li>
                <li>Search for your church address</li>
                <li>Click <strong>"Share"</strong> button</li>
                <li>Select <strong>"Embed a map"</strong> tab</li>
                <li>Copy the code that starts with <code>&lt;iframe</code></li>
                <li>In email editor, click the <strong>video/embed icon</strong></li>
                <li>Paste the code - your map appears!</li>
              </ol>
            </div>
            <div>
              <h4 className="font-semibold text-green-800 mb-2">🎥 YouTube Videos</h4>
              <ol className="list-decimal list-inside space-y-1 text-green-700">
                <li>Go to your YouTube video</li>
                <li>Click <strong>"Share"</strong> below the video</li>
                <li>Click <strong>"Embed"</strong></li>
                <li>Copy the code that starts with <code>&lt;iframe</code></li>
                <li>In email editor, click the <strong>video/embed icon</strong></li>
                <li>Paste the code - your video embeds!</li>
              </ol>
            </div>
          </div>
          <div className="mt-4 p-3 bg-green-100 rounded-lg border border-green-200">
            <p className="text-green-800 text-sm">
              <strong>💡 Pro Tip:</strong> Use the <strong>video icon</strong> in the editor's toolbar for all embedded content. 
              Click it and paste the code from Google Maps or YouTube to add rich media to your emails.
            </p>
          </div>
        </CardContent>
      </Card>
      
      {client ? (
        <div className="grid lg:grid-cols-2 gap-6">
          <div className="space-y-6">
            <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
              <CardHeader className="border-b border-slate-200/60">
                <CardTitle className="flex items-center gap-2">
                  <Mail className="w-5 h-5 text-blue-600" />
                  Email Templates
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6 space-y-6">
                 <TemplateSection
                    title="Visitor Confirmation Email"
                    description="Sent to visitors when they book a visit"
                    onEdit={() => handleOpenEditor('visitor_confirmation_email', 'email')}
                 />
                 <TemplateSection
                    title="Welcome Team Notification"
                    description="Sent to your team when someone books a visit"
                    onEdit={() => handleOpenEditor('admin_notification_email', 'email')}
                 />
                 <TemplateSection
                    title="Reminder Email"
                    description="Sent to visitors before their visit (optional)"
                    onEdit={() => handleOpenEditor('reminder_email', 'email')}
                 />
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
              <CardHeader className="border-b border-slate-200/60">
                <CardTitle className="flex items-center gap-2">
                  <MessageSquare className="w-5 h-5 text-teal-600" />
                  SMS Templates
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6 space-y-6">
                 <TemplateSection
                    title="Visitor Confirmation SMS"
                    description="Sent to visitors when they book a visit (optional)"
                    onEdit={() => handleOpenEditor('visitor_confirmation_sms', 'sms')}
                 />
                 <TemplateSection
                    title="Reminder SMS"
                    description="Sent to visitors before their visit (optional)"
                    onEdit={() => handleOpenEditor('reminder_sms', 'sms')}
                 />
              </CardContent>
            </Card>
          </div>
        </div>
      ) : (
        <Card className="border-0 shadow-sm">
          <CardContent className="p-12 text-center">
            <Users className="w-12 h-12 text-slate-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-slate-900 mb-2">No Client Data Found</h3>
            <p className="text-slate-500">
              Please ensure your user account is linked to a church client to manage communications.
            </p>
          </CardContent>
        </Card>
      )}

    <Dialog open={isEmailEditorOpen} onOpenChange={setIsEmailEditorOpen}>
        <DialogContent className="max-w-4xl h-[90vh]">
            <DialogHeader>
                <DialogTitle>Edit Email Template</DialogTitle>
            </DialogHeader>
            {editingTemplate && (
                 <EmailTemplateEditor
                  settings={editingTemplate}
                  onUpdate={handleSettingsUpdate}
                  client={client}
                  showRecipients={editingTemplateKey === 'admin_notification_email'}
                  hasReminderSettings={editingTemplateKey === 'reminder_email'}
                  onCancel={handleCloseEditor}
                />
            )}
        </DialogContent>
    </Dialog>

    <Dialog open={isSmsEditorOpen} onOpenChange={setIsSmsEditorOpen}>
        <DialogContent>
             <DialogHeader>
                <DialogTitle>Edit SMS Template</DialogTitle>
            </DialogHeader>
             {editingTemplate && (
                 <SMSTemplateEditor
                  settings={editingTemplate}
                  onUpdate={handleSettingsUpdate}
                  hasReminderSettings={editingTemplateKey === 'reminder_sms'}
                  isBrandRegistered={!!brand}
                  onCancel={handleCloseEditor}
                />
            )}
        </DialogContent>
    </Dialog>

    </div>
  );
}