import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { MoreHorizontal, Edit, Trash2, Users, BookOpen, User, Baby, GraduationCap, Globe, Share2, Code } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import QRCodeGenerator from '../common/QRCodeGenerator';
import { BibleReadingPlan } from '@/api/entities';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';

const ageGroupIcons = {
    all: <Globe className="w-4 h-4 mr-2" />,
    kids: <Baby className="w-4 h-4 mr-2" />,
    teens: <GraduationCap className="w-4 h-4 mr-2" />,
    adults: <User className="w-4 h-4 mr-2" />,
};


export default function ReadingPlanCard({ plan, onEdit, onDelete }) {
    const publicUrl = `${window.location.origin}${createPageUrl(`PublicBibleReadingPlan?id=${plan.id}`)}`;
    const [isShareOpen, setIsShareOpen] = useState(false);
    const iframeCode = `<iframe src="${window.location.origin}${createPageUrl(`PublicBibleReadingPlan?id=${plan.id}&view=widget`)}" style="width: 100%; height: 600px; border: none;"></iframe>`;

    const copyToClipboard = (text) => {
        navigator.clipboard.writeText(text);
        toast.success("Copied to clipboard!");
    };
    
    return (
        <Card>
            <CardHeader>
                <div className="flex justify-between items-start">
                    <CardTitle>{plan.name}</CardTitle>
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon"><MoreHorizontal className="w-4 h-4" /></Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => onEdit(plan)}><Edit className="w-4 h-4 mr-2" />Edit</DropdownMenuItem>
                            <DropdownMenuItem onClick={() => setIsShareOpen(true)}><Share2 className="w-4 h-4 mr-2" />Share / Embed</DropdownMenuItem>
                            <DropdownMenuItem onClick={() => onDelete(plan.id)} className="text-red-500"><Trash2 className="w-4 h-4 mr-2" />Delete</DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
                <CardDescription>{plan.description}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
                <div className="flex items-center text-sm text-muted-foreground">
                    <BookOpen className="w-4 h-4 mr-2" />
                    <span>{plan.duration_days} days</span>
                </div>
                <div className="flex items-center text-sm text-muted-foreground">
                    <Users className="w-4 h-4 mr-2" />
                    <span>{plan.enrollment_count || 0} enrolled</span>
                </div>
                <div className="flex items-center text-sm text-muted-foreground">
                    {ageGroupIcons[plan.target_age_group || 'all']}
                    <span className="capitalize">{plan.target_age_group || 'all'}</span>
                </div>
            </CardContent>
            <CardFooter>
                 <Link to={createPageUrl(`PublicBibleReadingPlan?id=${plan.id}`)} target="_blank" className="w-full">
                    <Button variant="outline" className="w-full">View Public Page</Button>
                </Link>
            </CardFooter>
            
            <Dialog open={isShareOpen} onOpenChange={setIsShareOpen}>
                <DialogContent className="max-w-2xl">
                    <DialogHeader>
                        <DialogTitle>Share & Embed Reading Plan</DialogTitle>
                        <DialogDescription>Share this plan with a link, QR code, or embed it on your website.</DialogDescription>
                    </DialogHeader>
                    <div className="grid md:grid-cols-2 gap-6">
                        <div>
                            <QRCodeGenerator 
                                url={publicUrl}
                                initialSettings={plan.qr_code_settings}
                                pageId={plan.id}
                                onSaveSettings={async (settings) => await BibleReadingPlan.update(plan.id, { qr_code_settings: settings })}
                                logoUrl={plan.theme_settings?.logo_url}
                            />
                        </div>
                        <div className="space-y-4">
                            <h3 className="font-semibold flex items-center gap-2"><Code className="w-5 h-5"/>Embed on Your Website</h3>
                            <p className="text-sm text-muted-foreground">Copy and paste this code into your website's HTML where you want the widget to appear.</p>
                            <Textarea readOnly value={iframeCode} rows={5} />
                            <Button variant="outline" size="sm" onClick={() => copyToClipboard(iframeCode)}>Copy Embed Code</Button>
                        </div>
                    </div>
                </DialogContent>
            </Dialog>
        </Card>
    );
}