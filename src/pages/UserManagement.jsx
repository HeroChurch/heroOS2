
import React, { useState, useEffect } from 'react';
import { User } from '@/api/entities';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { MoreHorizontal, Plus, Loader2, Edit, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import UserForm from '../components/users/UserForm';

const PERMISSION_LABELS = {
    manage_visits: 'Manage Visits',
    manage_checkins: 'Manage Check-ins',
    manage_kids_checkin: 'Manage Kids Check-in',
    manage_followup: 'Manage Follow-up',
    manage_communications: 'Manage Communications',
    manage_branding: 'Manage Branding',
    manage_users: 'Manage Users',
    view_analytics: 'View Analytics',
    manage_templates: 'Manage Templates',
    manage_ministries: 'Manage Ministries'
};

export default function UserManagementPage() {
    const [users, setUsers] = useState([]);
    const [currentClientId, setCurrentClientId] = useState(null); // Store the client_id for operations like creating new users
    const [isLoading, setIsLoading] = useState(true);
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [editingUser, setEditingUser] = useState(null);

    const loadData = async () => {
        setIsLoading(true);
        try {
            const currentUser = await User.me();
            if (currentUser && currentUser.client_id) {
                setCurrentClientId(currentUser.client_id); // Set the client_id obtained from current user
                const usersData = await User.filter({ client_id: currentUser.client_id });
                setUsers(usersData);
            } else {
                setUsers([]); // No client_id means no users to display or current user isn't associated with a client
                setCurrentClientId(null);
                toast.info("No client association found for the current user.");
            }
        } catch (error) {
            toast.error("Failed to load user data.");
            console.error(error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, []); // Empty dependency array as loadData is not memoized with useCallback anymore

    const handleFormSave = async (userData) => {
        try {
            if (editingUser) {
                await User.update(editingUser.id, userData);
                toast.success("User updated successfully.");
            } else {
                if (!currentClientId) {
                    toast.error("Cannot create user: Client ID not available.");
                    return;
                }
                // The backend will handle sending the invitation email
                await User.create({ ...userData, client_id: currentClientId });
                toast.success("Invitation sent successfully!");
            }
            setIsFormOpen(false);
            setEditingUser(null);
            loadData(); // Reload data to reflect changes
        } catch (error) {
            toast.error("Failed to save user.");
            console.error(error);
        }
    };
    
    const handleEdit = (user) => {
        setEditingUser(user);
        setIsFormOpen(true);
    };

    const handleDelete = async (userId) => {
        if (window.confirm("Are you sure you want to remove this user? This action cannot be undone.")) {
            try {
                await User.delete(userId);
                toast.success("User removed successfully.");
                loadData();
            } catch (error) {
                toast.error("Failed to remove user.");
                console.error(error);
            }
        }
    };
    
    const openFormForNew = () => {
        setEditingUser(null);
        setIsFormOpen(true);
    };

    return (
        <div className="p-6 max-w-7xl mx-auto space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold">Team Management</h1>
                    <p className="text-slate-500 mt-1">Invite, edit, and manage user permissions for your team.</p>
                </div>
                <Button onClick={openFormForNew}>
                    <Plus className="w-4 h-4 mr-2"/>
                    Invite User
                </Button>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Users</CardTitle>
                    <CardDescription>A list of all staff and volunteers with access to the platform.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Name</TableHead>
                                <TableHead>Role</TableHead>
                                <TableHead>Permissions</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {isLoading ? (
                                <TableRow><TableCell colSpan="5" className="text-center py-8"><Loader2 className="mx-auto w-8 h-8 animate-spin text-slate-400"/></TableCell></TableRow>
                            ) : users.length === 0 ? (
                                <TableRow><TableCell colSpan="5" className="text-center py-8 text-slate-500">No users found for this client.</TableCell></TableRow>
                            ) : (
                                users.map(user => (
                                    <TableRow key={user.id}>
                                        <TableCell>
                                            <div className="font-medium">{user.full_name || `${user.first_name} ${user.last_name}`}</div>
                                            <div className="text-sm text-slate-500">{user.email}</div>
                                        </TableCell>
                                        <TableCell className="capitalize">{user.church_role?.replace('_', ' ') || 'N/A'}</TableCell>
                                        <TableCell>
                                            <div className="flex flex-wrap gap-1">
                                                {(user.permissions || []).map(p => (
                                                    <span key={p} className="text-xs bg-slate-100 text-slate-700 px-2 py-0.5 rounded-full">{PERMISSION_LABELS[p] || p}</span>
                                                ))}
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${user.is_active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                                                {user.is_active ? 'Active' : 'Inactive'}
                                            </span>
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <DropdownMenu>
                                                <DropdownMenuTrigger asChild>
                                                    <Button variant="ghost" size="icon"><MoreHorizontal className="w-4 h-4"/></Button>
                                                </DropdownMenuTrigger>
                                                <DropdownMenuContent align="end">
                                                    <DropdownMenuItem onClick={() => handleEdit(user)}><Edit className="w-4 h-4 mr-2"/>Edit</DropdownMenuItem>
                                                    <DropdownMenuSeparator/>
                                                    <DropdownMenuItem onClick={() => handleDelete(user.id)} className="text-red-500"><Trash2 className="w-4 h-4 mr-2"/>Remove</DropdownMenuItem>
                                                </DropdownMenuContent>
                                            </DropdownMenu>
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

            <UserForm
                isOpen={isFormOpen}
                onClose={() => setIsFormOpen(false)}
                user={editingUser}
                onSave={handleFormSave}
                permissionLabels={PERMISSION_LABELS}
            />
        </div>
    );
}
