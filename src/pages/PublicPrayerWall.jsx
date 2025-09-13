import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { PrayerRequest, Client } from '@/api/entities';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Heart, Loader2 } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { toast, Toaster } from 'sonner';

const PrayerCard = ({ request, onPray, isPraying }) => {
    return (
        <Card className="shadow-sm bg-white border-slate-200">
            <CardContent className="p-4">
                <p className="text-slate-800 mb-3">{request.request_text}</p>
                <div className="flex justify-between items-center">
                    <p className="text-xs text-slate-500">
                        From {request.is_anonymous ? 'Anonymous' : request.submitted_by_name} • {formatDistanceToNow(new Date(request.created_date), { addSuffix: true })}
                    </p>
                    <Button 
                        size="sm" 
                        variant="outline" 
                        onClick={() => onPray(request.id)}
                        disabled={isPraying}
                        className="gap-2 group hover:bg-red-50 hover:border-red-200"
                    >
                        <Heart className={`w-4 h-4 text-red-500 transition-transform group-hover:scale-110 ${isPraying ? 'fill-current' : 'fill-transparent'}`} />
                        <span className="text-red-600">{request.prayer_count || 0}</span>
                    </Button>
                </div>
            </CardContent>
        </Card>
    );
};

export default function PublicPrayerWallPage() {
    const [searchParams] = useSearchParams();
    const [requests, setRequests] = useState([]);
    const [client, setClient] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isPrayingId, setIsPrayingId] = useState(null);

    const isWidgetView = searchParams.get('view') === 'widget';
    const clientId = searchParams.get('client_id');

    const loadRequests = useCallback(async () => {
        if (!clientId) return;
        setIsLoading(true);
        try {
            const [clientData, requestsData] = await Promise.all([
                Client.get(clientId),
                PrayerRequest.filter({ status: 'approved', allow_on_wall: true, client_id: clientId }, '-created_date')
            ]);
            setClient(clientData);
            setRequests(requestsData);
        } catch (error) {
            console.error("Failed to load data for prayer wall:", error);
        } finally {
            setIsLoading(false);
        }
    }, [clientId]);

    useEffect(() => {
        loadRequests();
    }, [loadRequests]);

    const handlePray = async (id) => {
        setIsPrayingId(id);
        try {
            const request = requests.find(r => r.id === id);
            const newCount = (request.prayer_count || 0) + 1;
            await PrayerRequest.update(id, { prayer_count: newCount });
            // Optimistically update UI
            setRequests(prev => prev.map(r => r.id === id ? { ...r, prayer_count: newCount } : r));
            toast.success("Thank you for praying!");
        } catch (error) {
            console.error("Failed to update prayer count:", error);
            toast.error("Could not record your prayer. Please try again.");
        } finally {
            setIsPrayingId(null);
        }
    };

    const config = client?.prayer_wall_config || {};

    const mainContent = (
        <div className="space-y-4">
            {isLoading ? (
                <div className="flex justify-center items-center h-64">
                    <Loader2 className="w-8 h-8 text-slate-400 animate-spin" />
                </div>
            ) : requests.length > 0 ? (
                requests.map(req => (
                    <PrayerCard key={req.id} request={req} onPray={handlePray} isPraying={isPrayingId === req.id} />
                ))
            ) : (
                <p className="text-center text-slate-500 py-8">No prayer requests to display at this time.</p>
            )}
        </div>
    );

    if (isWidgetView) {
        return (
            <div className="p-4 bg-transparent">
                <Toaster richColors />
                {mainContent}
            </div>
        );
    }

    return (
        <div style={{ backgroundColor: config.background_color || '#F9FAFB' }} className="min-h-screen p-4 sm:p-6 md:p-8">
            <Toaster richColors />
            <div className="max-w-2xl mx-auto">
                <div className="text-center mb-8">
                    {client?.branding?.logo_url && <img src={client.branding.logo_url} alt="Logo" className="h-16 mx-auto mb-4" />}
                    <h1 className="text-3xl font-bold" style={{ color: config.primary_color || '#1F2937' }}>{config.title || 'Community Prayer Wall'}</h1>
                    <p className="text-slate-600 mt-2">{config.description || 'Submit a prayer request and pray for others in our community.'}</p>
                </div>
                {mainContent}
            </div>
        </div>
    );
}