import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Plus, Trash2 } from 'lucide-react';

export default function CampusManager({ campuses, onUpdate }) {
  const handleCampusChange = (index, field, value) => {
    const newCampuses = [...campuses];
    newCampuses[index][field] = value;
    onUpdate(newCampuses);
  };
  
  const handleSocialChange = (campusIndex, socialField, value) => {
      const newCampuses = [...campuses];
      if (!newCampuses[campusIndex].social_links) {
          newCampuses[campusIndex].social_links = {};
      }
      newCampuses[campusIndex].social_links[socialField] = value;
      onUpdate(newCampuses);
  }

  const addCampus = () => {
    onUpdate([...campuses, { id: crypto.randomUUID(), name: '', address: '', pastor: '', phone: '', social_links: {} }]);
  };

  const removeCampus = (index) => {
    const newCampuses = campuses.filter((_, i) => i !== index);
    onUpdate(newCampuses);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Church Campuses</CardTitle>
        <CardDescription>Manage your church's physical locations and their specific details.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {campuses.map((campus, index) => (
          <div key={campus.id || index} className="p-4 border rounded-lg bg-slate-50 space-y-4">
            <div className="flex justify-between items-center">
              <Label className="font-semibold text-lg">Campus {index + 1}: {campus.name}</Label>
              <Button variant="ghost" size="icon" onClick={() => removeCampus(index)} className="text-destructive hover:text-destructive">
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label>Campus Name</Label>
                <Input value={campus.name || ''} onChange={(e) => handleCampusChange(index, 'name', e.target.value)} placeholder="e.g., Main Campus" />
              </div>
              <div>
                <Label>Campus Address</Label>
                <Input value={campus.address || ''} onChange={(e) => handleCampusChange(index, 'address', e.target.value)} placeholder="e.g., 123 Main St, Anytown, USA" />
              </div>
              <div>
                <Label>Campus Pastor</Label>
                <Input value={campus.pastor || ''} onChange={(e) => handleCampusChange(index, 'pastor', e.target.value)} placeholder="e.g., John Doe" />
              </div>
               <div>
                <Label>Campus Phone</Label>
                <Input value={campus.phone || ''} onChange={(e) => handleCampusChange(index, 'phone', e.target.value)} placeholder="e.g., (555) 123-4567" />
              </div>
            </div>
            <div>
                 <Label className="font-medium">Campus Social Links (Optional)</Label>
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-2">
                     <Input value={campus.social_links?.facebook || ''} onChange={(e) => handleSocialChange(index, 'facebook', e.target.value)} placeholder="Facebook URL" />
                     <Input value={campus.social_links?.instagram || ''} onChange={(e) => handleSocialChange(index, 'instagram', e.target.value)} placeholder="Instagram URL" />
                     <Input value={campus.social_links?.twitter || ''} onChange={(e) => handleSocialChange(index, 'twitter', e.target.value)} placeholder="Twitter/X URL" />
                     <Input value={campus.social_links?.youtube || ''} onChange={(e) => handleSocialChange(index, 'youtube', e.target.value)} placeholder="YouTube URL" />
                 </div>
            </div>
          </div>
        ))}
        <Button variant="secondary" onClick={addCampus} className="w-full gap-2">
          <Plus className="w-4 h-4" /> Add Campus
        </Button>
      </CardContent>
    </Card>
  );
}