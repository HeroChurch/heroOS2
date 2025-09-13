
import React, { useState, useEffect } from 'react';
import { Client, User } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { UploadFile } from '@/api/integrations';
import { Loader2, Church, Palette, Clock, CheckCircle, Upload, ArrowRight, ArrowLeft } from 'lucide-react';
import ColorPicker from '../components/customization/ColorPicker';
import { toast } from 'sonner';
import { Label } from '@/components/ui/label';

const steps = [
  { id: 1, title: 'Welcome', icon: Church },
  { id: 2, title: 'Branding', icon: Palette },
  { id: 3, title: 'Services', icon: Clock },
  { id: 4, 'title': 'Complete', icon: CheckCircle },
];

export default function SetupWizard() {
  const [step, setStep] = useState(1);
  const [client, setClient] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    branding: {
      logo_url: '',
      primary_color: '#3B82F6',
    },
    available_services: [{ name: 'Main Service', times: ['10:00 AM'], campus: 'Main Campus' }],
  });

  useEffect(() => {
    const loadClientData = async () => {
      setIsLoading(true);
      try {
        const user = await User.me();
        if (user.client_id) {
          const clientData = await Client.get(user.client_id);
          setClient(clientData);
          setFormData(prev => ({
            ...prev,
            name: clientData.name || '',
            branding: clientData.branding || prev.branding,
            available_services: clientData.available_services && clientData.available_services.length > 0 ? clientData.available_services : prev.available_services
          }));
        }
      } catch (error) {
        console.error("Failed to load client data", error);
        toast.error("Could not load church data. Please refresh.");
      } finally {
        setIsLoading(false);
      }
    };
    loadClientData();
  }, []);

  const handleNext = () => setStep(prev => Math.min(prev + 1, steps.length));
  const handleBack = () => setStep(prev => Math.max(prev - 1, 1));

  const handleInputChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleBrandingChange = (field, value) => {
    setFormData(prev => ({ ...prev, branding: { ...prev.branding, [field]: value } }));
  };
  
  const handleLogoUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setIsUploading(true);
    try {
      const { file_url } = await UploadFile({ file });
      handleBrandingChange('logo_url', file_url);
      toast.success("Logo uploaded!");
    } catch (error) {
      console.error("Logo upload failed", error);
      toast.error("Logo upload failed.");
    } finally {
      setIsUploading(false);
    }
  };
  
  const handleServiceChange = (index, field, value) => {
    const newServices = [...formData.available_services];
    if (field === 'times') {
        newServices[index][field] = [value];
    } else {
        newServices[index][field] = value;
    }
    setFormData(prev => ({ ...prev, available_services: newServices }));
  };

  const addService = () => {
    setFormData(prev => ({
      ...prev,
      available_services: [...prev.available_services, { name: '', times: [''], campus: '' }]
    }));
  };
  
  const handleFinish = async () => {
    if (!client) return;
    setIsSaving(true);
    try {
      const finalData = {
        ...formData,
        available_services: formData.available_services.filter(s => s.name && s.times[0]),
        setup_completed: true,
      };
      await Client.update(client.id, finalData);
      toast.success("Setup complete!");
      handleNext();
    } catch (error) {
      console.error("Failed to save setup data", error);
      toast.error("An error occurred. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return <div className="min-h-screen bg-slate-100 flex items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-blue-600" /></div>;
  }

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col items-center justify-center p-4 sm:p-6">
       <Card className="w-full max-w-2xl shadow-2xl">
        <CardHeader className="text-center p-6 bg-slate-50 rounded-t-lg">
            <Church className="w-12 h-12 mx-auto text-blue-600" />
            <h1 className="text-2xl font-bold mt-2">Welcome to heroOS</h1>
            <p className="text-slate-500">Let's get your church profile set up in just a few steps.</p>
             <Progress value={(step / (steps.length -1) ) * 100} className="w-full mt-4" />
        </CardHeader>
        <CardContent className="p-8 min-h-[300px] flex flex-col justify-center">
          {step === 1 && (
            <div className="space-y-4">
              <h2 className="text-xl font-semibold text-center">What is the name of your church?</h2>
              <Input
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                placeholder="e.g., Grace Community Church"
                className="text-lg p-6 text-center"
              />
            </div>
          )}
          {step === 2 && (
            <div className="space-y-6">
              <h2 className="text-xl font-semibold">Customize Your Branding</h2>
              <div className="space-y-2">
                <Label>Church Logo</Label>
                <div className="flex items-center gap-4">
                  <input type="file" id="logo-upload" className="hidden" onChange={handleLogoUpload} accept="image/*" />
                  <Button asChild variant="outline" className="cursor-pointer">
                    <label htmlFor="logo-upload" className="flex items-center gap-2 cursor-pointer">
                        <Upload className="w-4 h-4" /> {isUploading ? 'Uploading...' : 'Upload Logo'}
                    </label>
                  </Button>
                  {formData.branding.logo_url && <img src={formData.branding.logo_url} alt="logo" className="h-12 w-auto bg-slate-100 p-1 rounded"/>}
                </div>
              </div>
              <div className="space-y-2">
                <Label>Primary Brand Color</Label>
                <ColorPicker color={formData.branding.primary_color} onChange={(color) => handleBrandingChange('primary_color', color)} />
              </div>
            </div>
          )}
          {step === 3 && (
            <div className="space-y-4">
              <h2 className="text-xl font-semibold mb-4">Add Your Service Times</h2>
              {formData.available_services.map((service, index) => (
                <div key={index} className="grid grid-cols-1 sm:grid-cols-3 gap-2 p-3 border rounded-lg bg-slate-50">
                  <Input placeholder="Service/Event Name" value={service.name} onChange={(e) => handleServiceChange(index, 'name', e.target.value)} />
                  <Input placeholder="Time (e.g., 10:00 AM)" value={service.times[0]} onChange={(e) => handleServiceChange(index, 'times', e.target.value)} />
                  <Input placeholder="Campus Name" value={service.campus} onChange={(e) => handleServiceChange(index, 'campus', e.target.value)} />
                </div>
              ))}
              <Button variant="outline" onClick={addService}>Add another service</Button>
            </div>
          )}
          {step === 4 && (
            <div className="text-center">
              <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
              <h2 className="text-2xl font-bold">Setup Complete!</h2>
              <p className="text-slate-600 mt-2">You're all set. You can now explore your heroOS dashboard and manage your church effectively.</p>
              <Button onClick={() => window.location.href = '/'} className="mt-6">
                Go to Dashboard <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </div>
          )}
        </CardContent>
        {step < 4 && (
          <div className="flex justify-between p-6 border-t bg-slate-50 rounded-b-lg">
            <Button variant="outline" onClick={handleBack} disabled={step === 1}>
                <ArrowLeft className="w-4 h-4 mr-2" /> Back
            </Button>
            {step < 3 ? (
              <Button onClick={handleNext}>
                Next <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            ) : (
              <Button onClick={handleFinish} disabled={isSaving}>
                {isSaving ? <Loader2 className="w-4 h-4 mr-2 animate-spin"/> : <CheckCircle className="w-4 h-4 mr-2" />}
                Finish Setup
              </Button>
            )}
          </div>
        )}
      </Card>
    </div>
  );
}
