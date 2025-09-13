
import React, { useState, useEffect } from 'react';
import { Visit } from '@/api/entities'; // Changed import path for Visit
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Calendar as CalendarIcon, Loader2 } from 'lucide-react'; // Added Loader2, removed X, Check, ChevronsUpDown
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { format } from 'date-fns';
import { toast } from 'sonner'; // Added toast import
import TagManager from '../common/TagManager'; // Added TagManager import

export default function VisitForm({ visit, onSave, client }) { // Changed props: visit, onSave, client
  const [formData, setFormData] = useState({
    visitor_name: '',
    visitor_email: '',
    visitor_phone: '',
    visit_date: '', // Will be a Date object after useEffect or selection
    service_time: '',
    campus: '',
    notes: '',
    tags: [],
    source: 'manual', // New field
  });
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (visit) {
      setFormData({
        visitor_name: visit.visitor_name || '',
        visitor_email: visit.visitor_email || '',
        visitor_phone: visit.visitor_phone || '',
        visit_date: visit.visit_date ? new Date(visit.visit_date) : '', // Convert to Date object
        service_time: visit.service_time || '',
        campus: visit.campus || '',
        notes: visit.notes || '',
        tags: visit.tags || [],
        source: visit.source || 'manual' // Preserve existing source or default to 'manual'
      });
    } else {
      // Reset form for new entry when visit prop is null or changes to a new visit
      setFormData({
        visitor_name: '',
        visitor_email: '',
        visitor_phone: '',
        visit_date: '',
        service_time: '',
        campus: '',
        notes: '',
        tags: [],
        source: 'manual'
      });
    }
  }, [visit]);

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleTagsUpdate = (newTags) => {
    setFormData(prev => ({ ...prev, tags: newTags }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    const submissionData = {
      ...formData,
      client_id: client.id, // Changed from clientId to client.id
      visit_date: formData.visit_date ? format(formData.visit_date, 'yyyy-MM-dd') : null,
      // 'source' is now part of formData state, so no need to add here explicitly
    };

    try {
      if (visit) {
        await Visit.update(visit.id, submissionData);
        toast.success("Visit updated successfully."); // Added toast
      } else {
        await Visit.create(submissionData);
        toast.success("Visit added successfully."); // Added toast
      }
      onSave(); // Changed from onSuccess to onSave
    } catch (error) {
      console.error("Failed to save visit:", error);
      toast.error("Failed to save visit. Please try again."); // Added toast
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 max-h-[75vh] overflow-y-auto p-1">
      <div className="space-y-4">
        <div>
          <Label htmlFor="visitor_name">Full Name</Label>
          <Input id="visitor_name" value={formData.visitor_name} onChange={(e) => handleChange('visitor_name', e.target.value)} />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label htmlFor="visitor_email">Email</Label>
            <Input id="visitor_email" type="email" value={formData.visitor_email} onChange={(e) => handleChange('visitor_email', e.target.value)} />
          </div>
          <div>
            <Label htmlFor="visitor_phone">Phone</Label>
            <Input id="visitor_phone" value={formData.visitor_phone} onChange={(e) => handleChange('visitor_phone', e.target.value)} />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label>Campus</Label>
            <Select value={formData.campus} onValueChange={(value) => handleChange('campus', value)}>
              <SelectTrigger>
                <SelectValue placeholder="Select a campus" />
              </SelectTrigger>
              <SelectContent>
                {client.campuses?.map(c => <SelectItem key={c.id} value={c.name}>{c.name}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label>Service Time</Label>
            <Select value={formData.service_time} onValueChange={(value) => handleChange('service_time', value)}>
              <SelectTrigger>
                <SelectValue placeholder="Select a service" />
              </SelectTrigger>
              <SelectContent>
                {client.available_services?.map(s => <SelectItem key={s.id} value={s.name}>{s.name}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
        </div>
        <div>
          <Label>Visit Date</Label>
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant={"outline"}
                className="w-full justify-start text-left font-normal"
              >
                <CalendarIcon className="mr-2 h-4 w-4" />
                {formData.visit_date ? format(new Date(formData.visit_date), "PPP") : <span>Pick a date</span>}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0">
              <Calendar
                mode="single"
                selected={formData.visit_date ? new Date(formData.visit_date) : undefined} // Use undefined for no selection
                onSelect={(date) => handleChange('visit_date', date)}
                initialFocus
              />
            </PopoverContent>
          </Popover>
        </div>
        <div>
          <Label htmlFor="notes">Notes</Label>
          <Textarea id="notes" value={formData.notes} onChange={(e) => handleChange('notes', e.target.value)} />
        </div>
        <div>
          <Label>Tags</Label>
          <TagManager
            availableTags={client.custom_tags || []} // Pass client's custom tags
            selectedTags={formData.tags || []}
            onTagsUpdate={handleTagsUpdate}
          />
        </div>
        <div className="flex justify-end">
          <Button type="submit" disabled={isLoading}>
            {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
            {visit ? 'Update Visit' : 'Add Visit'}
          </Button>
        </div>
      </div>
    </form>
  );
}
