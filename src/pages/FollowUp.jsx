
import React, { useState, useEffect, useCallback } from "react";
import { Client } from "@/api/entities";
import { FollowUpCampaign } from "@/api/entities";
import { Visit } from "@/api/entities";
import { FollowUpLog } from "@/api/entities";
import { User } from "@/api/entities";
import { TenDLCBrand } from "@/api/entities";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Mail, MessageSquare, Plus, Users, Clock, Save, Trash2, X, Loader2, Wand2, Sparkles, Image, Video } from "lucide-react";
import { toast } from "sonner";
import { InvokeLLM, UploadFile } from '@/api/integrations';

import FollowUpCampaignList from "../components/followup/FollowUpCampaignList";
import FollowUpStats from "../components/followup/FollowUpStats";
import HeroTextUpsell from '../components/herotext/HeroTextUpsell';

const StepEditor = ({ step, onUpdate, onRemove }) => {
  const [isAiDialogOpen, setIsAiDialogOpen] = useState(false);
  const [aiTopic, setAiTopic] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [aiSuggestion, setAiSuggestion] = useState('');
  const [mediaUrl, setMediaUrl] = useState(step.media_url || '');

  const handleChange = (field, value) => {
    onUpdate({ ...step, [field]: value });
  };

  const handleMediaUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const toastId = toast.loading('Uploading media...');
    try {
        const { file_url } = await UploadFile({ file });
        // In a real app, you would also save this to a MediaAsset entity
        setMediaUrl(file_url);
        handleChange('media_url', file_url);
        toast.success('Media uploaded!', { id: toastId });
    } catch (err) {
        toast.error('Upload failed.', { id: toastId });
    }
  };
  
  const generateAiContent = async () => {
    if (!aiTopic) return;
    setIsGenerating(true);
    try {
        const promptType = step.type === 'sms' ? 'SMS message' : 'email body';
        const prompt = `You are a church communications expert. Write a short, friendly, and engaging ${promptType} about the following topic: "${aiTopic}". Keep SMS messages under 160 characters.`;
        const result = await InvokeLLM({ prompt });
        if (result) {
            setAiSuggestion(result);
        }
    } catch (e) {
        toast.error("AI content generation failed.");
        console.error(e);
    }
    setIsGenerating(false);
  };

  const applyAiContent = () => {
      handleChange('template', aiSuggestion);
      setIsAiDialogOpen(false);
      setAiTopic(''); // Clear topic for next generation
      setAiSuggestion(''); // Clear suggestion
  };


  return (
    <Card className="bg-muted/50 p-4 space-y-4">
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-2">
          {step.type === 'email' ? <Mail className="w-5 h-5 text-muted-foreground" /> : <MessageSquare className="w-5 h-5 text-muted-foreground" />}
          <p className="font-semibold capitalize">{step.type} Step</p>
        </div>
        <Button variant="ghost" size="icon" onClick={onRemove}>
          <Trash2 className="w-4 h-4" />
        </Button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="space-y-1">
          <Label>Delay (Days)</Label>
          <Input type="number" value={step.delay_days} onChange={e => handleChange('delay_days', parseInt(e.target.value, 10))} placeholder="Days after trigger" min="0" />
        </div>
        {step.type === 'email' && (
          <div className="space-y-1 col-span-2">
            <Label>Subject</Label>
            <Input value={step.subject} onChange={e => handleChange('subject', e.target.value)} placeholder="Email subject line" />
          </div>
        )}
      </div>
      <div className="space-y-1">
        <div className="flex justify-between items-center">
            <Label>Content</Label>
            <Button variant="outline" size="xs" onClick={() => setIsAiDialogOpen(true)} className="gap-1.5">
                <Wand2 className="w-3 h-3"/> AI
            </Button>
        </div>
        <Textarea value={step.template} onChange={e => handleChange('template', e.target.value)} placeholder={`Enter ${step.type} content...`} className="h-24" />
      </div>
       {step.type === 'sms' && (
         <div className="space-y-1">
           <Label>Attach Image/Video (MMS)</Label>
           <div className="flex items-center gap-2">
            <Input type="file" onChange={handleMediaUpload} className="text-xs" accept="image/*,video/*" />
           </div>
           {mediaUrl && <p className="text-xs text-muted-foreground truncate">Attached: {mediaUrl}</p>}
         </div>
       )}
       <Dialog open={isAiDialogOpen} onOpenChange={setIsAiDialogOpen}>
          <DialogContent>
              <DialogHeader>
                  <DialogTitle>Generate Content with AI</DialogTitle>
              </DialogHeader>
              <div className="py-4 space-y-4">
                  <Input 
                      placeholder="Enter a topic for your content (e.g., 'welcome new visitors', 'invite to a youth event')"
                      value={aiTopic}
                      onChange={e => setAiTopic(e.target.value)}
                  />
                   <Button onClick={generateAiContent} disabled={isGenerating || !aiTopic} className="w-full">
                       {isGenerating ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Sparkles className="w-4 h-4 mr-2" />}
                       {isGenerating ? "Generating..." : "Generate"}
                   </Button>
                   {aiSuggestion && (
                       <div className="p-4 border rounded-md bg-muted">
                           <p className="text-sm font-medium mb-2">AI Suggestion:</p>
                           <p className="text-sm whitespace-pre-wrap">{aiSuggestion}</p>
                           <Button size="sm" className="mt-4" onClick={applyAiContent}>Use This</Button>
                       </div>
                   )}
              </div>
          </DialogContent>
      </Dialog>
    </Card>
  );
};

