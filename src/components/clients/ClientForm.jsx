
import React, { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { add } from 'date-fns';

export default function ClientForm({ client, onSubmit, onCancel }) {
  const [formData, setFormData] = useState({
    name: '',
    website_url: '',
    contact_email: '',
    contact_phone: '',
    is_beta_tester: false,
  });

  useEffect(() => {
    if (client) {
      setFormData({
        name: client.name || '',
        website_url: client.website_url || '',
        contact_email: client.contact_email || '',
        contact_phone: client.contact_phone || '',
        is_beta_tester: client.is_beta_tester || false,
      });
    } else {
      setFormData({
        name: '',
        website_url: '',
        contact_email: '',
        contact_phone: '',
        is_beta_tester: false,
      });
    }
  }, [client]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const dataToSubmit = { ...formData };
    if (dataToSubmit.is_beta_tester) {
      dataToSubmit.trial_end = add(new Date(), { years: 2 }).toISOString();
    }
    
    if (onSubmit && typeof onSubmit === 'function') {
        onSubmit(dataToSubmit);
    } else {
        console.error("ClientForm was called without a valid onSubmit function.");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 pt-4">
      <div className="space-y-2">
        <Label htmlFor="name">Client Name</Label>
        <Input
          id="name"
          name="name"
          value={formData.name}
          onChange={handleChange}
          required
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="website_url">Website URL</Label>
        <Input
          id="website_url"
          name="website_url"
          placeholder="https://example.com"
          value={formData.website_url}
          onChange={handleChange}
        />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="contact_email">Contact Email</Label>
          <Input
            id="contact_email"
            name="contact_email"
            type="email"
            placeholder="admin@example.com"
            value={formData.contact_email}
            onChange={handleChange}
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="contact_phone">Contact Phone</Label>
          <Input
            id="contact_phone"
            name="contact_phone"
            type="tel"
            value={formData.contact_phone}
            onChange={handleChange}
          />
        </div>
      </div>
      <div className="flex items-center space-x-2 pt-2">
        <Checkbox
            id="is_beta_tester"
            name="is_beta_tester"
            checked={formData.is_beta_tester}
            onCheckedChange={(checked) => setFormData(prev => ({...prev, is_beta_tester: checked}))}
        />
        <Label htmlFor="is_beta_tester" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
          Beta Tester Account (2 years free access)
        </Label>
      </div>
      <div className="flex justify-end gap-3 pt-4">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit">
          {client ? 'Save Changes' : 'Create Client'}
        </Button>
      </div>
    </form>
  );
}
