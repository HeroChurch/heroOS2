import React, { useState, useEffect, useCallback } from 'react';
import { ServicePlan, Client, User } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Plus, Loader2, Edit, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';
import ServicePlanForm from '../components/service-planning/ServicePlanForm';
import ServiceFlowBuilder from '../components/service-planning/ServiceFlowBuilder';

export default function ServicePlanningPage() {
    const [plans, setPlans] = useState([]);
    const [client, setClient] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [editingPlan, setEditingPlan] = useState(null);
    const [isDetailViewOpen, setIsDetailViewOpen] = useState(false);
    const [viewingPlan, setViewingPlan] = useState(null);

    const loadData = useCallback(async () => {
        setIsLoading(true);
        try {
            const user = await User.me();
            if (user && user.client_id) {
                const [clientData, plansData] = await Promise.all([
                    Client.get(user.client_id),
                    ServicePlan.filter({ client_id: user.client_id }, '-service_date'),
                ]);
                setClient(clientData);
                setPlans(plansData);
            }
        } catch (error) {
            toast.error("Failed to load service plans.");
            console.error(error);
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        loadData();
    }, [loadData]);

    const handleFormSave = async (planData) => {
        try {
            if (editingPlan) {
                await ServicePlan.update(editingPlan.id, planData);
                toast.success("Service plan updated!");
            } else {
                await ServicePlan.create(planData);
                toast.success("Service plan created!");
            }
            setIsFormOpen(false);
            setEditingPlan(null);
            loadData();
        } catch (error) {
            toast.error("Failed to save service plan.");
        }
    };
    
    const handleFlowUpdate = async (planId, flow_elements) => {
        try {
            await ServicePlan.update(planId, { flow_elements });
            toast.success("Service flow updated!");
            loadData(); // To get the latest version
        } catch (error) {
            toast.error("Failed to update service flow.");
        }
    };

    const handleEdit = (plan) => {
        setEditingPlan(plan);
        setIsFormOpen(true);
    };

    const handleViewDetails = (plan) => {
        setViewingPlan(plan);
        setIsDetailViewOpen(true);
    };

    const handleDelete = async (planId) => {
        if (window.confirm("Are you sure you want to delete this service plan?")) {
            try {
                await ServicePlan.delete(planId);
                toast.success("Service plan deleted.");
                loadData();
            } catch (error) {
                toast.error("Failed to delete service plan.");
            }
        }
    };

    if (isLoading) {
        return <div className="flex h-full items-center justify-center"><Loader2 className="h-8 w-8 animate-spin" /></div>;
    }

    return (
        <div className="p-6 space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold">Service Planning</h1>
                    <p className="text-slate-500 mt-1">Organize and schedule your church services.</p>
                </div>
                <Button onClick={() => { setEditingPlan(null); setIsFormOpen(true); }}>
                    <Plus className="w-4 h-4 mr-2" />
                    Create Service Plan
                </Button>
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {plans.map(plan => (
                    <Card key={plan.id}>
                        <CardHeader>
                            <CardTitle>{plan.title}</CardTitle>
                            <CardDescription>
                                {format(new Date(plan.service_date), 'PPPP p')}
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <p className="text-sm text-slate-600 capitalize">{plan.service_type?.replace(/_/g, ' ')}</p>
                            <p className="text-sm text-slate-600">{plan.campus}</p>
                            <p className="text-sm text-slate-500 mt-2 line-clamp-2">{plan.description || 'No theme description.'}</p>
                        </CardContent>
                        <CardContent className="flex justify-end gap-2">
                            <Button variant="outline" size="sm" onClick={() => handleViewDetails(plan)}>View/Edit Flow</Button>
                            <Button variant="ghost" size="sm" onClick={() => handleEdit(plan)}>Edit Details</Button>
                             <Button variant="ghost" size="sm" className="text-red-500" onClick={() => handleDelete(plan.id)}>Delete</Button>
                        </CardContent>
                    </Card>
                ))}
            </div>
            
            {plans.length === 0 && !isLoading && (
                 <div className="text-center py-20 bg-slate-50 rounded-lg">
                    <h2 className="text-xl font-semibold">No Service Plans Yet</h2>
                    <p className="text-slate-500 mt-2">Get started by creating your first service plan.</p>
                     <Button onClick={() => { setEditingPlan(null); setIsFormOpen(true); }} className="mt-4">
                        Create a Plan
                    </Button>
                </div>
            )}

            <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>{editingPlan ? 'Edit Service Plan' : 'Create New Service Plan'}</DialogTitle>
                    </DialogHeader>
                    <ServicePlanForm 
                        client={client}
                        plan={editingPlan}
                        onSave={handleFormSave}
                        onCancel={() => setIsFormOpen(false)}
                    />
                </DialogContent>
            </Dialog>

            <Dialog open={isDetailViewOpen} onOpenChange={setIsDetailViewOpen} >
                <DialogContent className="max-w-4xl max-h-[90vh]">
                     <DialogHeader>
                        <DialogTitle>{viewingPlan?.title}</DialogTitle>
                        <CardDescription>{viewingPlan && format(new Date(viewingPlan.service_date), 'PPPP p')}</CardDescription>
                    </DialogHeader>
                    <div className="overflow-y-auto p-1">
                    {viewingPlan && (
                        <ServiceFlowBuilder 
                            initialElements={viewingPlan.flow_elements || []}
                            onUpdate={(elements) => handleFlowUpdate(viewingPlan.id, elements)}
                        />
                    )}
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    );
}