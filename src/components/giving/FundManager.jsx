import React, { useState } from 'react';
import { Card, CardHeader, CardContent, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { PlusCircle, Edit, Trash2, Save, X, Loader2 } from 'lucide-react';
import { Fund } from '@/api/entities';
import { toast } from 'sonner';

export default function FundManager({ funds, client, onUpdate }) {
    const [isAdding, setIsAdding] = useState(false);
    const [editingFund, setEditingFund] = useState(null);
    const [newFund, setNewFund] = useState({ name: '', description: '', is_active: true, is_default: false });
    const [isSaving, setIsSaving] = useState(false);

    const handleSave = async (fundToSave) => {
        setIsSaving(true);
        try {
            if (fundToSave.id) {
                await Fund.update(fundToSave.id, fundToSave);
                toast.success('Fund updated successfully.');
            } else {
                await Fund.create({ ...fundToSave, client_id: client.id });
                toast.success('Fund created successfully.');
            }
            onUpdate();
            setEditingFund(null);
            setIsAdding(false);
            setNewFund({ name: '', description: '', is_active: true, is_default: false });
        } catch (error) {
            toast.error('Failed to save fund.');
        } finally {
            setIsSaving(false);
        }
    };

    const handleDelete = async (fundId) => {
        try {
            await Fund.delete(fundId);
            toast.success('Fund deleted.');
            onUpdate();
        } catch (error) {
            toast.error('Failed to delete fund.');
        }
    };

    const renderEditForm = (fund, setFund) => (
        <div className="p-4 bg-slate-50 rounded-lg space-y-3">
            <div className="space-y-1">
                <Label htmlFor="fund-name">Fund Name</Label>
                <Input id="fund-name" value={fund.name} onChange={(e) => setFund({ ...fund, name: e.target.value })} />
            </div>
            <div className="space-y-1">
                <Label htmlFor="fund-desc">Description</Label>
                <Input id="fund-desc" value={fund.description} onChange={(e) => setFund({ ...fund, description: e.target.value })} />
            </div>
            <div className="flex items-center justify-between">
                <Label>Is Active</Label>
                <Switch checked={fund.is_active} onCheckedChange={(val) => setFund({ ...fund, is_active: val })} />
            </div>
            <div className="flex items-center justify-between">
                <Label>Is Default Fund</Label>
                <Switch checked={fund.is_default} onCheckedChange={(val) => setFund({ ...fund, is_default: val })} />
            </div>
            <div className="flex justify-end gap-2">
                <Button variant="ghost" onClick={() => { setEditingFund(null); setIsAdding(false); }}>Cancel</Button>
                <Button onClick={() => handleSave(fund)} disabled={isSaving}>
                    {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Save
                </Button>
            </div>
        </div>
    );

    return (
        <Card>
            <CardHeader>
                <CardTitle>Manage Funds</CardTitle>
                <CardDescription>Create and manage donation funds for your organization.</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="space-y-2">
                    {funds.map(fund => (
                        editingFund?.id === fund.id ? renderEditForm(editingFund, setEditingFund) : (
                            <div key={fund.id} className="flex items-center justify-between p-2 rounded-md hover:bg-slate-50">
                                <div>
                                    <p className="font-medium">{fund.name} {fund.is_default && <span className="text-xs text-blue-500">(Default)</span>}</p>
                                    <p className="text-sm text-slate-500">{fund.description}</p>
                                </div>
                                <div className="flex items-center gap-2">
                                     <span className={`text-xs font-semibold ${fund.is_active ? 'text-green-600' : 'text-slate-400'}`}>
                                        {fund.is_active ? 'Active' : 'Inactive'}
                                    </span>
                                    <Button variant="ghost" size="icon" onClick={() => setEditingFund(fund)}><Edit className="w-4 h-4" /></Button>
                                    <Button variant="ghost" size="icon" onClick={() => handleDelete(fund.id)}><Trash2 className="w-4 h-4 text-red-500" /></Button>
                                </div>
                            </div>
                        )
                    ))}
                    {isAdding && renderEditForm(newFund, setNewFund)}
                </div>
            </CardContent>
            <CardFooter>
                {!isAdding && (
                    <Button variant="outline" className="w-full" onClick={() => setIsAdding(true)}>
                        <PlusCircle className="mr-2 h-4 w-4" /> Add New Fund
                    </Button>
                )}
            </CardFooter>
        </Card>
    );
}