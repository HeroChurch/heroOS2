import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Member, User } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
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
import { MoreHorizontal, Plus, Loader2, Edit, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';
import MemberForm from '../components/members/MemberForm';

export default function MembersPage() {
    const [allMembers, setAllMembers] = useState([]);
    const [filteredMembers, setFilteredMembers] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [editingMember, setEditingMember] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [client, setClient] = useState(null);

    const loadData = useCallback(async () => {
        setIsLoading(true);
        try {
            const currentUser = await User.me();
            if (currentUser && currentUser.client_id) {
                setClient(currentUser.client_id);
                const membersData = await Member.filter({ client_id: currentUser.client_id });
                setAllMembers(membersData);
                setFilteredMembers(membersData);
            }
        } catch (error) {
            toast.error("Failed to load members data.");
            console.error(error);
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        loadData();
    }, [loadData]);

    useEffect(() => {
        const results = allMembers.filter(member =>
            (member.full_name?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
            (member.email?.toLowerCase() || '').includes(searchTerm.toLowerCase())
        );
        setFilteredMembers(results);
    }, [searchTerm, allMembers]);

    const handleFormSave = async (memberData) => {
        try {
            if (editingMember) {
                await Member.update(editingMember.id, memberData);
                toast.success("Member updated successfully.");
            } else {
                await Member.create({ ...memberData, client_id: client });
                toast.success("Member added successfully!");
            }
            setIsFormOpen(false);
            setEditingMember(null);
            loadData();
        } catch (error) {
            toast.error("Failed to save member.");
            console.error(error);
        }
    };
    
    const handleEdit = (member) => {
        setEditingMember(member);
        setIsFormOpen(true);
    };

    const handleDelete = async (memberId) => {
        if (window.confirm("Are you sure you want to remove this member? This action cannot be undone.")) {
            try {
                await Member.delete(memberId);
                toast.success("Member removed successfully.");
                loadData();
            } catch (error) {
                toast.error("Failed to remove member.");
                console.error(error);
            }
        }
    };
    
    const openFormForNew = () => {
        setEditingMember(null);
        setIsFormOpen(true);
    };
    
    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        try {
            // Add time to treat date as local, preventing timezone shifts
            return format(new Date(`${dateString}T00:00:00`), 'PPP');
        } catch {
            return 'Invalid Date';
        }
    };

    return (
        <div className="p-6 max-w-7xl mx-auto space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold">Members Database</h1>
                    <p className="text-slate-500 mt-1">Manage your church's member records.</p>
                </div>
                <Button onClick={openFormForNew}>
                    <Plus className="w-4 h-4 mr-2" />
                    Add Member
                </Button>
            </div>
            
            <div className="flex items-center">
                 <Input
                    placeholder="Search by name or email..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="max-w-sm"
                />
            </div>

            <div className="border rounded-lg">
                 {isLoading ? (
                    <div className="flex justify-center items-center h-64">
                        <Loader2 className="w-8 h-8 animate-spin" />
                    </div>
                ) : (
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Name</TableHead>
                            <TableHead>Contact</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Join Date</TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {filteredMembers.length > 0 ? (
                            filteredMembers.map(member => (
                                <TableRow key={member.id}>
                                    <TableCell className="font-medium">{member.full_name}</TableCell>
                                    <TableCell>
                                        <div>{member.email}</div>
                                        <div className="text-xs text-slate-500">{member.phone}</div>
                                    </TableCell>
                                    <TableCell>
                                        <span className={`px-2 py-1 text-xs rounded-full ${
                                            member.status === 'active' ? 'bg-green-100 text-green-800' : 
                                            member.status === 'inactive' ? 'bg-red-100 text-red-800' : 
                                            'bg-yellow-100 text-yellow-800'
                                        }`}>{member.status}</span>
                                    </TableCell>
                                    <TableCell>{formatDate(member.join_date)}</TableCell>
                                    <TableCell className="text-right">
                                        <DropdownMenu>
                                            <DropdownMenuTrigger asChild>
                                                <Button variant="ghost" className="h-8 w-8 p-0">
                                                    <span className="sr-only">Open menu</span>
                                                    <MoreHorizontal className="h-4 w-4" />
                                                </Button>
                                            </DropdownMenuTrigger>
                                            <DropdownMenuContent align="end">
                                                <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                                <DropdownMenuItem onClick={() => handleEdit(member)}>
                                                    <Edit className="w-4 h-4 mr-2" /> Edit
                                                </DropdownMenuItem>
                                                <DropdownMenuSeparator />
                                                <DropdownMenuItem className="text-red-600" onClick={() => handleDelete(member.id)}>
                                                    <Trash2 className="w-4 h-4 mr-2" /> Delete
                                                </DropdownMenuItem>
                                            </DropdownMenuContent>
                                        </DropdownMenu>
                                    </TableCell>
                                </TableRow>
                            ))
                        ) : (
                            <TableRow>
                                <TableCell colSpan="5" className="h-24 text-center">
                                    No members found.
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
                )}
            </div>
            
            {isFormOpen && (
                <MemberForm 
                    isOpen={isFormOpen}
                    onOpenChange={setIsFormOpen}
                    onSave={handleFormSave}
                    member={editingMember}
                />
            )}
        </div>
    );
}