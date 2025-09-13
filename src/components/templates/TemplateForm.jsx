import React, { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/dialog';
import { Paintbrush } from 'lucide-react';
import EmailBuilder from '../email-builder/EmailBuilder';

export default function TemplateForm({ template, onSubmit, onCancel }) {
  const [formData, setFormData] = useState({
    name: '',
    subject: '',
    body: '',
    elements: [],
  });
  const [showBuilder, setShowBuilder] = useState(false);

  useEffect(() => {
    if (template) {
      setFormData({
        name: template.name || '',
        subject: template.subject || '',
        body: template.body || '',
        elements: template.elements || [],
      });
    } else {
      setFormData({ name: '', subject: '', body: '', elements: [] });
    }
  }, [template]);

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleBuilderSave = (emailData) => {
    setFormData(prev => ({
      ...prev,
      subject: emailData.subject,
      body: emailData.body,
      elements: emailData.elements,
    }));
    setShowBuilder(false);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // Ensure we don't submit the showBuilder state
    const { ...dataToSubmit } = formData;
    onSubmit(dataToSubmit);
  };
  
  const getPreviewContent = () => {
    return formData.body
      .replace(/{{church_name}}/g, 'Grace Community Church')
      .replace(/{{visitor_name}}/g, 'John Smith');
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 pt-4">
      <div className="grid md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="name">Template Name</Label>
          <Input
            id="name"
            value={formData.name}
            onChange={(e) => handleChange('name', e.target.value)}
            placeholder="e.g., 'Welcome Email' or 'Christmas Invite'"
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="subject">Subject</Label>
          <Input
            id="subject"
            value={formData.subject}
            onChange={(e) => handleChange('subject', e.target.value)}
            placeholder="Email subject line..."
            required
          />
        </div>
      </div>
      
      <div className="grid md:grid-cols-2 gap-6 pt-4">
        {/* Editor Column */}
        <div className="space-y-2">
          <div className="flex justify-between items-center mb-1">
            <Label htmlFor="body">Editor</Label>
            <Dialog open={showBuilder} onOpenChange={setShowBuilder}>
              <DialogTrigger asChild>
                <Button variant="outline" size="sm" className="gap-2">
                  <Paintbrush className="w-4 h-4" />
                  Launch Visual Builder
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-screen-xl w-full h-screen max-h-screen p-0">
                <EmailBuilder
                  initialContent={{
                    subject: formData.subject,
                    elements: formData.elements,
                  }}
                  onSave={handleBuilderSave}
                  onCancel={() => setShowBuilder(false)}
                />
              </DialogContent>
            </Dialog>
          </div>
          <div className="p-4 bg-white rounded-lg border border-slate-200 h-96 overflow-y-auto">
            <div 
              className="prose prose-sm max-w-none"
              dangerouslySetInnerHTML={{ __html: getPreviewContent() }}
            />
          </div>
        </div>

        {/* Preview Column */}
        <div className="space-y-2">
          <Label>Live Preview (Rendered)</Label>
           <div className="p-4 bg-white rounded-lg border border-slate-200 h-96 overflow-y-auto">
            <div 
              className="prose prose-sm max-w-none"
              dangerouslySetInnerHTML={{ __html: getPreviewContent() }}
            />
          </div>
        </div>
      </div>

      <div className="flex justify-end gap-3 pt-4">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit">
          Save Template
        </Button>
      </div>
    </form>
  );
}