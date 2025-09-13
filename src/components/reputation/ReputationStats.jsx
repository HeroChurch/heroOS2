import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Star, MessageSquare, ThumbsUp, ThumbsDown } from 'lucide-react';
import { Progress } from '@/components/ui/progress';

export default function ReputationStats({ reviews }) {
    if (!reviews) {
        return null;
    }

    const totalReviews = reviews.length;
    const reviewsWithRating = reviews.filter(r => r.rating);
    const averageRating = reviewsWithRating.length > 0
        ? (reviewsWithRating.reduce((acc, r) => acc + r.rating, 0) / reviewsWithRating.length).toFixed(1)
        : 'N/A';
        
    const positiveReviews = reviewsWithRating.filter(r => r.rating >= 4).length;
    const neutralReviews = reviewsWithRating.filter(r => r.rating === 3).length;
    const negativeReviews = reviewsWithRating.filter(r => r.rating < 3).length;

    const ratingDistribution = [5, 4, 3, 2, 1].map(star => ({
        star,
        count: reviewsWithRating.filter(r => r.rating === star).length,
    }));

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Average Rating</CardTitle>
                    <Star className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">{averageRating} ★</div>
                    <p className="text-xs text-muted-foreground">from {reviewsWithRating.length} rated reviews</p>
                </CardContent>
            </Card>
            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Total Reviews</CardTitle>
                    <MessageSquare className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">{totalReviews}</div>
                    <p className="text-xs text-muted-foreground">across all platforms</p>
                </CardContent>
            </Card>
            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Sentiment</CardTitle>
                    <ThumbsUp className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    <div className="flex gap-4">
                        <div className="text-center">
                            <p className="text-lg font-bold text-green-600">{positiveReviews}</p>
                            <p className="text-xs text-muted-foreground">Positive</p>
                        </div>
                        <div className="text-center">
                             <p className="text-lg font-bold text-yellow-600">{neutralReviews}</p>
                            <p className="text-xs text-muted-foreground">Neutral</p>
                        </div>
                        <div className="text-center">
                            <p className="text-lg font-bold text-red-600">{negativeReviews}</p>
                            <p className="text-xs text-muted-foreground">Negative</p>
                        </div>
                    </div>
                </CardContent>
            </Card>
            <Card>
                <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium">Rating Distribution</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="space-y-1">
                        {ratingDistribution.map(item => (
                            <div key={item.star} className="flex items-center gap-2 text-xs">
                                <span>{item.star}★</span>
                                <Progress value={(item.count / (reviewsWithRating.length || 1)) * 100} className="w-full" />
                                <span className="w-6 text-right">{item.count}</span>
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}