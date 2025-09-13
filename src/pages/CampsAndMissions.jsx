
import React, { useState, useEffect } from 'react';
import { Camp, Client, User } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Plus, Loader2 } from 'lucide-react';
import { format } from 'date-fns';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import CampForm from '../components/camps/CampForm';
import { toast } from 'sonner';

export default function CampsAndMissionsPage() {
  const [camps, setCamps] = useState([]);
  const [client, setClient] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingCamp, setEditingCamp] = useState(null);

  useEffect(() => {
    loadCamps();
  }, []);

  const loadCamps = async () => {
    setIsLoading(true);
    try {
      const currentUser = await User.me();
      if (currentUser?.client_id) {
        const [campData, clientData] = await Promise.all([
          Camp.list('-start_date'),
          Client.get(currentUser.client_id),
        ]);
        setCamps(campData);
        setClient(clientData);
      }
    } catch (error) {
      console.error("Failed to load data:", error);
      toast.error("Failed to load camps. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleFormSubmit = async (campData) => {
    try {
      if (editingCamp) {
        await Camp.update(editingCamp.id, campData);
        toast.success("Camp updated successfully!");
      } else {
        await Camp.create({ ...campData, client_id: client.id });
        toast.success("Camp created successfully!");
      }
      setIsFormOpen(false);
      setEditingCamp(null);
      loadCamps();
    } catch (error) {
      console.error("Failed to save camp:", error);
      toast.error("Failed to save camp. Please try again.");
    }
  };

  const handleEdit = (camp) => {
    setEditingCamp(camp);
    setIsFormOpen(true);
  };

  const handleDelete = async (campId) => {
    if (window.confirm('Are you sure you want to delete this event? This action cannot be undone.')) {
      try {
        await Camp.delete(campId);
        toast.success("Camp deleted successfully!");
        loadCamps();
      } catch (error) {
        console.error('Failed to delete camp:', error);
        toast.error('There was an error deleting the event. Please try again.');
      }
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Camps & Mission Trips</h1>
          <p className="text-slate-500">Manage your camps, mission trips, and retreats.</p>
        </div>
        <Button onClick={() => { setEditingCamp(null); setIsFormOpen(true); }} className="gap-2">
          <Plus className="w-4 h-4" />
          Create Camp/Mission
        </Button>
      </div>

      {isLoading ? (
        <div className="flex justify-center items-center h-48">
          <Loader2 className="h-8 w-8 animate-spin text-blue-500 mr-2" />
          <p className="text-lg text-slate-700">Loading camps and missions...</p>
        </div>
      ) : camps.length === 0 ? (
        <div className="text-center py-12 border-dashed border-2 rounded-lg">
          <h3 className="text-xl font-semibold text-slate-700">No Camps or Missions Found</h3>
          <p className="text-slate-500 mt-2 mb-4">Get started by creating your first event.</p>
          <Button onClick={() => { setEditingCamp(null); setIsFormOpen(true); }}>
            <Plus className="w-4 h-4 mr-2" /> Create Camp/Mission
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {camps.map(camp => (
            <Card key={camp.id} className="flex flex-col">
              {camp.image_url && <img src={camp.image_url} alt={camp.name} className="w-full h-40 object-cover rounded-t-lg" />}
              <CardHeader>
                <CardTitle>{camp.name}</CardTitle>
                <CardDescription className="capitalize">{camp.type.replace(/_/g, ' ')}</CardDescription>
              </CardHeader>
              <CardContent className="flex-grow">
                <p className="text-sm text-slate-600">{new Date(camp.start_date).toLocaleDateString()} - {new Date(camp.end_date).toLocaleDateString()}</p>
                <p className="text-sm text-slate-500">{camp.location}</p>
              </CardContent>
              <CardFooter className="flex justify-between">
                <Button variant="outline" onClick={() => handleEdit(camp)}>Edit</Button>
                <Button variant="destructive" onClick={() => handleDelete(camp.id)}>Delete</Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle>{editingCamp ? 'Edit Camp/Mission' : 'Create New Camp/Mission'}</DialogTitle>
          </DialogHeader>
          <div className="max-h-[80vh] overflow-y-auto p-1">
            <CampForm
              camp={editingCamp}
              onSubmit={handleFormSubmit}
              onCancel={() => setIsFormOpen(false)}
            />
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
