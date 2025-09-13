import React, { useState, useEffect, useCallback } from 'react';
import { NextStepsPathway, NextStepsEnrollment, User } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';
import { Plus, Loader2 } from 'lucide-react';
import PathwayCard from '../components/nextsteps/PathwayCard';
import NextStepsPathwayForm from '../components/nextsteps/NextStepsPathwayForm';
import EnrollmentStats from '../components/nextsteps/EnrollmentStats';
import ProgressTracker from '../components/nextsteps/ProgressTracker';

export default function NextStepsTrackerPage() {
    const [pathways, setPathways] = useState([]);
    const [enrollments, setEnrollments] = useState([]);
    const [client, setClient] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [selectedPathway, setSelectedPathway] = useState(null);

    const loadData = useCallback(async () => {
        setIsLoading(true);
        try {
            const user = await User.me();
            if (user.client_id) {
                setClient({ id: user.client_id });
                const [pathwayData, enrollmentData] = await Promise.all([
                    NextStepsPathway.list(),
                    NextStepsEnrollment.list('-enrollment_date')
                ]);
                setPathways(pathwayData);
                setEnrollments(enrollmentData);
            }
        } catch (error) {
            toast.error("Failed to load Next Steps data.");
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        loadData();
    }, [loadData]);

    const handleEdit = (pathway) => {
        setSelectedPathway(pathway);
        setIsFormOpen(true);
    };

    const handleAddNew = () => {
        setSelectedPathway(null);
        setIsFormOpen(true);
    };

    const handleDelete = async (pathwayId) => {
        if (window.confirm("Are you sure you want to delete this pathway? This will not remove existing enrollments but will prevent new ones.")) {
            try {
                await NextStepsPathway.delete(pathwayId);
                toast.success("Pathway deleted.");
                loadData();
            } catch (error) {
                toast.error("Failed to delete pathway.");
            }
        }
    };
    
    const handleFormSave = () => {
        setIsFormOpen(false);
        loadData();
    };

    if (isLoading) {
        return <div className="flex h-full items-center justify-center"><Loader2 className="h-8 w-8 animate-spin" /></div>;
    }

    return (
        <div className="p-6 max-w-7xl mx-auto space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900">Next Steps Tracker</h1>
                    <p className="text-slate-600 mt-1">Guide people on their spiritual journey with custom pathways.</p>
                </div>
            </div>

            <Tabs defaultValue="enrollments">
                <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="enrollments">Enrollments</TabsTrigger>
                    <TabsTrigger value="pathways">Manage Pathways</TabsTrigger>
                </TabsList>
                <TabsContent value="enrollments" className="mt-4">
                    <EnrollmentStats enrollments={enrollments} pathways={pathways} />
                    <ProgressTracker enrollments={enrollments} pathways={pathways} />
                </TabsContent>
                <TabsContent value="pathways" className="mt-4">
                    <Card>
                        <CardHeader className="flex flex-row justify-between items-center">
                           <div>
                             <CardTitle>Your Pathways</CardTitle>
                             <CardDescription>Create and manage the templates for your discipleship journeys.</CardDescription>
                           </div>
                           <Button onClick={handleAddNew}><Plus className="w-4 h-4 mr-2"/> Create Pathway</Button>
                        </CardHeader>
                        <CardContent>
                             {pathways.length > 0 ? (
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                    {pathways.map(p => (
                                        <PathwayCard key={p.id} pathway={p} onEdit={() => handleEdit(p)} onDelete={() => handleDelete(p.id)} />
                                    ))}
                                </div>
                            ) : (
                                <p className="text-center text-slate-500 py-8">No pathways created yet. Click "Create Pathway" to start.</p>
                            )}
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>
            
            {isFormOpen && (
                <NextStepsPathwayForm 
                    isOpen={isFormOpen} 
                    onClose={() => setIsFormOpen(false)} 
                    pathway={selectedPathway} 
                    clientId={client.id}
                    onSave={handleFormSave}
                />
            )}
        </div>
    );
}