// Reconstructing FollowUpCampaignForm to incorporate StepEditor
const FollowUpCampaignForm = ({ campaign, onSave, onCancel, clientId, isBrandRegistered }) => {
  const [formData, setFormData] = useState({
    name: campaign?.name || "",
    trigger: campaign?.trigger || "",
    is_active: campaign?.is_active ?? true,
    steps: campaign?.steps || [], // New field for steps
  });

  // Effect to update form data when campaign prop changes (e.g., for editing)
  useEffect(() => {
    setFormData({
      name: campaign?.name || "",
      trigger: campaign?.trigger || "",
      is_active: campaign?.is_active ?? true,
      steps: campaign?.steps || [],
    });
  }, [campaign]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleStepUpdate = (index, updatedStep) => {
    setFormData((prev) => {
      const newSteps = [...prev.steps];
      newSteps[index] = updatedStep;
      return { ...prev, steps: newSteps };
    });
  };

  const handleAddStep = (type) => {
    setFormData((prev) => ({
      ...prev,
      steps: [
        ...prev.steps,
        { 
          type, 
          delay_days: 0, 
          subject: type === 'email' ? "" : undefined, // Subject only for email
          template: "", 
          media_url: type === 'sms' ? "" : undefined // Media URL only for SMS
        },
      ],
    }));
  };

  const handleRemoveStep = (index) => {
    setFormData((prev) => {
      const newSteps = prev.steps.filter((_, i) => i !== index);
      return { ...prev, steps: newSteps };
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // Ensure all steps have a client_id if required by the backend
    const stepsWithClientId = formData.steps.map(step => ({
      ...step,
      client_id: clientId // Assuming steps also need client_id
    }));
    onSave({ ...formData, steps: stepsWithClientId });
  };

  return (
    <Card className="p-6">
      <CardHeader>
        <CardTitle>{campaign ? "Edit Campaign" : "Create New Campaign"}</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1">
              <Label htmlFor="name">Campaign Name</Label>
              <Input id="name" name="name" value={formData.name} onChange={handleChange} required />
            </div>
            <div className="space-y-1">
              <Label htmlFor="trigger">Trigger Event</Label>
              <Select name="trigger" value={formData.trigger} onValueChange={(value) => setFormData(prev => ({ ...prev, trigger: value }))} required>
                <SelectTrigger>
                  <SelectValue placeholder="Select a trigger" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="new_visitor">New Visitor</SelectItem>
                  <SelectItem value="first_time_giver">First-Time Giver</SelectItem>
                  <SelectItem value="event_attendee">Event Attendee</SelectItem>
                  {/* Add more triggers as needed */}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <Input
              id="is_active"
              name="is_active"
              type="checkbox"
              checked={formData.is_active}
              onChange={handleChange}
              className="w-4 h-4"
            />
            <Label htmlFor="is_active">Active</Label>
          </div>

          <h3 className="text-lg font-semibold mt-6 mb-4">Campaign Steps</h3>
          <div className="space-y-4">
            {formData.steps.length === 0 && (
                <p className="text-muted-foreground text-sm">Add steps to define the follow-up sequence.</p>
            )}
            {formData.steps.map((step, index) => (
              <StepEditor
                key={index} // Using index as key is acceptable here as steps are ordered and not frequently reordered
                step={step}
                onUpdate={(updatedStep) => handleStepUpdate(index, updatedStep)}
                onRemove={() => handleRemoveStep(index)}
              />
            ))}
          </div>
          <div className="flex gap-2">
            <Button type="button" variant="outline" onClick={() => handleAddStep('email')} className="gap-2">
              <Mail className="w-4 h-4" /> Add Email Step
            </Button>
            <Button type="button" variant="outline" onClick={() => handleAddStep('sms')} className="gap-2" disabled={!isBrandRegistered}>
              <MessageSquare className="w-4 h-4" /> Add SMS Step
            </Button>
          </div>

          <div className="flex justify-end gap-2 mt-6">
            <Button type="button" variant="outline" onClick={onCancel}>
              Cancel
            </Button>
            <Button type="submit" className="gap-2">
              <Save className="w-4 h-4" /> Save Campaign
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
};


export default function FollowUpPage() {
  const [client, setClient] = useState(null);
  const [brand, setBrand] = useState(null);
  const [campaigns, setCampaigns] = useState([]);
  const [followUpLogs, setFollowUpLogs] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingCampaign, setEditingCampaign] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    try {
        const currentUser = await User.me();
        if (!currentUser.client_id) {
            setClient(null); // Ensure client is null if no client_id
            setCampaigns([]);
            setFollowUpLogs([]);
            setIsLoading(false);
            return;
        }

        const [currentClient, campaignData, logData, visitsForClient, brandData] = await Promise.all([
            Client.get(currentUser.client_id),
            FollowUpCampaign.list("-created_date"), // Scoped by backend to current user's client_id
            FollowUpLog.list("-created_date"),     // Scoped by backend to current user's client_id
            Visit.list(),                           // Scoped by backend to current user's client_id
            TenDLCBrand.filter({ client_id: currentUser.client_id })
        ]);

        setClient(currentClient);
        setBrand(brandData.length > 0 ? brandData[0] : null);
        setCampaigns(campaignData);

        const campaignIds = campaignData.map(c => c.id);
        const visitIds = visitsForClient.map(vis => vis.id);
        
        // Filter logs to include only those associated with campaigns or visits retrieved for the current client
        const clientLogs = logData.filter(l => campaignIds.includes(l.campaign_id) || visitIds.includes(l.visit_id));
        setFollowUpLogs(clientLogs);

    } catch(error) {
        console.error("Failed to load follow-up data:", error);
        setClient(null);
        setBrand(null); // Ensure brand is null on error
        setCampaigns([]);
        setFollowUpLogs([]);
        toast.error("Failed to load follow-up data.");
    }
    setIsLoading(false);
  };

  const handleCampaignSave = async (campaignData) => {
    const toastId = toast.loading("Saving campaign...");
    try {
      if (editingCampaign) {
        await FollowUpCampaign.update(editingCampaign.id, campaignData);
        toast.success("Campaign updated successfully!", { id: toastId });
      } else {
        await FollowUpCampaign.create({ ...campaignData, client_id: client.id });
        toast.success("Campaign created successfully!", { id: toastId });
      }
      setShowForm(false);
      setEditingCampaign(null);
      loadData();
    } catch (error) {
      console.error("Failed to save campaign:", error);
      toast.error("Failed to save campaign.", { id: toastId });
    }
  };

  const handleEdit = (campaign) => {
    setEditingCampaign(campaign);
    setShowForm(true);
  };

  const handleDelete = async (campaignId) => {
    if (window.confirm("Are you sure you want to delete this follow-up campaign? This action cannot be undone.")) {
      const toastId = toast.loading("Deleting campaign...");
      try {
        await FollowUpCampaign.delete(campaignId);
        toast.success("Campaign deleted successfully!", { id: toastId });
        loadData();
      } catch (error) {
        console.error("Failed to delete campaign:", error);
        toast.error("Failed to delete campaign.", { id: toastId });
      }
    }
  };

  const handleToggleActive = async (campaign) => {
    const toastId = toast.loading("Updating campaign status...");
    try {
      await FollowUpCampaign.update(campaign.id, { is_active: !campaign.is_active });
      toast.success("Campaign status updated!", { id: toastId });
      loadData();
    } catch (error) {
      console.error("Failed to update campaign status:", error);
      toast.error("Failed to update campaign status.", { id: toastId });
    }
  };

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Follow-up Campaigns</h1>
          <p className="text-slate-600 mt-1">
            Automated email sequences to nurture visitor relationships for {client ? client.name : "the organization"}.
          </p>
        </div>
        <div className="flex gap-3">
          <Button 
            onClick={() => { setShowForm(true); setEditingCampaign(null); }}
            className="gap-2 bg-gradient-to-r from-blue-600 to-teal-600"
            disabled={!client}
          >
            <Plus className="w-4 h-4" />
            Create Campaign
          </Button>
        </div>
      </div>
      
      {!brand && <div className="pt-4"><HeroTextUpsell /></div>}

      {client ? (
        <div className="space-y-6">
          <FollowUpStats 
            campaigns={campaigns}
            followUpLogs={followUpLogs}
            isLoading={isLoading}
          />

          {showForm && (
            <FollowUpCampaignForm
              campaign={editingCampaign}
              onSave={handleCampaignSave}
              onCancel={() => {
                setShowForm(false);
                setEditingCampaign(null);
              }}
              clientId={client.id}
              isBrandRegistered={!!brand}
            />
          )}

          <FollowUpCampaignList
            campaigns={campaigns}
            onEdit={handleEdit}
            onDelete={handleDelete}
            onToggleActive={handleToggleActive}
            isLoading={isLoading}
          />
        </div>
      ) : (
        <Card className="border-0 shadow-sm">
          <CardContent className="p-12 text-center">
            {isLoading ? (
              <Skeleton className="w-12 h-12 rounded-full mx-auto mb-4" />
            ) : (
              <Users className="w-12 h-12 text-slate-300 mx-auto mb-4" />
            )}
            <h3 className="text-lg font-medium text-slate-900 mb-2">
              {isLoading ? "Loading Data..." : "No Client Data"}
            </h3>
            <p className="text-slate-500">
              {isLoading 
                ? "Please wait while data is being loaded." 
                : "No client data found. Please ensure your user account is associated with a client."
              }
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
