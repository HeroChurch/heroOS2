
import React, { useState, useEffect, useCallback } from 'react';
import { ARExperience, Client, User, MediaAsset } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import { createPageUrl } from '@/utils';
import { Plus, Edit, Trash2, MoreVertical, QrCode, Upload, Link as LinkIcon, Loader2, Copy } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { UploadFile } from '@/api/integrations';
import QRCodeGenerator from '../components/common/QRCodeGenerator';

const ARExperienceForm = ({ experience, onSave, onCancel, client, mediaAssets }) => {
  const [formData, setFormData] = useState({ name: '', slug: '', description: '', glb_asset_url: '', usdz_asset_url: '', thumbnail_url: '' });
  const [isUploading, setIsUploading] = useState({ glb: false, usdz: false, thumb: false });

  useEffect(() => {
    if (experience) {
      setFormData(experience);
    } else {
      setFormData(prev => ({ ...prev, slug: `ar-${Date.now()}` }));
    }
  }, [experience]);

  const handleChange = (field, value) => {
    const newSlug = field === 'name' ? value.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '') : formData.slug;
    setFormData(prev => ({ ...prev, [field]: value, slug: newSlug }));
  };

  const handleFileUpload = async (e, field) => {
    const file = e.target.files[0];
    if (!file) return;

    setIsUploading(prev => ({ ...prev, [field]: true }));
    try {
      const { file_url } = await UploadFile({ file });
      handleChange(`${field}_asset_url`, file_url);
    } catch (err) {
      toast.error(`Failed to upload ${field.toUpperCase()} model.`);
      console.error(err);
    } finally {
      setIsUploading(prev => ({ ...prev, [field]: false }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 pt-4">
      <div>
        <Label htmlFor="name">Experience Name</Label>
        <Input id="name" value={formData.name} onChange={e => handleChange('name', e.target.value)} required />
      </div>
      <div>
        <Label htmlFor="slug">Public URL Slug</Label>
        <Input id="slug" value={formData.slug} onChange={e => handleChange('slug', e.target.value)} required />
      </div>
      <div>
        <Label htmlFor="description">Description</Label>
        <Textarea id="description" value={formData.description} onChange={e => handleChange('description', e.target.value)} />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <Label>.glb Model (for Android/Web)</Label>
          <input type="file" id="glb-upload" className="hidden" onChange={e => handleFileUpload(e, 'glb')} accept=".glb" />
          <Button type="button" variant="outline" className="w-full" onClick={() => document.getElementById('glb-upload').click()} disabled={isUploading.glb}>
            {isUploading.glb ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Upload className="w-4 h-4 mr-2" />} Upload .glb
          </Button>
          {formData.glb_asset_url && <p className="text-xs text-green-600 truncate mt-1">{formData.glb_asset_url.split('/').pop()}</p>}
        </div>
        <div>
          <Label>.usdz Model (for iOS)</Label>
          <input type="file" id="usdz-upload" className="hidden" onChange={e => handleFileUpload(e, 'usdz')} accept=".usdz" />
          <Button type="button" variant="outline" className="w-full" onClick={() => document.getElementById('usdz-upload').click()} disabled={isUploading.usdz}>
            {isUploading.usdz ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Upload className="w-4 h-4 mr-2" />} Upload .usdz
          </Button>
           {formData.usdz_asset_url && <p className="text-xs text-green-600 truncate mt-1">{formData.usdz_asset_url.split('/').pop()}</p>}
        </div>
      </div>
      <div>
        <Label>Thumbnail Image</Label>
        <input type="file" id="thumb-upload" className="hidden" onChange={async (e) => {
            const file = e.target.files[0];
            if (!file) return;
            setIsUploading(prev => ({ ...prev, thumb: true }));
            try {
              const { file_url } = await UploadFile({ file });
              handleChange('thumbnail_url', file_url);
            } catch (err) { toast.error('Thumbnail upload failed'); }
             finally { setIsUploading(prev => ({ ...prev, thumb: false }));}
        }} accept="image/*" />
        <Button type="button" variant="outline" className="w-full" onClick={() => document.getElementById('thumb-upload').click()} disabled={isUploading.thumb}>
            {isUploading.thumb ? <Loader2 className="w-4 h-4 animate-spin mr-2"/> : <Upload className="w-4 h-4 mr-2" />} Upload Thumbnail
        </Button>
        {formData.thumbnail_url && <img src={formData.thumbnail_url} alt="thumbnail" className="w-24 h-24 object-cover mt-2 rounded-lg" />}
      </div>
      <div className="flex justify-end gap-2 pt-4">
        <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
        <Button type="submit">{experience ? 'Save Experience' : 'Create Experience'}</Button>
      </div>
    </form>
  );
};

export default function ARExperiencesPage() {
  const [experiences, setExperiences] = useState([]);
  const [client, setClient] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingExperience, setEditingExperience] = useState(null);
  const [qrCodeData, setQrCodeData] = useState({ open: false, url: '', settings: null, pageId: null });

  const loadData = useCallback(async () => {
    setIsLoading(true);
    try {
      const user = await User.me();
      if (user?.client_id) {
        const [experienceData, clientData] = await Promise.all([
          ARExperience.list(), Client.get(user.client_id)
        ]);
        setExperiences(experienceData);
        setClient(clientData);
      }
    } catch (e) {
      console.error(e); toast.error("Failed to load AR experiences.");
    }
    setIsLoading(false);
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  const handleSave = async (data) => {
    try {
      if (editingExperience) {
        await ARExperience.update(editingExperience.id, data);
        toast.success("AR Experience updated!");
      } else {
        await ARExperience.create({ ...data, client_id: client.id });
        toast.success("AR Experience created!");
      }
      loadData(); setIsFormOpen(false); setEditingExperience(null);
    } catch (e) {
      toast.error("Failed to save AR Experience."); console.error(e);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this AR experience?")) {
      try {
        await ARExperience.delete(id);
        toast.success("AR Experience deleted.");
        loadData();
      } catch (e) {
        toast.error("Failed to delete AR Experience."); console.error(e);
      }
    }
  };

  const handleEdit = (exp) => { setEditingExperience(exp); setIsFormOpen(true); };
  
  const handleGenerateQr = (exp) => {
      const publicUrl = `${window.location.origin}${createPageUrl(`PublicARViewer?slug=${exp.slug}`)}`;
      setQrCodeData({ open: true, url: publicUrl, settings: exp.qr_code_settings, pageId: exp.id });
  };

  const handleCopyLink = (slug) => {
    const publicUrl = `${window.location.origin}${createPageUrl(`PublicARViewer?slug=${slug}`)}`;
    navigator.clipboard.writeText(publicUrl);
    toast.success("Public link copied to clipboard!");
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">AR Marketing Experiences</h1>
          <p className="text-slate-600 mt-1">Create and manage your Web-based Augmented Reality experiences.</p>
        </div>
        <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2" onClick={() => setEditingExperience(null)}><Plus /> Create New Experience</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>{editingExperience ? 'Edit AR Experience' : 'Create New AR Experience'}</DialogTitle></DialogHeader>
            <ARExperienceForm experience={editingExperience} onSave={handleSave} onCancel={() => setIsFormOpen(false)} client={client} />
          </DialogContent>
        </Dialog>
      </div>

       <Card>
          <CardHeader>
              <CardTitle>Your AR Experiences</CardTitle>
              <CardDescription>A list of all created AR experiences.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {isLoading && <p>Loading...</p>}
              {!isLoading && experiences.length === 0 && <p className="col-span-full text-center py-8 text-slate-500">No AR experiences created yet.</p>}
              {!isLoading && experiences.map(exp => (
                <Card key={exp.id} className="flex flex-col">
                    <div className="aspect-video bg-slate-100 rounded-t-lg flex items-center justify-center">
                        <img src={exp.thumbnail_url || 'https://placehold.co/400x300/e2e8f0/64748b?text=No+Image'} alt={exp.name} className="w-full h-full object-cover rounded-t-lg"/>
                    </div>
                  <CardHeader>
                    <div className="flex justify-between items-start">
                        <div>
                            <CardTitle className="text-base">{exp.name}</CardTitle>
                            <CardDescription>Views: {exp.view_count || 0}</CardDescription>
                        </div>
                         <DropdownMenu>
                            <DropdownMenuTrigger asChild><Button variant="ghost" size="icon"><MoreVertical className="w-4 h-4"/></Button></DropdownMenuTrigger>
                            <DropdownMenuContent>
                                <DropdownMenuItem onClick={() => handleEdit(exp)}><Edit className="w-4 h-4 mr-2"/>Edit</DropdownMenuItem>
                                <DropdownMenuItem onClick={() => handleCopyLink(exp.slug)}><Copy className="w-4 h-4 mr-2"/>Copy Public Link</DropdownMenuItem>
                                <DropdownMenuItem onClick={() => handleGenerateQr(exp)}><QrCode className="w-4 h-4 mr-2"/>Generate QR Code</DropdownMenuItem>
                                <DropdownMenuItem onClick={() => handleDelete(exp.id)} className="text-red-500"><Trash2 className="w-4 h-4 mr-2"/>Delete</DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>
                  </CardHeader>
                </Card>
              ))}
            </div>
          </CardContent>
       </Card>
       
       <Dialog open={qrCodeData.open} onOpenChange={(open) => setQrCodeData(prev => ({...prev, open}))}>
            <QRCodeGenerator 
                url={qrCodeData.url} 
                initialSettings={qrCodeData.settings} 
                pageId={qrCodeData.pageId} 
                onSaveSettings={async (settings) => await ARExperience.update(qrCodeData.pageId, { qr_code_settings: settings })}
            />
       </Dialog>
    </div>
  );
}
