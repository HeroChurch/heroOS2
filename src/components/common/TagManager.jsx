import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Plus, X, Tags, Settings, Users, Calendar } from 'lucide-react';
import { toast } from 'sonner';

const predefinedTags = {
  ministry: ['Small Group Leader', 'Deacon', 'Elder', 'Pastor', 'Worship Team', 'Tech Team', 'Hospitality', 'Prayer Team', 'Usher', 'Greeter', 'Kids Ministry', 'Youth Leader'],
  engagement: ['Volunteer', 'Regular Giver', 'Small Group Participant', 'Event Attendee', 'Baptized', 'New Member', 'Active', 'Inactive'],
  demographic: ['Senior', 'Young Adult', 'Student', 'Parent', 'Single', 'Married', 'First-Time Visitor', 'Returning Visitor'],
};

const tagCategories = {
  ministry: { label: 'Ministry & Roles', color: 'bg-blue-100 text-blue-800' },
  engagement: { label: 'Engagement Level', color: 'bg-green-100 text-green-800' },
  demographic: { label: 'Demographics', color: 'bg-purple-100 text-purple-800' },
  custom: { label: 'Custom', color: 'bg-gray-100 text-gray-800' },
};

export default function TagManager({ availableTags = [], onTagsUpdate }) {
  const [customTags, setCustomTags] = useState(() => availableTags.filter(t => !Object.values(predefinedTags).flat().includes(t.name)));
  const [newTagName, setNewTagName] = useState('');

  const handleAddTag = () => {
    if (newTagName.trim() && !customTags.find(t => t.name.toLowerCase() === newTagName.trim().toLowerCase())) {
      const newTag = { name: newTagName.trim(), category: 'custom' };
      const updatedTags = [...customTags, newTag];
      setCustomTags(updatedTags);
      onTagsUpdate([...availableTags, newTag]);
      setNewTagName('');
      toast.success(`Tag "${newTag.name}" added.`);
    } else {
      toast.error("Tag cannot be empty or a duplicate.");
    }
  };

  const handleRemoveTag = (tagToRemove) => {
    const updatedCustomTags = customTags.filter(tag => tag.name !== tagToRemove.name);
    setCustomTags(updatedCustomTags);
    onTagsUpdate(availableTags.filter(t => t.name !== tagToRemove.name));
    toast.info(`Tag "${tagToRemove.name}" removed.`);
  };

  const renderTags = (tags, category) => (
    <div className="flex flex-wrap gap-2">
      {tags.map(tag => (
        <Badge key={tag} className={`${tagCategories[category].color} font-normal`}>
          {tag}
        </Badge>
      ))}
    </div>
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2"><Tags className="w-5 h-5" /> Manage Tags</CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="predefined">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="predefined">Suggested Tags</TabsTrigger>
            <TabsTrigger value="custom">Your Custom Tags</TabsTrigger>
          </TabsList>
          <TabsContent value="predefined" className="mt-4 space-y-4">
            <div>
              <h4 className="font-semibold mb-2 text-sm text-slate-600">{tagCategories.ministry.label}</h4>
              {renderTags(predefinedTags.ministry, 'ministry')}
            </div>
            <div>
              <h4 className="font-semibold mb-2 text-sm text-slate-600">{tagCategories.engagement.label}</h4>
              {renderTags(predefinedTags.engagement, 'engagement')}
            </div>
            <div>
              <h4 className="font-semibold mb-2 text-sm text-slate-600">{tagCategories.demographic.label}</h4>
              {renderTags(predefinedTags.demographic, 'demographic')}
            </div>
             <p className="text-xs text-slate-500 pt-2 border-t">Suggested tags are always available. Add your own custom tags in the next tab.</p>
          </TabsContent>
          <TabsContent value="custom" className="mt-4 space-y-4">
            <div className="flex gap-2">
              <Input
                placeholder="New custom tag..."
                value={newTagName}
                onChange={(e) => setNewTagName(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleAddTag()}
              />
              <Button onClick={handleAddTag}><Plus className="w-4 h-4 mr-2" /> Add</Button>
            </div>
            <div className="flex flex-wrap gap-2 min-h-[50px]">
              {customTags.map(tag => (
                <Badge key={tag.name} className={`${tagCategories.custom.color} font-normal group`}>
                  {tag.name}
                  <button onClick={() => handleRemoveTag(tag)} className="ml-2 opacity-50 group-hover:opacity-100">
                    <X className="w-3 h-3" />
                  </button>
                </Badge>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}