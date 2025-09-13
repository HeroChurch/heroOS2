
import React, { useState, useEffect } from 'react';
import { SmallGroup, SmallGroupSignUp } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { Plus, Users, Share2, Code } from 'lucide-react';
import SmallGroupForm from '../components/smallgroups/SmallGroupForm';
import SmallGroupSignUpsList from '../components/smallgroups/SmallGroupSignUpsList';
import { toast } from 'sonner';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { createPageUrl } from '@/utils';


export default function SmallGroupsPage() {
    const [groups, setGroups] = useState([]);
    const [signups, setSignups] = useState([]);
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [isSignupsOpen, setIsSignupsOpen] = useState(false);
    const [editingGroup, setEditingGroup] = useState(null);
    const [selectedGroup, setSelectedGroup] = useState(null);
    const [isShareOpen, setIsShareOpen] = useState(false);
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        const [groupData, signupData] = await Promise.all([SmallGroup.list(), SmallGroupSignUp.list()]);
        setGroups(groupData);
        setSignups(signupData);
    };

    const handleSave = async (groupData) => {
        setIsSaving(true);
        try {
            if (groupData.id) {
                await SmallGroup.update(groupData.id, groupData);
                toast.success('Group updated successfully!');
            } else {
                await SmallGroup.create(groupData);
                toast.success('Group created successfully!');
            }
            setIsFormOpen(false);
            setEditingGroup(null);
            loadData();
        } catch (error) {
            console.error('Failed to save group:', error);
            toast.error('Failed to save group. Please try again.');
        } finally {
            setIsSaving(false);
        }
    };

    const handleEdit = (group) => {
        setEditingGroup(group);
        setIsFormOpen(true);
    };

    const handleDelete = async (groupId) => {
        if (window.confirm('Are you sure you want to delete this group?')) {
            try {
                await SmallGroup.delete(groupId);
                toast.success('Group deleted successfully!');
                loadData();
            } catch (error) {
                console.error('Failed to delete group:', error);
                toast.error('Failed to delete group. Please try again.');
            }
        }
    };
    
    const handleViewSignups = (group) => {
        setSelectedGroup(group);
        setIsSignupsOpen(true);
    };

    const copyToClipboard = (text) => {
        navigator.clipboard.writeText(text);
        toast.success("Copied to clipboard!");
    };
    
    const publicFinderUrl = `${window.location.origin}${createPageUrl('PublicSmallGroupFinder')}`;
    const iframeCode = `<iframe src="${publicFinderUrl}" style="width: 100%; height: 800px; border: none;"></iframe>`;

    return (
        <div className="p-6 space-y-6 max-w-7xl mx-auto">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900">Small Groups</h1>
                    <p className="text-slate-600 mt-1">Manage your church's small groups and member sign-ups.</p>
                </div>
                <div className="flex gap-2">
                    <Button variant="outline" onClick={() => setIsShareOpen(true)} className="gap-2"><Share2 className="w-4 h-4"/> Share / Embed</Button>
                    <Button onClick={() => { setEditingGroup(null); setIsFormOpen(true); }} className="gap-2">
                        <Plus className="w-4 h-4" /> Create Group
                    </Button>
                </div>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {groups.map(group => (
                    <div key={group.id} className="p-4 border rounded-lg shadow-sm bg-white">
                        <h3 className="font-semibold">{group.name}</h3>
                        <p className="text-sm text-slate-500">{group.category} - {group.leader_name}</p>
                        <div className="flex justify-between items-center mt-4">
                            <Button variant="link" onClick={() => handleViewSignups(group)}>
                                {signups.filter(s => s.small_group_id === group.id).length} Sign-ups
                            </Button>
                            <div>
                                <Button variant="ghost" size="sm" onClick={() => handleEdit(group)}>Edit</Button>
                                <Button variant="ghost" size="sm" className="text-red-500" onClick={() => handleDelete(group.id)}>Delete</Button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
                <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden">
                    <DialogHeader>
                        <DialogTitle>{editingGroup ? 'Edit Group' : 'Create New Group'}</DialogTitle>
                        <DialogDescription>
                            {editingGroup ? 'Update the details for this small group.' : 'Create a new small group for your community.'}
                        </DialogDescription>
                    </DialogHeader>
                    <SmallGroupForm
                        group={editingGroup}
                        onSubmit={handleSave}
                        onCancel={() => setIsFormOpen(false)}
                        isSaving={isSaving}
                    />
                </DialogContent>
            </Dialog>
            
            {isSignupsOpen && selectedGroup && (
                <SmallGroupSignUpsList
                    group={selectedGroup}
                    signups={signups.filter(s => s.small_group_id === selectedGroup.id)}
                    onClose={() => setIsSignupsOpen(false)}
                />
            )}

            <Dialog open={isShareOpen} onOpenChange={setIsShareOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Share Small Group Finder</DialogTitle>
                        <DialogDescription>
                            Embed the small group finder on your website to help people find a community.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <h3 className="font-semibold flex items-center gap-2"><Code className="w-5 h-5"/>Embed Code</h3>
                        <p className="text-sm text-muted-foreground">Copy and paste this code to add the group finder to your website.</p>
                        <Textarea readOnly value={iframeCode} rows={4} />
                        <Button variant="outline" size="sm" onClick={() => copyToClipboard(iframeCode)}>
                            Copy Embed Code
                        </Button>
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    );
}
