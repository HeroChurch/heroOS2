import React, { useState, useEffect } from 'react';
import { EmailTemplate } from '@/api/entities';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FolderPlus, FileText } from 'lucide-react';
import { Skeleton } from "@/components/ui/skeleton";

export default function TemplateManager({ clientId, currentContent, onLoadTemplate, trigger }) {
  const [templates, setTemplates] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaveOpen, setIsSaveOpen] = useState(false);
  const [isLoadOpen, setIsLoadOpen] = useState(false);
  const [newTemplateName, setNewTemplateName] = useState('');

  const loadTemplates = async () => {
    if (!clientId) return;
    setIsLoading(true);
    const clientTemplates = await EmailTemplate.filter({ client_id: clientId });
    setTemplates(clientTemplates);
    setIsLoading(false);
  };

  const handleSaveAsTemplate = async () => {
    if (!newTemplateName.trim()) {
      alert("Please enter a name for the template.");
      return;
    }
    await EmailTemplate.create({
      client_id: clientId,
      name: newTemplateName,
      subject: currentContent.subject,
      body: currentContent.body,
    });
    setNewTemplateName('');
    setIsSaveOpen(false);
  };
  
  const handleLoadClick = () => {
    loadTemplates();
    setIsLoadOpen(true);
  }

  return (
    <>
      {/* Load Template Dialog */}
      <Dialog open={isLoadOpen} onOpenChange={setIsLoadOpen}>
        <DialogTrigger asChild onClick={handleLoadClick}>
            {trigger}
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Load an Email Template</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 max-h-96 overflow-y-auto p-1">
            {isLoading ? (
              <Skeleton className="h-24 w-full" />
            ) : templates.length > 0 ? (
              templates.map(template => (
                <button
                  key={template.id}
                  onClick={() => {
                    onLoadTemplate(template)
                    setIsLoadOpen(false)
                  }}
                  className="w-full text-left p-3 border rounded-lg hover:bg-slate-50 transition-colors flex items-start gap-3"
                >
                  <FileText className="w-5 h-5 text-blue-600 mt-1" />
                  <div>
                    <p className="font-semibold text-slate-800">{template.name}</p>
                    <p className="text-sm text-slate-500 line-clamp-1">{template.subject}</p>
                  </div>
                </button>
              ))
            ) : (
              <p className="text-center text-slate-500 py-8">No saved templates found for this client.</p>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Save as Template Dialog */}
      <Dialog open={isSaveOpen} onOpenChange={setIsSaveOpen}>
        <DialogTrigger asChild>
          <Button variant="outline" className="gap-2">
            <FolderPlus className="w-4 h-4" />
            Save as Template
          </Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Save Current Email as a Template</DialogTitle>
          </DialogHeader>
          <div className="space-y-2 py-4">
            <Label htmlFor="template-name">Template Name</Label>
            <Input
              id="template-name"
              value={newTemplateName}
              onChange={(e) => setNewTemplateName(e.target.value)}
              placeholder="e.g., 'Welcome Email - Version 2'"
            />
          </div>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">Cancel</Button>
            </DialogClose>
            <Button onClick={handleSaveAsTemplate}>Save Template</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}