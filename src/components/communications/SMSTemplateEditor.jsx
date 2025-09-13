import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

// This component is now a form, not a self-contained dialog.
// The parent page will manage the dialog state.
export default function SMSTemplateEditor({ settings, onUpdate, hasReminderSettings, isBrandRegistered, onCancel }) {
  const [localSettings, setLocalSettings] = useState(settings);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    setLocalSettings(settings);
  }, [settings]);

  const handleChange = (field, value) => {
    setLocalSettings(prev => ({ ...prev, [field]: value }));
  };
  
  const handleSave = async () => {
    setIsSaving(true);
    try {
        await onUpdate(localSettings);
        toast.success("SMS template updated successfully!");
    } catch (error) {
        toast.error("Failed to save SMS template.");
    } finally {
        setIsSaving(false);
    }
  };

  const charCount = localSettings.template?.length || 0;
  const charColor = charCount > 160 ? 'text-red-500' : 'text-slate-500';

  return (
    <div className="space-y-4">
       <div className="flex items-center justify-between">
            <Label className="flex items-center gap-2 cursor-pointer">
                <Switch
                    checked={localSettings.enabled}
                    onCheckedChange={(val) => handleChange('enabled', val)}
                    id={`enabled-switch-${settings.template?.slice(0, 10)}`} // Unique ID
                    disabled={!isBrandRegistered}
                />
                Enable this SMS
            </Label>
            {!isBrandRegistered && (
                 <span className="text-xs text-amber-600 bg-amber-50 px-2 py-1 rounded-md">
                    SMS not configured
                </span>
            )}
        </div>

        {localSettings.enabled && isBrandRegistered && (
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
                    <Label>SMS Content</Label>
                     <div className="relative">
                        <Textarea
                            value={localSettings.template}
                            onChange={(e) => handleChange('template', e.target.value)}
                            rows={4}
                            maxLength={320}
                        />
                        <div className={`absolute bottom-2 right-2 text-xs ${charColor}`}>
                            {charCount} / 160
                        </div>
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