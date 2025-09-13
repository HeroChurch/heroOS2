import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Star, MessageSquare, ThumbsUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';

export default function ReputationSummary({ reviews = [] }) {
  const averageRating = reviews.length > 0
    ? (reviews.reduce((acc, r) => acc + (r.rating || 0), 0) / reviews.filter(r => r.rating).length).toFixed(1)
    : 'N/A';

  const positiveReviews = reviews.filter(r => r.rating && r.rating >= 4).length;

  return (
    <Card className="border-0 shadow-lg bg-card text-card-foreground">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-lg font-bold">Reputation</CardTitle>
        <Star className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="text-2xl font-bold">{averageRating} ★</div>
          <p className="text-xs text-muted-foreground">
            Based on {reviews.length} total reviews
          </p>
          <div className="flex justify-around text-center">
            <div>
                <p className="text-lg font-bold">{reviews.length}</p>
                <p className="text-xs text-muted-foreground">Total Reviews</p>
            </div>
             <div>
                <p className="text-lg font-bold">{positiveReviews}</p>
                <p className="text-xs text-muted-foreground">Positive</p>
            </div>
          </div>
          <Button asChild className="w-full mt-2">
            <Link to={createPageUrl('Reputation')}>Manage Reviews</Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}