import React, { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Plus, Trash2, Video, ImagePlus, X } from 'lucide-react';
import { UploadFile } from '@/api/integrations';
import { MediaAsset } from '@/api/entities';
import { toast } from 'sonner';

export default function FollowUpCampaignForm({ campaign, onSave, onCancel, clientId }) {
  const [currentCampaign, setCurrentCampaign] = useState({
    name: '',
    is_active: true,
    trigger_event: 'visit_completed',
    delay_days: 1,
    steps: [], // Changed to steps array
  });
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (campaign) {
      setCurrentCampaign({
        ...campaign,
        steps: campaign.steps || [{ type: 'email', subject: campaign.email_subject || '', template: campaign.email_template || '', media_url: null }]
      });
    } else {
      setCurrentCampaign({
        name: '',
        is_active: true,
        trigger_event: 'visit_completed',
        delay_days: 1,
        steps: [{ type: 'email', subject: '', template: '', media_url: null, delay_days: 1 }],
      });
    }
  }, [campaign]);

  const handleStepChange = (index, field, value) => {
    const newSteps = [...currentCampaign.steps];
    newSteps[index][field] = value;
    setCurrentCampaign({ ...currentCampaign, steps: newSteps });
  };

  const addStep = () => {
    const lastStep = currentCampaign.steps[currentCampaign.steps.length - 1];
    const newDelay = (lastStep?.delay_days || 0) + 1;
    setCurrentCampaign({
      ...currentCampaign,
      steps: [
        ...currentCampaign.steps,
        { type: 'email', subject: '', template: '', media_url: null, delay_days: newDelay },
      ],
    });
  };

  const removeStep = (index) => {
    const newSteps = currentCampaign.steps.filter((_, i) => i !== index);
    setCurrentCampaign({ ...currentCampaign, steps: newSteps });
  };

  const handleFileUpload = async (e, index) => {
    const file = e.target.files[0];
    if (!file) return;

    const toastId = toast.loading(`Uploading media...`);
    try {
      const { file_url } = await UploadFile({ file });
      
      await MediaAsset.create({
        client_id: clientId,
        file_url,
        file_name: file.name,
        file_type: file.type,
        size: file.size,
        tags: ['follow-up-campaign'],
      });

      handleStepChange(index, 'media_url', file_url);
      toast.success(`Media uploaded and attached!`, { id: toastId });
    } catch (err) {
      console.error(`Failed to upload media:`, err);
      toast.error(`Failed to upload media. Please try again.`, { id: toastId });
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // For backward compatibility, lets set the old fields from the first step
    const legacyData = {
        email_subject: currentCampaign.steps[0]?.subject || '',
        email_template: currentCampaign.steps[0]?.template || '',
        send_sms: currentCampaign.steps.some(s => s.type === 'sms'),
        sms_template: currentCampaign.steps.find(s => s.type === 'sms')?.template || '',
    };
    onSave({ ...currentCampaign, ...legacyData });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Campaign Settings</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <Label htmlFor="is_active">Campaign Active</Label>
            <Switch
              id="is_active"
              checked={currentCampaign.is_active}
              onCheckedChange={(checked) => setCurrentCampaign({ ...currentCampaign, is_active: checked })}
            />
          </div>
          <div>
            <Label htmlFor="name">Campaign Name</Label>
            <Input
              id="name"
              value={currentCampaign.name}
              onChange={(e) => setCurrentCampaign({ ...currentCampaign, name: e.target.value })}
              placeholder="e.g., First Time Visitor Follow-up"
              required
            />
          </div>
          <div>
            <Label htmlFor="trigger_event">Trigger</Label>
            <Select
              value={currentCampaign.trigger_event}
              onValueChange={(value) => setCurrentCampaign({ ...currentCampaign, trigger_event: value })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="visit_completed">After a Visit is Completed</SelectItem>
                <SelectItem value="visit_confirmed">When a Visit is Confirmed</SelectItem>
                <SelectItem value="connection_card_submitted">When a Connection Card is Submitted</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <div className="space-y-4">
        <h2 className="text-xl font-semibold">Sequence Steps</h2>
        {currentCampaign.steps.map((step, index) => (
          <Card key={index} className="relative">
            <CardHeader>
                <div className="flex justify-between items-center">
                    <CardTitle>Step {index + 1}</CardTitle>
                    <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => removeStep(index)}
                        className="absolute top-4 right-4"
                        >
                        <Trash2 className="w-4 h-4" />
                    </Button>
                </div>
            </CardHeader>
            <CardContent className="space-y-4">
               <div className="grid md:grid-cols-2 gap-4">
                 <div>
                    <Label>Type</Label>
                    <Select value={step.type} onValueChange={(value) => handleStepChange(index, 'type', value)}>
                        <SelectTrigger><SelectValue/></SelectTrigger>
                        <SelectContent>
                            <SelectItem value="email">Email</SelectItem>
                            <SelectItem value="sms">SMS / MMS</SelectItem>
                        </SelectContent>
                    </Select>
                 </div>
                 <div>
                    <Label>Delay (Days after trigger)</Label>
                    <Input
                        type="number"
                        value={step.delay_days}
                        onChange={(e) => handleStepChange(index, 'delay_days', parseInt(e.target.value))}
                        min="0"
                        required
                    />
                 </div>
               </div>

                {step.type === 'email' && (
                    <>
                        <div>
                            <Label>Email Subject</Label>
                            <Input
                                value={step.subject}
                                onChange={(e) => handleStepChange(index, 'subject', e.target.value)}
                                placeholder="Welcome to our Church!"
                                required
                            />
                        </div>
                        <div>
                            <Label>Email Body</Label>
                            <Textarea
                                value={step.template}
                                onChange={(e) => handleStepChange(index, 'template', e.target.value)}
                                placeholder="Hi {{visitor_name}}, we're so glad you visited..."
                                rows={6}
                                required
                            />
                        </div>
                    </>
                )}

                {step.type === 'sms' && (
                    <div>
                        <Label>SMS/MMS Message</Label>
                        <Textarea
                            value={step.template}
                            onChange={(e) => handleStepChange(index, 'template', e.target.value)}
                            placeholder="Hey {{visitor_name}}! Thanks for visiting us."
                            rows={4}
                            required
                        />
                    </div>
                )}
                
                <div>
                  <Label>Attach Media (Optional)</Label>
                  <div className="flex items-center gap-4 mt-1">
                    <Button type="button" variant="outline" className="gap-2" onClick={() => fileInputRef.current?.click()}>
                      {step.media_url ? <Video className="w-4 h-4" /> : <ImagePlus className="w-4 h-4" />}
                      {step.media_url ? 'Change Media' : 'Add Image/Video'}
                    </Button>
                    <input
                      type="file"
                      accept="image/*,video/*"
                      ref={fileInputRef}
                      onChange={(e) => handleFileUpload(e, index)}
                      className="hidden"
                    />
                    {step.media_url && (
                      <div className="flex items-center gap-2">
                        {step.media_url.includes('.mp4') || step.media_url.includes('.mov') ? (
                          <video src={step.media_url} className="h-12 w-12 object-cover rounded-md" />
                        ) : (
                          <img src={step.media_url} alt="Preview" className="h-12 w-12 object-cover rounded-md" />
                        )}
                        <Button type="button" variant="ghost" size="sm" onClick={() => handleStepChange(index, 'media_url', null)}>
                          <X className="w-4 h-4" />
                        </Button>
                      </div>
                    )}
                  </div>
                </div>

            </CardContent>
          </Card>
        ))}
      </div>

      <Button type="button" variant="outline" onClick={addStep} className="gap-2">
        <Plus className="w-4 h-4" />
        Add Step
      </Button>

      <div className="flex justify-end gap-4 mt-6">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit">
          {campaign ? 'Save Changes' : 'Create Campaign'}
        </Button>
      </div>
    </form>
  );
}