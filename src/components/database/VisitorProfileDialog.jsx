import React, { useState, useEffect } from 'react';
import { Visit } from '@/api/entities';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { format, parseISO } from 'date-fns';
import { toast } from 'sonner';
import { Calendar, Mail, Phone, Edit, Save, X, Tag } from 'lucide-react';

export default function VisitorProfileDialog({ isOpen, onOpenChange, visitor, onUpdate }) {
    const [isEditing, setIsEditing] = useState(false);
    const [formData, setFormData] = useState(visitor);

    useEffect(() => {
        setFormData(visitor);
    }, [visitor]);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSave = async () => {
        try {
            const { id, ...updateData } = formData;
            await Visit.update(id, updateData);
            toast.success("Visitor profile updated.");
            setIsEditing(false);
            onUpdate();
            onOpenChange(false);
        } catch (error) {
            toast.error("Failed to update profile.");
            console.error(error);
        }
    };

    if (!visitor) return null;

    return (
        <Dialog open={isOpen} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-lg">
                <DialogHeader>
                    <DialogTitle className="text-2xl">{visitor.visitor_name}</DialogTitle>
                    <DialogDescription>
                        Visitor since {format(parseISO(visitor.created_date), 'MMMM d, yyyy')}
                    </DialogDescription>
                </DialogHeader>

                <div className="py-4 space-y-4">
                    {isEditing ? (
                        <div className="space-y-4">
                            <div>
                                <Label htmlFor="visitor_name">Full Name</Label>
                                <Input id="visitor_name" name="visitor_name" value={formData.visitor_name} onChange={handleInputChange} />
                            </div>
                            <div>
                                <Label htmlFor="visitor_email">Email</Label>
                                <Input id="visitor_email" name="visitor_email" type="email" value={formData.visitor_email} onChange={handleInputChange} />
                            </div>
                            <div>
                                <Label htmlFor="visitor_phone">Phone</Label>
                                <Input id="visitor_phone" name="visitor_phone" value={formData.visitor_phone} onChange={handleInputChange} />
                            </div>
                            <div>
                                <Label htmlFor="notes">Notes</Label>
                                <Textarea id="notes" name="notes" value={formData.notes} onChange={handleInputChange} />
                            </div>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            <div className="flex items-center gap-3">
                                <Mail className="w-4 h-4 text-slate-500" />
                                <span>{visitor.visitor_email}</span>
                            </div>
                            <div className="flex items-center gap-3">
                                <Phone className="w-4 h-4 text-slate-500" />
                                <span>{visitor.visitor_phone || 'No phone number'}</span>
                            </div>
                             <div className="flex items-center gap-3">
                                <Calendar className="w-4 h-4 text-slate-500" />
                                <span>First Visit: {format(parseISO(visitor.visit_date), 'MMM d, yyyy')}</span>
                            </div>
                            <div className="flex flex-wrap gap-2 items-center">
                                <Tag className="w-4 h-4 text-slate-500" />
                                {visitor.tags && visitor.tags.length > 0 ? (
                                    visitor.tags.map(tag => <Badge key={tag} variant="secondary">{tag}</Badge>)
                                ) : (
                                    <span className="text-sm text-slate-500">No tags</span>
                                )}
                            </div>
                             <div>
                                <h4 className="font-semibold mb-2">Notes</h4>
                                <p className="text-sm text-slate-600 bg-slate-50 p-3 rounded-md whitespace-pre-wrap">{visitor.notes || 'No notes for this visitor.'}</p>
                            </div>
                        </div>
                    )}
                </div>

                <div className="flex justify-end gap-2">
                    {isEditing ? (
                        <>
                            <Button variant="outline" onClick={() => setIsEditing(false)}><X className="w-4 h-4 mr-2" /> Cancel</Button>
                            <Button onClick={handleSave}><Save className="w-4 h-4 mr-2" /> Save</Button>
                        </>
                    ) : (
                        <Button variant="outline" onClick={() => setIsEditing(true)}><Edit className="w-4 h-4 mr-2" /> Edit Profile</Button>
                    )}
                </div>
            </DialogContent>
        </Dialog>
    );
}