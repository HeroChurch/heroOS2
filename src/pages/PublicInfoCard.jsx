import React, { useState, useEffect } from 'react';
import { InfoCard } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { ArrowRight } from 'lucide-react';

export default function PublicInfoCard() {
    const [card, setCard] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchCard = async () => {
            try {
                const params = new URLSearchParams(window.location.search);
                const slug = params.get('slug');
                if (!slug) {
                    setError("Info card not specified.");
                    return;
                }

                const cards = await InfoCard.filter({ slug });
                if (cards.length === 0) {
                    setError("Info card not found.");
                    return;
                }
                setCard(cards[0]);
            } catch (err) {
                setError("Failed to load info card.");
            } finally {
                setIsLoading(false);
            }
        };
        fetchCard();
    }, []);

    if (isLoading) {
        return (
            <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
                <Card className="w-full max-w-2xl mx-auto">
                    <CardHeader>
                        <Skeleton className="h-8 w-3/4" />
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <Skeleton className="h-40 w-full" />
                        <Skeleton className="h-6 w-full" />
                        <Skeleton className="h-6 w-5/6" />
                    </CardContent>
                </Card>
            </div>
        );
    }

    if (error) {
        return <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4"><p className="text-red-500">{error}</p></div>;
    }

    return (
        <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
            <Card className="w-full max-w-2xl mx-auto overflow-hidden shadow-2xl">
                {card.image_url && <img src={card.image_url} alt={card.title} className="w-full h-48 object-cover" />}
                <CardHeader>
                    <CardTitle className="text-3xl font-bold text-slate-800">{card.title}</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="prose max-w-none" dangerouslySetInnerHTML={{ __html: card.content }} />
                </CardContent>
                {card.button_text && card.button_url && (
                    <CardFooter>
                        <Button asChild className="w-full">
                            <a href={card.button_url} target="_blank" rel="noopener noreferrer">
                                {card.button_text} <ArrowRight className="w-4 h-4 ml-2" />
                            </a>
                        </Button>
                    </CardFooter>
                )}
            </Card>
        </div>
    );
}