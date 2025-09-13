import React, { useState, useEffect, useCallback } from 'react';
import { SocialMediaInteraction, Client, User } from '@/api/entities';
import { toast } from 'sonner';
import { Loader2, Star, ThumbsUp } from 'lucide-react';
import ReputationStats from '../components/reputation/ReputationStats';
import ReviewCard from '../components/reputation/ReviewCard';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from '@/components/ui/button';

export default function ReputationPage() {
    const [reviews, setReviews] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [client, setClient] = useState(null);
    const [sortOrder, setSortOrder] = useState('newest');
    const [ratingFilter, setRatingFilter] = useState('all');

    const loadData = useCallback(async () => {
        setIsLoading(true);
        try {
            const user = await User.me();
            if (user && user.client_id) {
                const clientData = await Client.get(user.client_id);
                setClient(clientData);
                const reviewData = await SocialMediaInteraction.filter({ 
                    client_id: clientData.id,
                    type: 'review' 
                });
                setReviews(reviewData);
            }
        } catch (error) {
            toast.error("Failed to load reviews.");
            console.error(error);
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        loadData();
    }, [loadData]);
    
    const sortedAndFilteredReviews = React.useMemo(() => {
        let processed = [...reviews];

        if (ratingFilter !== 'all') {
            processed = processed.filter(r => r.rating && r.rating === parseInt(ratingFilter));
        }

        processed.sort((a, b) => {
            const dateA = new Date(a.timestamp);
            const dateB = new Date(b.timestamp);
            if (sortOrder === 'newest') return dateB - dateA;
            if (sortOrder === 'oldest') return dateA - dateB;
            if (sortOrder === 'highest') return (b.rating || 0) - (a.rating || 0);
            if (sortOrder === 'lowest') return (a.rating || 0) - (b.rating || 0);
            return 0;
        });

        return processed;
    }, [reviews, sortOrder, ratingFilter]);


    if (isLoading) {
        return (
            <div className="flex h-full items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-slate-500" />
            </div>
        );
    }
    
    return (
        <div className="p-6 space-y-8 max-w-7xl mx-auto">
            <div>
                <h1 className="text-3xl font-bold">Reputation Management</h1>
                <p className="text-slate-500 mt-1">Monitor and respond to online reviews for {client?.name}.</p>
            </div>
            
            <ReputationStats reviews={reviews} />
            
            <div className="flex justify-between items-center">
                <h2 className="text-xl font-bold">Reviews Feed</h2>
                <div className="flex gap-2">
                    <Select value={ratingFilter} onValueChange={setRatingFilter}>
                        <SelectTrigger className="w-[120px]">
                            <SelectValue placeholder="Rating" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">All ratings</SelectItem>
                            <SelectItem value="5">5 stars</SelectItem>
                            <SelectItem value="4">4 stars</SelectItem>
                            <SelectItem value="3">3 stars</SelectItem>
                            <SelectItem value="2">2 stars</SelectItem>
                            <SelectItem value="1">1 star</SelectItem>
                        </SelectContent>
                    </Select>
                     <Select value={sortOrder} onValueChange={setSortOrder}>
                        <SelectTrigger className="w-[120px]">
                            <SelectValue placeholder="Sort by" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="newest">Newest</SelectItem>
                            <SelectItem value="oldest">Oldest</SelectItem>
                            <SelectItem value="highest">Highest</SelectItem>
                            <SelectItem value="lowest">Lowest</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
            </div>

            <div className="space-y-6">
                {sortedAndFilteredReviews.length > 0 ? (
                    sortedAndFilteredReviews.map(review => (
                        <ReviewCard key={review.id} review={review} />
                    ))
                ) : (
                    <div className="text-center py-16 bg-slate-50 rounded-lg">
                        <p className="text-slate-500">No reviews match the current filters.</p>
                    </div>
                )}
            </div>
        </div>
    );
}