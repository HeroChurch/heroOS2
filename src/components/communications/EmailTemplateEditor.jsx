import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogTrigger } from "@/components/ui/dialog";
import { toast } from "sonner";
import { Mail, Edit, Loader2 } from "lucide-react";
import EmailBuilder from "@/components/email-builder/EmailBuilder";

// This component is now a form, not a self-contained dialog.
// The parent page will manage the dialog state.
export default function EmailTemplateEditor({ settings, onUpdate, client, showRecipients, hasReminderSettings, onCancel }) {
  const [localSettings, setLocalSettings] = useState(settings);
  const [isSaving, setIsSaving] = useState(false);
  const [recipients, setRecipients] = useState(settings.recipients?.join(', ') || '');
  const [editorState, setEditorState] = useState(null);

  useEffect(() => {
    setLocalSettings(settings);
    setRecipients(settings.recipients?.join(', ') || '');
    setEditorState(settings.elements || null); // Initialize EmailBuilder state
  }, [settings]);

  const handleChange = (field, value) => {
    setLocalSettings(prev => ({ ...prev, [field]: value }));
  };
  
  const handleSave = async () => {
    setIsSaving(true);
    let updatedSettings = { 
        ...localSettings, 
        elements: editorState,
    };
    if (showRecipients) {
        updatedSettings.recipients = recipients.split(',').map(e => e.trim()).filter(Boolean);
    }
    
    try {
        await onUpdate(updatedSettings);
        toast.success("Template updated successfully!");
    } catch (error) {
        toast.error("Failed to save template.");
    } finally {
        setIsSaving(false);
    }
  };

  return (
    <div className="space-y-4">
       <div className="flex items-center justify-between">
            <Label className="flex items-center gap-2 cursor-pointer">
                <Switch
                    checked={localSettings.enabled}
                    onCheckedChange={(val) => handleChange('enabled', val)}
                    id={`enabled-switch-${settings.subject}`} // Unique ID
                />
                Enable this email
            </Label>
        </div>

        {localSettings.enabled && (
             <div className="space-y-4 pl-8 border-l-2 border-slate-200">
                {hasReminderSettings && (
                    <div className="flex items-center gap-2">
                        <Input
                            type="number"
                            value={localSettings.days_before || 1}
                            onChange={(e) => handleChange('days_before', parseInt(e.target.value))}
                            className="w-20"
                        />
                        <Label>days before visit</Label>
                    </div>
                )}
                <div className="space-y-1">
                    <Label>Email Subject</Label>
                    <Input
                        value={localSettings.subject}
                        onChange={(e) => handleChange('subject', e.target.value)}
                    />
                </div>

                {showRecipients && (
                    <div className="space-y-1">
                        <Label>Recipient Emails</Label>
                        <Textarea
                            value={recipients}
                            onChange={(e) => setRecipients(e.target.value)}
                            placeholder="Comma-separated emails, e.g., pastor@church.com, team@church.com"
                        />
                    </div>
                )}

                <div className="space-y-1">
                    <Label>Email Content</Label>
                    <div className="border rounded-lg h-[400px] w-full">
                         <EmailBuilder
                            initialState={editorState}
                            onStateChange={setEditorState}
                            clientBranding={client?.branding}
                        />
                    </div>
                </div>
                 <div className="flex justify-end gap-2 pt-4">
                    <Button variant="ghost" onClick={onCancel}>Cancel</Button>
                    <Button onClick={handleSave} disabled={isSaving}>
                        {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Save Changes
                    </Button>
                </div>
            </div>
        )}
    </div>
  );
}