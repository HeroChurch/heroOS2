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

export default function TeamManagement() {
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
            // Use demo data without authentication requirements
            const demoClient = {
                id: 'demo-client',
                name: 'Demo Church Community',
                church_name: 'Demo Church Community'
            };
            setClient(demoClient);

            // Set demo roles
            const demoRoles = [
                { id: 'role1', name: 'Worship Leader', category: 'worship', description: 'Leads worship services' },
                { id: 'role2', name: 'Children\'s Ministry', category: 'children', description: 'Manages children programs' },
                { id: 'role3', name: 'Audio/Visual Tech', category: 'tech', description: 'Manages sound and video equipment' },
                { id: 'role4', name: 'Greeter', category: 'hospitality', description: 'Welcomes visitors and members' }
            ];
            setRoles(demoRoles);

            // Set demo members
            const demoMembers = [
                { id: 'member1', name: 'John Smith', email: 'john@church.com', role: 'Worship Leader', department: 'Music Ministry' },
                { id: 'member2', name: 'Sarah Johnson', email: 'sarah@church.com', role: 'Children\'s Ministry', department: 'Children\'s Ministry' },
                { id: 'member3', name: 'Mike Wilson', email: 'mike@church.com', role: 'Audio/Visual Tech', department: 'Technical Team' }
            ];
            setMembers(demoMembers);

        } catch (error) {
            console.error("Error loading team management data:", error);
            // Set empty data on error
            setMembers([]);
            setRoles([]);
            setClient(null);
        }
        setIsLoading(false);
    };

    const handleSaveMember = async (memberData) => {
        try {
            // Demo implementation without API calls
            if (editingMember) {
                const updatedMembers = members.map(m => 
                    m.id === editingMember.id ? { ...m, ...memberData } : m
                );
                setMembers(updatedMembers);
                toast.success("Team member updated successfully.");
            } else {
                const newMember = { 
                    ...memberData, 
                    id: `member_${Date.now()}`,
                    client_id: client.id 
                };
                setMembers([...members, newMember]);
                toast.success("Team member added successfully.");
            }
            setIsMemberFormOpen(false);
            setEditingMember(null);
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
                // Demo implementation without API calls
                const updatedMembers = members.filter(m => m.id !== memberId);
                setMembers(updatedMembers);
                toast.success("Team member deleted.");
            } catch (error) {
                toast.error("Failed to delete team member.");
            }
        }
    };

    const handleSaveRoles = async (updatedRoles) => {
       try {
            // Demo implementation without API calls
            setRoles(updatedRoles);
            toast.success("Roles updated successfully.");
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