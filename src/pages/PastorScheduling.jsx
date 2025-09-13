
import React, { useState, useEffect, useCallback } from 'react';
import { User, Client, Pastor, Meeting } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Plus,
  MoreHorizontal
} from 'lucide-react';

import PastorForm from '../components/scheduling/PastorForm';
import AvailabilityManager from '../components/scheduling/AvailabilityManager';

import { ScrollArea } from "@/components/ui/scroll-area";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

// Placeholder component for ManualMeetingForm to ensure compilation
const ManualMeetingForm = ({ pastor }) => {
  if (!pastor) return null;
  return (
    <Card>
      <CardHeader>
        <CardTitle>Manual Meeting Scheduling for {pastor.name}</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-muted-foreground">This is a placeholder for manually adding meetings for {pastor.name}.</p>
      </CardContent>
    </Card>
  );
};


export default function PastorSchedulingPage() {
  const [pastors, setPastors] = useState([]);
  const [meetings, setMeetings] = useState([]); // Kept for potential future use or system consistency
  const [client, setClient] = useState(null); // Kept for potential future use or system consistency
  const [isLoading, setIsLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false); // Renamed from isPastorFormOpen
  const [selectedPastor, setSelectedPastor] = useState(null); // Pastor selected in the list view
  const [editingPastor, setEditingPastor] = useState(null); // Pastor being edited in the form

  const loadData = useCallback(async () => {
    setIsLoading(true);
    try {
      const currentUser = await User.me();
      if (!currentUser.client_id) {
        setIsLoading(false);
        return;
      }

      const [pastorData, meetingData, clientData] = await Promise.all([
        Pastor.list('name'),
        Meeting.list('-meeting_date'),
        Client.get(currentUser.client_id)
      ]);

      setPastors(pastorData);
      setMeetings(meetingData);
      setClient(clientData);

      // After data load, ensure selectedPastor is still valid or update it
      if (selectedPastor && pastorData.length > 0) {
        const currentSelectedId = selectedPastor.id;
        const updatedSelectedPastor = pastorData.find(p => p.id === currentSelectedId);
        if (updatedSelectedPastor) {
          setSelectedPastor(updatedSelectedPastor);
        } else {
          // If the previously selected pastor was deleted, clear selection
          setSelectedPastor(null);
        }
      } else if (pastorData.length === 0) {
        // If there are no pastors, ensure nothing is selected
        setSelectedPastor(null);
      }

    } catch (error) {
      console.error('Failed to load scheduling data:', error);
    }
    setIsLoading(false);
  }, [selectedPastor]); // Re-run if selectedPastor changes, to update its details from a fresh fetch. This might be better as a `useEffect` watching `pastors` and `selectedPastor`

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Function to handle saving/updating pastor from the form
  const handleFormSubmit = async (pastorData) => {
      try {
          if (pastorData.id) {
              await Pastor.update(pastorData.id, pastorData);
          } else {
              await Pastor.create(pastorData);
          }
          setIsFormOpen(false);
          loadData(); // Reload all data after save
      } catch (error) {
          console.error('Failed to save pastor:', error);
      }
  };

  // Function to open the pastor edit form
  const handleEditPastor = (pastor) => {
    setEditingPastor(pastor);
    setIsFormOpen(true);
  };

  // Function to delete a pastor
  const handleDeletePastor = async (pastorId) => {
      if (window.confirm("Are you sure you want to delete this leader? This action cannot be undone.")) {
          try {
              await Pastor.delete(pastorId);
              loadData(); // Reload data after deletion
              if (selectedPastor && selectedPastor.id === pastorId) {
                  setSelectedPastor(null); // Deselect if the deleted pastor was selected
              }
          } catch (error) {
              console.error('Failed to delete pastor:', error);
          }
      }
  };

  // Placeholder function for AvailabilityManager's onAvailabilityChange prop
  const handleAvailabilityChange = useCallback((pastorId, newAvailability) => {
    console.log(`Availability for pastor ${pastorId} changed:`, newAvailability);
    setSelectedPastor(prev => {
        if (prev && prev.id === pastorId) {
            return { ...prev, availability: newAvailability };
        }
        return prev;
    });
  }, []);

  if (isLoading) {
    return (
      <div className="p-6 max-w-7xl mx-auto space-y-6 flex justify-center items-center h-screen">
        <p className="text-xl text-muted-foreground">Loading scheduling data...</p>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Leadership Scheduling</h1>
          <p className="text-muted-foreground mt-1">
            Manage pastor profiles, availability, and view scheduled meetings.
          </p>
        </div>
        <Button onClick={() => { setEditingPastor(null); setIsFormOpen(true); }} className="gap-2">
            <Plus className="w-4 h-4" /> Add Leader
        </Button>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Left Column: Leadership Team Card */}
        <Card className="lg:col-span-1">
            <CardHeader>
                <CardTitle>Leadership Team</CardTitle>
            </CardHeader>
            <CardContent>
                <ScrollArea className="h-96 pr-4">
                    <ul className="space-y-2">
                        {pastors.length === 0 ? (
                            <li className="text-muted-foreground text-center py-4">No leaders found.</li>
                        ) : (
                            pastors.map(pastor => (
                                <li
                                    key={pastor.id}
                                    className={`p-3 rounded-lg cursor-pointer flex items-center justify-between ${selectedPastor?.id === pastor.id ? 'bg-accent text-accent-foreground' : 'hover:bg-muted'}`}
                                    onClick={() => setSelectedPastor(pastor)}
                                >
                                    <div className="flex-grow">
                                        <p className="font-semibold">{pastor.name}</p>
                                        <p className="text-sm text-muted-foreground">{pastor.position}</p>
                                    </div>
                                    <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                            <Button variant="ghost" size="icon" className="h-6 w-6">
                                                <MoreHorizontal className="h-4 w-4" />
                                            </Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent align="end">
                                            <DropdownMenuItem onClick={(e) => { e.stopPropagation(); handleEditPastor(pastor); }}>Edit</DropdownMenuItem>
                                            <DropdownMenuItem onClick={(e) => { e.stopPropagation(); handleDeletePastor(pastor.id); }} className="text-destructive">Delete</DropdownMenuItem>
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                </li>
                            ))
                        )}
                    </ul>
                </ScrollArea>
            </CardContent>
        </Card>

        {/* Right Column: Dynamic Content based on selectedPastor */}
        <div className="lg:col-span-2 space-y-6">
            {selectedPastor ? (
                <>
                   <AvailabilityManager pastor={selectedPastor} onAvailabilityChange={handleAvailabilityChange} />
                   <ManualMeetingForm pastor={selectedPastor} />
                </>
            ) : (
                <Card className="flex items-center justify-center h-96">
                    <p className="text-muted-foreground">Select a leader to view their availability and manage meetings.</p>
                </Card>
            )}
        </div>
      </div>

      {/* Pastor Form Dialog */}
      <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingPastor ? 'Edit Leader Profile' : 'Add New Leader'}</DialogTitle>
          </DialogHeader>
          <PastorForm
            pastor={editingPastor}
            onSubmit={handleFormSubmit}
            onCancel={() => setIsFormOpen(false)}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}
