import React, { useState } from 'react';
import { ServiceTeamRole } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogClose,
} from '@/components/ui/dialog';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Edit, Trash2 } from 'lucide-react';
import { toast } from 'sonner';

export default function RoleManager({ roles, onUpdate }) {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingRole, setEditingRole] = useState(null);
  const [formData, setFormData] = useState({ name: '', category: 'worship', description: '' });

  const handleEdit = (role) => {
    setEditingRole(role);
    setFormData({ name: role.name, category: role.category, description: role.description || '' });
    setIsFormOpen(true);
  };

  const handleNew = () => {
    setEditingRole(null);
    setFormData({ name: '', category: 'worship', description: '' });
    setIsFormOpen(true);
  };
  
  const handleDelete = async (roleId) => {
      if (window.confirm("Are you sure you want to delete this role? This cannot be undone.")) {
        try {
            await ServiceTeamRole.delete(roleId);
            toast.success("Role deleted.");
            onUpdate();
        } catch (error) {
            toast.error("Failed to delete role.");
        }
      }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
        if (editingRole) {
            await ServiceTeamRole.update(editingRole.id, formData);
            toast.success("Role updated successfully.");
        } else {
            await ServiceTeamRole.create(formData);
            toast.success("Role created successfully.");
        }
        setIsFormOpen(false);
        onUpdate();
    } catch (error) {
        toast.error("Failed to save role.");
    }
  };

  return (
    <>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-semibold">Service Roles</h2>
        <Button onClick={handleNew}>Add New Role</Button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {roles.map(role => (
          <Card key={role.id}>
            <CardHeader>
              <CardTitle>{role.name}</CardTitle>
              <CardDescription>{role.category}</CardDescription>
            </CardHeader>
            <CardContent className="flex justify-end gap-2">
                <Button variant="ghost" size="icon" onClick={() => handleEdit(role)}><Edit className="w-4 h-4"/></Button>
                <Button variant="ghost" size="icon" className="text-red-500" onClick={() => handleDelete(role.id)}><Trash2 className="w-4 h-4"/></Button>
            </CardContent>
          </Card>
        ))}
      </div>

      <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingRole ? 'Edit Role' : 'Create New Role'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="name">Role Name</Label>
              <Input id="name" value={formData.name} onChange={(e) => setFormData(p => ({...p, name: e.target.value}))} required />
            </div>
             <div className="space-y-2">
                <Label htmlFor="category">Category</Label>
                <select id="category" value={formData.category} onChange={(e) => setFormData(p => ({...p, category: e.target.value}))} className="w-full p-2 border rounded-md">
                    <option value="worship">Worship</option>
                    <option value="technical">Technical</option>
                    <option value="hospitality">Hospitality</option>
                    <option value="leadership">Leadership</option>
                    <option value="special">Special</option>
                </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea id="description" value={formData.description} onChange={(e) => setFormData(p => ({...p, description: e.target.value}))} />
            </div>
            <DialogFooter>
              <DialogClose asChild><Button type="button" variant="outline">Cancel</Button></DialogClose>
              <Button type="submit">Save Role</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}