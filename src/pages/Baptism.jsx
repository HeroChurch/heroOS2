import React, { useState, useEffect } from 'react';
import { BaptismSignUp, BaptismPrepStep, Client } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import BaptismCandidateDetails from '../components/baptism/BaptismCandidateDetails';
import BaptismPrepStepForm from '../components/baptism/BaptismPrepStepForm';
import BaptismSignUpForm from '../components/baptism/BaptismSignUpForm';
import BaptismConfig from '../components/baptism/BaptismConfig';
import { toast } from 'sonner';
import { Plus, Settings } from 'lucide-react';

export default function BaptismPage() {
  const [signUps, setSignUps] = useState([]);
  const [prepSteps, setPrepSteps] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedSignUp, setSelectedSignUp] = useState(null);
  const [showSignUpForm, setShowSignUpForm] = useState(false);
  const [showPrepStepForm, setShowPrepStepForm] = useState(false);
  const [editingPrepStep, setEditingPrepStep] = useState(null);
  const [client, setClient] = useState(null);
  const [activeTab, setActiveTab] = useState("candidates");

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [signUpsData, prepStepsData, clientData] = await Promise.all([
        BaptismSignUp.list('-created_date'),
        BaptismPrepStep.list('order'),
        Client.list().then(c => c[0] || null)
      ]);
      setSignUps(signUpsData);
      setPrepSteps(prepStepsData);
      setClient(clientData);
    } catch (error) {
      toast.error("Failed to load baptism data.");
      console.error(error);
    }
    setIsLoading(false);
  };

  const handleSaveConfig = async (config) => {
    if (!client) return;
    try {
        await Client.update(client.id, { baptism_config: config });
        setClient(prev => ({ ...prev, baptism_config: config }));
        toast.success("Settings saved successfully!");
    } catch (e) {
        toast.error("Failed to save settings.");
    }
  };

  const handleSelectSignUp = (signUp) => {
    setSelectedSignUp(signUp);
  };

  const handleCloseDetails = () => {
    setSelectedSignUp(null);
  };

  const handleSaveSignUp = async (data) => {
    try {
      if (data.id) {
        await BaptismSignUp.update(data.id, data);
        toast.success("Sign-up updated.");
      } else {
        await BaptismSignUp.create(data);
        toast.success("New sign-up added.");
      }
      setShowSignUpForm(false);
      loadData();
    } catch (error) {
      toast.error("Failed to save sign-up.");
    }
  };

  const handleSavePrepStep = async (data) => {
    try {
      if (data.id) {
        await BaptismPrepStep.update(data.id, data);
        toast.success("Prep step updated.");
      } else {
        await BaptismPrepStep.create({ ...data, client_id: client.id });
        toast.success("New prep step added.");
      }
      setShowPrepStepForm(false);
      setEditingPrepStep(null);
      loadData();
    } catch (error) {
      toast.error("Failed to save prep step.");
    }
  };

  const handleDeletePrepStep = async (id) => {
    if (window.confirm("Are you sure you want to delete this step?")) {
        try {
            await BaptismPrepStep.delete(id);
            toast.success("Prep step deleted.");
            loadData();
        } catch(e) {
            toast.error("Failed to delete prep step.");
        }
    }
  };

  const statusCounts = signUps.reduce((acc, s) => {
    acc[s.status] = (acc[s.status] || 0) + 1;
    return acc;
  }, {});

  return (
    <div className="p-6 space-y-6">
        <div className="flex justify-between items-center">
            <div>
                <h1 className="text-3xl font-bold">Baptism Management</h1>
                <p className="text-muted-foreground">Manage baptism sign-ups and preparation steps.</p>
            </div>
             <div className="flex items-center gap-2">
                <Button onClick={() => setActiveTab('settings')}>
                    <Settings className="w-4 h-4 mr-2" />
                    Configure Widget
                </Button>
                <Button onClick={() => setShowSignUpForm(true)}>
                    <Plus className="w-4 h-4 mr-2" />
                    Add Sign-up Manually
                </Button>
            </div>
        </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {['submitted', 'approved', 'scheduled', 'completed'].map(status => (
            <Card key={status}>
                <CardHeader>
                    <CardTitle className="capitalize">{status}</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-3xl font-bold">{statusCounts[status] || 0}</p>
                </CardContent>
            </Card>
        ))}
      </div>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList>
                <TabsTrigger value="candidates">Candidates</TabsTrigger>
                <TabsTrigger value="prep_steps">Preparation Steps</TabsTrigger>
                <TabsTrigger value="settings">Settings</TabsTrigger>
            </TabsList>
            <TabsContent value="candidates">
                <div className="grid md:grid-cols-3 gap-6 mt-4">
                    <div className="md:col-span-1 space-y-4">
                        {isLoading ? <p>Loading candidates...</p> :
                        signUps.map(signUp => (
                            <Card key={signUp.id} onClick={() => handleSelectSignUp(signUp)} className="cursor-pointer hover:bg-slate-50">
                                <CardHeader>
                                    <CardTitle>{signUp.candidate_name}</CardTitle>
                                    <CardDescription>Status: <span className="capitalize font-medium">{signUp.status}</span></CardDescription>
                                </CardHeader>
                            </Card>
                        ))}
                    </div>
                    <div className="md:col-span-2">
                        {selectedSignUp ? (
                        <BaptismCandidateDetails 
                            signUp={selectedSignUp} 
                            onClose={handleCloseDetails} 
                            onUpdate={loadData} 
                        />
                        ) : (
                            <div className="flex items-center justify-center h-full bg-slate-50 rounded-lg">
                                <p className="text-muted-foreground">Select a candidate to view details</p>
                            </div>
                        )}
                    </div>
                </div>
            </TabsContent>
            <TabsContent value="prep_steps">
                 <div className="text-right mb-4">
                    <Button onClick={() => { setEditingPrepStep(null); setShowPrepStepForm(true); }}>
                        <Plus className="w-4 h-4 mr-2" />
                        Add Prep Step
                    </Button>
                </div>
                <div className="space-y-4">
                    {prepSteps.map(step => (
                        <Card key={step.id}>
                            <CardHeader>
                                <div className="flex justify-between items-center">
                                    <CardTitle>{step.order}. {step.name}</CardTitle>
                                    <div>
                                        <Button variant="ghost" size="sm" onClick={() => { setEditingPrepStep(step); setShowPrepStepForm(true); }}>Edit</Button>
                                        <Button variant="ghost" size="sm" className="text-red-500" onClick={() => handleDeletePrepStep(step.id)}>Delete</Button>
                                    </div>
                                </div>
                                <CardDescription>{step.description}</CardDescription>
                            </CardHeader>
                        </Card>
                    ))}
                </div>
            </TabsContent>
            <TabsContent value="settings">
                {client && <BaptismConfig client={client} onSave={handleSaveConfig} />}
            </TabsContent>
        </Tabs>
      
      {showSignUpForm && <BaptismSignUpForm onClose={() => setShowSignUpForm(false)} onSave={handleSaveSignUp} />}
      {showPrepStepForm && <BaptismPrepStepForm onClose={() => setShowPrepStepForm(false)} onSave={handleSavePrepStep} step={editingPrepStep} />}

    </div>
  );
}