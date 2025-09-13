import React, { useState, useEffect } from 'react';
import { Client, User, BibleReadingPlan, BibleReadingEnrollment } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Plus, Loader2 } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import BiblePlanForm from '../components/bible/BiblePlanForm';
import ReadingPlanCard from '../components/bible/ReadingPlanCard';
import EnrollmentStats from '../components/bible/EnrollmentStats';
import Leaderboard from '../components/bible/Leaderboard';

export default function BibleReadingTrackerPage() {
  const [client, setClient] = useState(null);
  const [plans, setPlans] = useState([]);
  const [enrollments, setEnrollments] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showForm, setShowForm] = useState(false); 
  const [editingPlan, setEditingPlan] = useState(null); 
  const [selectedPlan, setSelectedPlan] = useState(null);

  useEffect(() => {
    loadInitialData();
  }, []);

  const loadEnrollmentsForPlan = async (planId) => {
    try {
      const enrollmentData = await BibleReadingEnrollment.filter({ plan_id: planId });
      setEnrollments(enrollmentData);
    } catch (error) {
      console.error("Failed to load enrollments for plan", error);
      setEnrollments([]); // Clear enrollments on error
    }
  };

  const loadInitialData = async () => {
    setIsLoading(true);
    try {
      const currentUser = await User.me();
      if (currentUser?.client_id) {
        const [clientData, plansData] = await Promise.all([
          Client.get(currentUser.client_id),
          BibleReadingPlan.list('-created_date'),
        ]);
        setClient(clientData);
        setPlans(plansData);

        // If there are plans, select the first one by default and load its enrollments
        if (plansData.length > 0 && !selectedPlan) { // Only select first if nothing is already selected
          setSelectedPlan(plansData[0]);
          await loadEnrollmentsForPlan(plansData[0].id);
        } else if (selectedPlan) {
            // If a plan was already selected (e.g., after an edit/delete), re-load its enrollments
            const reselectedPlan = plansData.find(p => p.id === selectedPlan.id);
            if (reselectedPlan) {
                setSelectedPlan(reselectedPlan); // Update with fresh data
                await loadEnrollmentsForPlan(reselectedPlan.id);
            } else if (plansData.length > 0) { // If the selected plan was deleted, select the first available
                setSelectedPlan(plansData[0]);
                await loadEnrollmentsForPlan(plansData[0].id);
            } else { // No plans left
                setSelectedPlan(null);
                setEnrollments([]);
            }
        } else { // No plans at all
            setSelectedPlan(null);
            setEnrollments([]);
        }
      }
    } catch (error) {
      console.error('Failed to load initial data:', error);
    }
    setIsLoading(false);
  };

  const handleSelectPlan = async (plan) => {
    setSelectedPlan(plan);
    await loadEnrollmentsForPlan(plan.id);
  };

  const handleFormSave = async (formData) => {
    let savedPlan = null;
    if (editingPlan) {
      savedPlan = await BibleReadingPlan.update(editingPlan.id, formData);
    } else {
      savedPlan = await BibleReadingPlan.create(formData);
    }
    setShowForm(false);
    setEditingPlan(null); // Clear the editing plan state

    // After saving, reload plans and select the newly saved/created one
    await loadInitialData();
    if (savedPlan) {
        setSelectedPlan(savedPlan);
        await loadEnrollmentsForPlan(savedPlan.id);
    }
  };

  const handleEdit = (plan) => {
    setEditingPlan(plan); // Set the plan to be edited
    setShowForm(true); // Open the form
  };

  const handleDelete = async (planId) => {
    if (window.confirm('Are you sure you want to delete this plan? This will not delete enrollment data.')) {
      try {
        await BibleReadingPlan.delete(planId);
        // If the deleted plan was the currently selected one, clear selection
        if (selectedPlan?.id === planId) {
            setSelectedPlan(null);
            setEnrollments([]);
        }
        await loadInitialData(); // Reload all plans and reset selection if needed
      } catch (error) {
        console.error("Failed to delete plan:", error);
      }
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Bible Reading Plans</h1>
          <p className="text-muted-foreground mt-1">Create, manage, and track community reading plans.</p>
        </div>
        <Button onClick={() => { setEditingPlan(null); setShowForm(true); }} className="gap-2">
          <Plus className="w-4 h-4 mr-2" /> New Plan
        </Button>
      </div>

      {isLoading ? (
        <div className="text-center py-12"><Loader2 className="w-8 h-8 animate-spin mx-auto text-primary" /></div>
      ) : plans.length === 0 ? (
        <div className="text-center py-12 border rounded-lg bg-card text-card-foreground shadow-sm">
          <h3 className="text-lg font-medium">No Reading Plans Yet</h3>
          <p className="text-muted-foreground mt-2">Create your first Bible reading plan to engage your community.</p>
          <Button className="mt-4" onClick={() => setShowForm(true)}>Create Plan</Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-1 space-y-4">
            {plans.map(plan => (
              <ReadingPlanCard
                key={plan.id}
                plan={plan}
                onEdit={handleEdit}
                onDelete={handleDelete}
                onSelect={handleSelectPlan}
                isSelected={selectedPlan?.id === plan.id}
              />
            ))}
          </div>
          <div className="md:col-span-2">
            {selectedPlan ? (
              <Tabs defaultValue="stats" className="w-full">
                <TabsList className="mb-4">
                  <TabsTrigger value="stats">Stats</TabsTrigger>
                  <TabsTrigger value="leaderboard">Leaderboard</TabsTrigger>
                </TabsList>
                <TabsContent value="stats">
                  <Card>
                    <CardHeader>
                      <CardTitle>Reader Progress</CardTitle>
                      <CardDescription>Overall statistics for the "{selectedPlan.name}" plan.</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <EnrollmentStats enrollments={enrollments} />
                    </CardContent>
                  </Card>
                </TabsContent>
                <TabsContent value="leaderboard">
                  <Card>
                    <CardHeader>
                      <CardTitle>Leaderboard</CardTitle>
                      <CardDescription>See who's leading the way in the "{selectedPlan.name}" plan.</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <Leaderboard enrollments={enrollments} />
                    </CardContent>
                  </Card>
                </TabsContent>
              </Tabs>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-center p-8 border rounded-lg bg-card text-card-foreground shadow-sm">
                <Loader2 className="w-12 h-12 text-muted-foreground/30 mb-4" />
                <h3 className="text-lg font-medium">Select a Plan</h3>
                <p className="text-muted-foreground">Choose a reading plan from the left to view its stats and leaderboard.</p>
              </div>
            )}
          </div>
        </div>
      )}

      <BiblePlanForm
        isOpen={showForm}
        onClose={() => setShowForm(false)}
        plan={editingPlan}
        onSave={handleFormSave}
        client={client}
      />
    </div>
  );
}