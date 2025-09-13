import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { CheckCircle } from 'lucide-react';

export default function PrayerFormPreview({ config, churchName }) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    request: '',
    isAnonymous: false,
    allowOnWall: false,
  });
  const [showSuccess, setShowSuccess] = useState(false);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setShowSuccess(true);
    // Reset after showing success
    setTimeout(() => {
      setShowSuccess(false);
      setFormData({
        name: '',
        email: '',
        phone: '',
        request: '',
        isAnonymous: false,
        allowOnWall: false,
      });
    }, 3000);
  };

  if (showSuccess) {
    return (
      <div className="w-full max-w-lg mx-auto p-8 text-center bg-white rounded-lg shadow-sm">
        <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-slate-900">Thank You!</h2>
        <p className="text-slate-600 mt-2">{config.success_message || 'Your prayer request has been received.'}</p>
        <p className="text-xs text-slate-400 mt-4">This is a preview - no actual request was submitted</p>
      </div>
    );
  }

  const showContactFields = !formData.isAnonymous && (config.collect_name || config.collect_email || config.collect_phone);

  return (
    <div className="w-full max-w-lg mx-auto p-4 sm:p-8 bg-white rounded-lg shadow-sm">
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="text-center">
          {config.logo_url && (
            <img 
              src={config.logo_url} 
              alt="Logo" 
              className="h-16 mx-auto mb-4 object-contain" 
            />
          )}
          <h1 
            className="text-2xl font-bold" 
            style={{ color: config.primary_color }}
          >
            {config.form_title || 'Submit a Prayer Request'}
          </h1>
          <p className="text-slate-600 mt-2">
            {config.form_description || 'Let us know how we can pray for you.'}
          </p>
        </div>
        
        <div className="space-y-3">
          <div className="flex items-center space-x-2">
            <Checkbox 
              id="preview-isAnonymous" 
              checked={formData.isAnonymous} 
              onCheckedChange={(checked) => setFormData(p => ({...p, isAnonymous: checked}))} 
            />
            <Label htmlFor="preview-isAnonymous">I'd like to remain anonymous</Label>
          </div>
        </div>
        
        {showContactFields && (
          <div className="grid grid-cols-1 gap-4">
            {config.collect_name && (
              <div className="space-y-2">
                <Label htmlFor="preview-name">
                  Your Name {config.require_name && <span className="text-red-500">*</span>}
                </Label>
                <Input 
                  id="preview-name" 
                  name="name" 
                  value={formData.name} 
                  onChange={handleChange}
                  placeholder="John Smith"
                />
              </div>
            )}
            {config.collect_email && (
              <div className="space-y-2">
                <Label htmlFor="preview-email">
                  Your Email {config.require_email && <span className="text-red-500">*</span>}
                </Label>
                <Input 
                  id="preview-email" 
                  name="email" 
                  type="email" 
                  value={formData.email} 
                  onChange={handleChange}
                  placeholder="john@example.com"
                />
              </div>
            )}
            {config.collect_phone && (
              <div className="space-y-2">
                <Label htmlFor="preview-phone">
                  Your Phone {config.require_phone && <span className="text-red-500">*</span>}
                </Label>
                <Input 
                  id="preview-phone" 
                  name="phone" 
                  type="tel" 
                  value={formData.phone} 
                  onChange={handleChange}
                  placeholder="(555) 123-4567"
                />
              </div>
            )}
          </div>
        )}
        
        <div className="space-y-2">
          <Label htmlFor="preview-request">Prayer Request <span className="text-red-500">*</span></Label>
          <Textarea 
            id="preview-request" 
            name="request" 
            value={formData.request} 
            onChange={handleChange} 
            rows={5} 
            placeholder="Please pray for my family during this difficult time..."
          />
        </div>
        
        <div className="space-y-3">
          <div className="flex items-center space-x-2">
            <Checkbox 
              id="preview-allowOnWall" 
              checked={formData.allowOnWall} 
              onCheckedChange={(checked) => setFormData(p => ({...p, allowOnWall: checked}))}
            />
            <Label htmlFor="preview-allowOnWall">It's okay to share this on the public prayer wall</Label>
          </div>
        </div>

        <Button 
          type="submit" 
          className="w-full" 
          style={{ backgroundColor: config.primary_color }}
        >
          Submit Request
        </Button>
      </form>
      
      <div className="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
        <p className="text-xs text-blue-700 text-center">
          <strong>Preview Mode:</strong> This form shows how it will appear to your visitors. No requests will actually be submitted.
        </p>
      </div>
    </div>
  );
}