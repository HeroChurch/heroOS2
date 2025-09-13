
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Visit, Client, User } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Plus, Loader2, Upload, Download, Search, QrCode } from 'lucide-react';
import { toast } from 'sonner';
import { format, parseISO, startOfWeek, endOfWeek, isWithinInterval } from 'date-fns';
import { debounce } from 'lodash';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { createPageUrl } from '@/utils';

import VisitForm from '../components/visits/VisitForm';
import VisitorImporter from '../components/visits/VisitorImporter';
import VisitCard from '../components/visits/VisitCard';

export default function VisitsPage() {
    const [visits, setVisits] = useState([]);
    const [client, setClient] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editingVisit, setEditingVisit] = useState(null);
    const [showImporter, setShowImporter] = useState(false);
    const [showScannerInfo, setShowScannerInfo] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');

    const loadVisits = useCallback(async (term = '') => {
        if (!client) return;
        setIsLoading(true);
        try {
            const filter = { client_id: client.id };
            // This is a simplified search. A real implementation might need a backend search endpoint.
            // For now, we filter what we can on the client or rely on basic filtering.
            // This part is complex to implement fully without backend text search.
            const fetchedVisits = await Visit.filter(filter, "-visit_date");
            let filtered = fetchedVisits;
            if (term) {
                filtered = fetchedVisits.filter(v => 
                    v.visitor_name.toLowerCase().includes(term.toLowerCase()) ||
                    (v.visitor_email && v.visitor_email.toLowerCase().includes(term.toLowerCase()))
                );
            }
            setVisits(filtered);
        } catch (error) {
            toast.error('Failed to load visits.');
        } finally {
            setIsLoading(false);
        }
    }, [client]);

    const debouncedSearch = useMemo(
        () => debounce((term) => {
            loadVisits(term);
        }, 300),
        [loadVisits]
    );

    useEffect(() => {
        const init = async () => {
            try {
                const user = await User.me();
                if (user.client_id) {
                    const clientData = await Client.get(user.client_id);
                    setClient(clientData);
                }
            } catch (error) {
                toast.error("Failed to load client information.");
            }
        };
        init();
    }, []);

    useEffect(() => {
        if (client) {
            loadVisits();
        }
    }, [client, loadVisits]);

    useEffect(() => {
        debouncedSearch(searchTerm);
        return () => {
            debouncedSearch.cancel();
        };
    }, [searchTerm, debouncedSearch]);

    const handleFormSave = useCallback(() => {
        setShowForm(false);
        setEditingVisit(null);
        loadVisits();
    }, [loadVisits]);

    const handleEdit = (visit) => {
        setEditingVisit(visit);
        setShowForm(true);
    };

    const handleImporterClose = (imported) => {
        setShowImporter(false);
        if (imported) {
            loadVisits();
        }
    };
    
    const scannerUrl = client ? `${window.location.origin}${createPageUrl(`ConnectionCardScanner?client_id=${client.id}`)}` : '';
    const scannerQrUrl = scannerUrl ? `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(scannerUrl)}` : '';

    const todaysDate = new Date();
    const startOfThisWeek = startOfWeek(todaysDate, { weekStartsOn: 0 }); // Sunday
    const endOfThisWeek = endOfWeek(todaysDate, { weekStartsOn: 0 }); // Saturday

    const thisWeeksVisits = useMemo(() => 
        visits.filter(v => {
            try {
                const visitDate = parseISO(v.visit_date);
                return isWithinInterval(visitDate, { start: startOfThisWeek, end: endOfThisWeek });
            } catch (e) {
                console.error("Error parsing visit date for weekly visits:", v.visit_date, e);
                return false;
            }
        }), [visits, startOfThisWeek, endOfThisWeek]);

    return (
        <div className="p-6 max-w-7xl mx-auto">
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900">Visitor Directory</h1>
                    <p className="text-slate-600 mt-1">Manage and track all planned church visits.</p>
                </div>
                <div className="flex items-center gap-2">
                    <Button variant="outline" onClick={() => setShowScannerInfo(true)}>
                        <QrCode className="w-4 h-4 mr-2" /> Scan Card
                    </Button>
                    <Button variant="outline" onClick={() => setShowImporter(true)}>
                        <Upload className="w-4 h-4 mr-2" /> Import
                    </Button>
                    <Button onClick={() => setShowForm(true)}>
                        <Plus className="w-4 h-4 mr-2" /> Add Visitor
                    </Button>
                </div>
            </div>

            { thisWeeksVisits.length > 0 &&
                <Card className="mb-8">
                    <CardHeader>
                        <CardTitle>This Week's Visitors ({thisWeeksVisits.length})</CardTitle>
                        <CardDescription>A quick look at visitors scheduled for this week ({format(startOfThisWeek, 'MMM d')} - {format(endOfThisWeek, 'MMM d')}).</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
                            {thisWeeksVisits.map(visit => (
                                <div key={visit.id} className="p-3 border rounded-lg bg-slate-50 text-center">
                                    <p className="font-semibold text-sm truncate">{visit.visitor_name}</p>
                                    <p className="text-xs text-slate-500">{format(parseISO(visit.visit_date), 'EEE, MMM d')}</p>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            }
            
            <Dialog open={showForm} onOpenChange={setShowForm}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>{editingVisit ? 'Edit Visit' : 'Add New Visitor'}</DialogTitle>
                    </DialogHeader>
                    {client && <VisitForm visit={editingVisit} onSave={handleFormSave} client={client} />}
                </DialogContent>
            </Dialog>

            <Dialog open={showImporter} onOpenChange={setShowImporter}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Import Visitors</DialogTitle>
                        <DialogDescription>Upload a CSV file to bulk import visitor records.</DialogDescription>
                    </DialogHeader>
                    {client && <VisitorImporter client={client} onClose={handleImporterClose} />}
                </DialogContent>
            </Dialog>
            
            <Dialog open={showScannerInfo} onOpenChange={setShowScannerInfo}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Connection Card Scanner</DialogTitle>
                        <DialogDescription>
                            Use this QR code to open the mobile scanning tool. Volunteers can scan physical connection cards without needing to log in.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="py-4 text-center">
                        <img src={scannerQrUrl} alt="Connection Card Scanner QR Code" className="mx-auto rounded-lg border p-2" />
                        <p className="text-sm text-muted-foreground mt-4">
                            Open this on any mobile device to start scanning.
                        </p>
                    </div>
                </DialogContent>
            </Dialog>

            <div className="mb-6">
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                    <Input 
                        placeholder="Search visitors by name or email..." 
                        className="pl-10"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            {isLoading ? (
                <div className="flex justify-center items-center h-64">
                    <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
                </div>
            ) : visits.length > 0 ? (
                <div className="space-y-4">
                    {visits.map(visit => (
                        <VisitCard key={visit.id} visit={visit} onEdit={handleEdit} onDelete={loadVisits} />
                    ))}
                </div>
            ) : (
                <div className="text-center py-12 border rounded-lg bg-white">
                    <h3 className="text-lg font-medium text-slate-800">No Visits Found</h3>
                    <p className="text-slate-500 mt-2">Your visitor directory is empty. Add a visitor to get started.</p>
                </div>
            )}
        </div>
    );
}
