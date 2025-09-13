
import React, { useState, useEffect, useCallback } from 'react';
import { Ministry } from '@/api/entities';
import { User } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { toast } from 'sonner';
import { Plus, Edit, Trash2, MoreVertical, Loader2, Building2, Users } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import MinistryForm from '../components/ministries/MinistryForm';

export default function MinistriesPage() {
    const [ministries, setMinistries] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [selectedMinistry, setSelectedMinistry] = useState(null);
    const [client, setClient] = useState(null); // State to hold client information

    const loadData = useCallback(async () => {
        setIsLoading(true);
        try {
            const user = await User.me();
            if (user.client_id) {
                // Correctly load ministries by passing client_id as a filter to the list method
                const ministryData = await Ministry.list({ client_id: user.client_id });
                setMinistries(ministryData);
                setClient({ id: user.client_id }); // Store the client_id for later use (e.g., creating new ministries)
            } else {
                // Handle case where user does not have a client_id (e.g., admin user without a specific client context)
                // For now, we'll just set an empty array and clear client.
                setMinistries([]);
                setClient(null);
                toast.info("No client associated with the current user. Ministries might not be displayed.");
            }
        } catch (error) {
            console.error("Failed to load ministries:", error);
            toast.error("Failed to load ministries.");
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        loadData();
    }, [loadData]);

    const handleEdit = (ministry) => {
        setSelectedMinistry(ministry);
        setIsFormOpen(true);
    };
    
    const handleAddNew = () => {
        setSelectedMinistry(null);
        setIsFormOpen(true);
    };

    const handleDelete = async (ministryId) => {
        if (window.confirm("Are you sure you want to delete this ministry? This action cannot be undone.")) {
            try {
                await Ministry.delete(ministryId);
                toast.success("Ministry deleted successfully.");
                loadData(); // Reload data after successful deletion
            } catch (error) {
                console.error("Failed to delete ministry:", error);
                toast.error("Failed to delete ministry.");
            }
        }
    };
    
    const handleFormSave = async (formData) => {
        try {
            if (selectedMinistry) {
                await Ministry.update(selectedMinistry.id, formData);
                toast.success("Ministry updated successfully.");
            } else {
                // Ensure client_id is available when creating a new ministry
                if (!client || !client.id) {
                    toast.error("Client information is missing. Cannot create ministry.");
                    return;
                }
                await Ministry.create({ ...formData, client_id: client.id });
                toast.success("Ministry created successfully.");
            }
            setIsFormOpen(false);
            loadData(); // Reload data after successful save
        } catch (error) {
            console.error("Failed to save ministry:", error);
            toast.error("Failed to save ministry.");
        }
    };

    return (
        <div className="p-6 max-w-7xl mx-auto space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900">Ministries</h1>
                    <p className="text-slate-600 mt-1">Manage the different departments and teams in your church.</p>
                </div>
                <Button onClick={handleAddNew} className="gap-2">
                    <Plus className="w-4 h-4" /> Add New Ministry
                </Button>
            </div>
            
            {isLoading ? (
                <div className="text-center p-8"><Loader2 className="w-6 h-6 animate-spin mx-auto" /></div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {ministries.length === 0 ? (
                        <p className="col-span-full text-center text-slate-500">No ministries found for this client. Click "Add New Ministry" to get started!</p>
                    ) : (
                        ministries.map(ministry => (
                            <Card key={ministry.id}>
                                <CardHeader className="flex flex-row items-start justify-between">
                                    <div>
                                        <CardTitle className="flex items-center gap-2">
                                            <Users className="w-5 h-5 text-blue-600"/>
                                            {ministry.name}
                                        </CardTitle>
                                        <CardDescription>Led by: {ministry.leader_name || 'N/A'}</CardDescription>
                                    </div>
                                    <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                            <Button variant="ghost" size="icon"><MoreVertical className="w-4 h-4"/></Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent align="end">
                                            <DropdownMenuItem onClick={() => handleEdit(ministry)}><Edit className="w-4 h-4 mr-2"/>Edit</DropdownMenuItem>
                                            <DropdownMenuItem onClick={() => handleDelete(ministry.id)} className="text-destructive"><Trash2 className="w-4 h-4 mr-2"/>Delete</DropdownMenuItem>
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                </CardHeader>
                                <CardContent>
                                    <p className="text-sm text-slate-600 line-clamp-3">{ministry.description}</p>
                                </CardContent>
                            </Card>
                        ))
                    )}
                </div>
            )}
            
            <MinistryForm
                isOpen={isFormOpen}
                onClose={() => setIsFormOpen(false)}
                ministry={selectedMinistry}
                onSave={handleFormSave}
            />
        </div>
    );
}
