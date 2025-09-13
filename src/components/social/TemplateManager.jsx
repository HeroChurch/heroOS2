import React, { useState } from 'react';
import { SocialMediaTemplate } from '@/api/entities';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogClose,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Plus, Edit, Trash2, Sparkles, X } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

function TemplateForm({ template, client, onSave }) {
  const [formData, setFormData] = useState({
    name: template?.name || '',
    content_template: template?.content_template || '',
    hashtags: template?.hashtags || [],
  });
  const [hashtagInput, setHashtagInput] = useState('');

  const addHashtag = () => {
    const newHashtag = hashtagInput.trim().replace('#', '');
    if (newHashtag && !formData.hashtags.includes(newHashtag)) {
      setFormData(p => ({ ...p, hashtags: [...p.hashtags, newHashtag] }));
      setHashtagInput('');
    }
  };

  const removeHashtag = (hashtagToRemove) => {
    setFormData(p => ({ ...p, hashtags: p.hashtags.filter(h => h !== hashtagToRemove) }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({ ...formData, client_id: client.id });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 py-4">
      <div className="space-y-2">
        <Label htmlFor="name">Template Name</Label>
        <Input id="name" value={formData.name} onChange={e => setFormData(p => ({...p, name: e.target.value}))} placeholder="e.g., Sunday Sermon Snippet" required />
      </div>
      <div className="space-y-2">
        <Label htmlFor="content_template">Content Template</Label>
        <Textarea id="content_template" value={formData.content_template} onChange={e => setFormData(p => ({...p, content_template: e.target.value}))} placeholder="Join us this Sunday for... {{sermon_title}}" rows={6} required />
        <p className="text-xs text-slate-500">Use variables like {'{{sermon_title}}'}, {'{{event_name}}'}, etc.</p>
      </div>
      <div className="space-y-2">
        <Label>Default Hashtags</Label>
        <div className="flex gap-2">
          <Input value={hashtagInput} onChange={e => setHashtagInput(e.target.value)} placeholder="Add hashtag" onKeyPress={e => e.key === 'Enter' && (e.preventDefault(), addHashtag())} />
          <Button type="button" onClick={addHashtag} variant="outline">Add</Button>
        </div>
        <div className="flex flex-wrap gap-2 pt-2">
          {formData.hashtags.map(hashtag => (
            <Badge key={hashtag} variant="secondary" className="flex items-center gap-1">
              #{hashtag} <button type="button" onClick={() => removeHashtag(hashtag)}><X className="w-3 h-3" /></button>
            </Badge>
          ))}
        </div>
      </div>
      <DialogFooter>
        <DialogClose asChild><Button type="button" variant="outline">Cancel</Button></DialogClose>
        <Button type="submit">{template ? 'Save Changes' : 'Create Template'}</Button>
      </DialogFooter>
    </form>
  );
}

export default function TemplateManager({ templates, client, onTemplatesChange }) {
  const [showForm, setShowForm] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState(null);

  const handleSave = async (data) => {
    try {
      if (editingTemplate) {
        await SocialMediaTemplate.update(editingTemplate.id, data);
      } else {
        await SocialMediaTemplate.create(data);
      }
      setShowForm(false);
      setEditingTemplate(null);
      onTemplatesChange();
    } catch (error) {
      console.error('Failed to save template:', error);
      alert('Failed to save template');
    }
  };

  const handleDelete = async (templateId) => {
    if (confirm('Are you sure you want to delete this template?')) {
      try {
        await SocialMediaTemplate.delete(templateId);
        onTemplatesChange();
      } catch (error) {
        console.error('Failed to delete template:', error);
        alert('Failed to delete template');
      }
    }
  };

  return (
    <Card className="border-0 shadow-sm">
      <CardHeader>
        <div className="flex justify-between items-center">
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="w-5 h-5" />
            Manage Templates
          </CardTitle>
          <Dialog open={showForm} onOpenChange={setShowForm}>
            <DialogTrigger asChild>
              <Button onClick={() => setEditingTemplate(null)}>
                <Plus className="w-4 h-4 mr-2" />
                New Template
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{editingTemplate ? 'Edit Template' : 'Create New Template'}</DialogTitle>
              </DialogHeader>
              <TemplateForm template={editingTemplate} client={client} onSave={handleSave} />
            </DialogContent>
          </Dialog>
        </div>
      </CardHeader>
      <CardContent>
        {templates.length > 0 ? (
          <div className="space-y-3">
            {templates.map(template => (
              <Card key={template.id} className="bg-slate-50 border-0">
                <CardContent className="p-4 flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-slate-800">{template.name}</p>
                    <p className="text-sm text-slate-600 line-clamp-1">{template.content_template}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button variant="ghost" size="sm" onClick={() => { setEditingTemplate(template); setShowForm(true); }}>
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button variant="ghost" size="sm" className="text-red-600 hover:text-red-700" onClick={() => handleDelete(template.id)}>
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <h3 className="text-lg font-medium text-slate-900 mb-2">No Templates Created</h3>
            <p className="text-slate-500">Create reusable templates to speed up your post creation.</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}