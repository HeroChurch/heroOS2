
import React, { useState, useEffect, useCallback } from 'react';
import { Visit } from '@/api/entities';
import { User } from '@/api/entities';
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
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { MoreHorizontal, Search, Loader2, UserPlus, Eye } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { toast } from 'sonner';
import VisitorProfileDialog from '../components/database/VisitorProfileDialog';

const statusColors = {
  confirmed: 'bg-blue-100 text-blue-800',
  completed: 'bg-green-100 text-green-800',
  cancelled: 'bg-red-100 text-red-800',
  follow_up_completed: 'bg-purple-100 text-purple-800',
};

export default function VisitorDatabasePage() {
    const [visitors, setVisitors] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedVisitor, setSelectedVisitor] = useState(null);
    const [isProfileOpen, setIsProfileOpen] = useState(false);

    const loadVisitors = useCallback(async () => {
        setIsLoading(true);
        try {
            const user = await User.me();
            if (user && user.client_id) {
                const visitorData = await Visit.filter({ client_id: user.client_id }, '-created_date');
                setVisitors(visitorData);
            } else {
                toast.error("User client ID not found. Cannot load visitors.");
            }
        } catch (error) {
            toast.error("Failed to load visitors.");
            console.error("Error loading visitors:", error);
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        loadVisitors();
    }, [loadVisitors]);

    const handleViewProfile = (visitor) => {
        setSelectedVisitor(visitor);
        setIsProfileOpen(true);
    };

    const filteredVisitors = visitors.filter(v => 
        v.visitor_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        v.visitor_email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (v.visitor_phone && v.visitor_phone.includes(searchTerm))
    );

    if (isLoading) {
        return <div className="flex h-full items-center justify-center"><Loader2 className="h-8 w-8 animate-spin" /></div>;
    }

    return (
        <div className="p-6 space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold">Visitor Database</h1>
                    <p className="text-slate-500 mt-1">Search and manage all visitor records.</p>
                </div>
            </div>

            <Card>
                <CardHeader>
                    <div className="flex items-center gap-2">
                         <Search className="w-4 h-4 text-slate-500" />
                        <Input 
                            placeholder="Search by name, email, or phone..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full md:w-1/3"
                        />
                    </div>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Name</TableHead>
                                <TableHead>Contact</TableHead>
                                <TableHead>First Visit Date</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead>Source</TableHead>
                                <TableHead><span className="sr-only">Actions</span></TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {filteredVisitors.map(visitor => (
                                <TableRow key={visitor.id}>
                                    <TableCell className="font-medium">{visitor.visitor_name}</TableCell>
                                    <TableCell>
                                        <div>{visitor.visitor_email}</div>
                                        <div className="text-xs text-slate-500">{visitor.visitor_phone}</div>
                                    </TableCell>
                                    <TableCell>{format(parseISO(visitor.visit_date), 'MMM d, yyyy')}</TableCell>
                                    <TableCell>
                                        <Badge className={`${statusColors[visitor.status] || 'bg-gray-100 text-gray-800'}`}>
                                            {visitor.status.replace(/_/g, ' ')}
                                        </Badge>
                                    </TableCell>
                                    <TableCell className="capitalize">{visitor.source}</TableCell>
                                    <TableCell>
                                        <Button variant="outline" size="sm" onClick={() => handleViewProfile(visitor)}>
                                            <Eye className="w-4 h-4 mr-2" />
                                            View Profile
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
            
            {filteredVisitors.length === 0 && !isLoading && (
                 <div className="text-center py-20 bg-slate-50 rounded-lg">
                    <h2 className="text-xl font-semibold">No Visitors Found</h2>
                    <p className="text-slate-500 mt-2">Your visitor records will appear here.</p>
                </div>
            )}

            {selectedVisitor && (
                <VisitorProfileDialog 
                    isOpen={isProfileOpen} 
                    onOpenChange={setIsProfileOpen} 
                    visitor={selectedVisitor}
                    onUpdate={loadVisitors}
                />
            )}
        </div>
    );
}
