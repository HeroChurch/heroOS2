import React, { useState, useEffect } from 'react';
import { ServiceTeamMember, ServiceTeamRole, Client } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { Plus, UserPlus, Users, Settings } from 'lucide-react';
import TeamMemberList from '../components/teams/TeamMemberList';
import TeamMemberForm from '../components/teams/TeamMemberForm';
import RoleManager from '../components/teams/RoleManager';
import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { toast } from 'sonner';
import { User } from '@/api/entities';

export default function TeamManagementPage() {
    const [members, setMembers] = useState([]);
    const [roles, setRoles] = useState([]);
    const [client, setClient] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isMemberFormOpen, setIsMemberFormOpen] = useState(false);
    const [isRoleManagerOpen, setIsRoleManagerOpen] = useState(false);
    const [editingMember, setEditingMember] = useState(null);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        setIsLoading(true);
        try {
            const user = await User.me();
            if (user && user.client_id) {
                 const [memberData, roleData, clientData] = await Promise.all([
                    ServiceTeamMember.filter({ client_id: user.client_id }),
                    ServiceTeamRole.filter({ client_id: user.client_id }),
                    Client.get(user.client_id)
                ]);
                setMembers(memberData);
                setRoles(roleData);
                setClient(clientData);
            }
        } catch (error) {
            toast.error("Failed to load team data.");
            console.error("Error loading team management data:", error);
        }
        setIsLoading(false);
    };

    const handleSaveMember = async (memberData) => {
        try {
            if (editingMember) {
                await ServiceTeamMember.update(editingMember.id, memberData);
                toast.success("Team member updated successfully.");
            } else {
                await ServiceTeamMember.create({ ...memberData, client_id: client.id });
                toast.success("Team member added successfully.");
            }
            setIsMemberFormOpen(false);
            setEditingMember(null);
            loadData();
        } catch (error) {
            toast.error("Failed to save team member.");
            console.error("Error saving team member:", error);
        }
    };

    const handleEditMember = (member) => {
        setEditingMember(member);
        setIsMemberFormOpen(true);
    };

    const handleDeleteMember = async (memberId) => {
        if (window.confirm("Are you sure you want to delete this team member?")) {
            try {
                await ServiceTeamMember.delete(memberId);
                toast.success("Team member deleted.");
                loadData();
            } catch (error) {
                toast.error("Failed to delete team member.");
            }
        }
    };

    const handleSaveRoles = async (updatedRoles) => {
       try {
            // This is a simplified approach. A real app might need to handle create, update, delete individually.
            // For now, we assume we can overwrite. This might need a backend function for robust handling.
            for (const role of updatedRoles) {
                if(role.id) {
                    await ServiceTeamRole.update(role.id, role);
                } else {
                    await ServiceTeamRole.create({...role, client_id: client.id});
                }
            }
            // Let's also handle deletions
            const updatedRoleIds = updatedRoles.map(r => r.id).filter(Boolean);
            const originalRoles = await ServiceTeamRole.filter({ client_id: client.id });
            for (const originalRole of originalRoles) {
                if (!updatedRoleIds.includes(originalRole.id)) {
                    await ServiceTeamRole.delete(originalRole.id);
                }
            }
            toast.success("Roles updated successfully.");
            loadData();
            setIsRoleManagerOpen(false);
       } catch (error) {
           toast.error("Failed to update roles.");
           console.error("Error updating roles:", error);
       }
    };

    return (
        <div className="p-6 max-w-7xl mx-auto space-y-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900">Team Management</h1>
                    <p className="text-slate-600 mt-1">
                        Organize your staff and volunteer teams for services and ministries.
                    </p>
                </div>
                <div className="flex gap-3 flex-wrap">
                    <Dialog open={isRoleManagerOpen} onOpenChange={setIsRoleManagerOpen}>
                        <DialogTrigger asChild>
                            <Button variant="outline" className="gap-2">
                                <Settings className="w-4 h-4" />
                                Manage Roles
                            </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-2xl">
                            <DialogHeader>
                                <DialogTitle>Manage Team Roles</DialogTitle>
                                <DialogDescription>
                                    Create, edit, and categorize the roles your teams fill.
                                </DialogDescription>
                            </DialogHeader>
                            <RoleManager 
                                initialRoles={roles}
                                onSave={handleSaveRoles}
                            />
                        </DialogContent>
                    </Dialog>
                    <Dialog open={isMemberFormOpen} onOpenChange={(isOpen) => {
                        setIsMemberFormOpen(isOpen);
                        if (!isOpen) setEditingMember(null);
                    }}>
                        <DialogTrigger asChild>
                            <Button className="gap-2 bg-gradient-to-r from-blue-600 to-teal-600">
                                <UserPlus className="w-4 h-4" />
                                Add Team Member
                            </Button>
                        </DialogTrigger>
                        <DialogContent>
                            <DialogHeader>
                                <DialogTitle>{editingMember ? 'Edit Team Member' : 'Add New Team Member'}</DialogTitle>
                            </DialogHeader>
                            <TeamMemberForm 
                                member={editingMember} 
                                roles={roles}
                                onSave={handleSaveMember} 
                                onCancel={() => setIsMemberFormOpen(false)}
                                client={client}
                            />
                        </DialogContent>
                    </Dialog>
                </div>
            </div>

            <TeamMemberList 
                members={members} 
                roles={roles}
                onEdit={handleEditMember}
                onDelete={handleDeleteMember}
                isLoading={isLoading}
            />
        </div>
    );
}