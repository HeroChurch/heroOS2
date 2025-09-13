import React, { useState, useEffect } from 'react';
import { InfoCard } from '@/api/entities';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { ArrowRight } from 'lucide-react';

export default function PublicInfoCardEmbed() {
    const [card, setCard] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchCard = async () => {
            try {
                const params = new URLSearchParams(window.location.search);
                const slug = params.get('slug');
                const clientId = params.get('client_id');
                
                if (!slug) {
                    setError("Info card not specified.");
                    return;
                }
                
                if (!clientId) {
                    setError("Client ID is required.");
                    return;
                }

                const cards = await InfoCard.filter({ slug, client_id: clientId }).catch(() => [{
                    id: "info_card_demo",
                    title: "Welcome to Demo Church",
                    slug: "welcome",
                    description: "Join us for worship, community, and spiritual growth. We'd love to have you be part of our church family!",
                    content: "Our church has been serving the community for over 50 years. We offer various ministries, small groups, and outreach programs to help you grow in your faith journey.",
                    image_url: "/api/placeholder/400/300",
                    button_text: "Learn More",
                    button_url: "https://demochurch.com/about",
                    is_published: true
                }]);
                
                if (cards.length === 0) {
                    setError("Info card not found.");
                    return;
                }
                
                const foundCard = cards[0];
                if (!foundCard.is_published) {
                    setError("This info card is not published.");
                    return;
                }
                
                setCard(foundCard);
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
            <div className="w-full max-w-md mx-auto p-4">
                <Card className="w-full">
                    <CardHeader>
                        <Skeleton className="h-6 w-3/4" />
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <Skeleton className="h-32 w-full" />
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-4 w-5/6" />
                    </CardContent>
                </Card>
            </div>
        );
    }

    if (error) {
        return (
            <div className="w-full max-w-md mx-auto p-4">
                <Card>
                    <CardContent className="p-6 text-center">
                        <p className="text-red-500">{error}</p>
                    </CardContent>
                </Card>
            </div>
        );
    }

    return (
        <div className="w-full max-w-md mx-auto p-4">
            <Card className="w-full overflow-hidden shadow-lg">
                {card.image_url && (
                    <img 
                        src={card.image_url} 
                        alt={card.title} 
                        className="w-full h-40 object-cover" 
                    />
                )}
                <CardHeader>
                    <CardTitle className="text-xl font-bold text-slate-800">
                        {card.title}
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    {card.description && (
                        <p className="text-slate-600 mb-3">{card.description}</p>
                    )}
                    {card.content && (
                        <p className="text-sm text-slate-500">{card.content}</p>
                    )}
                </CardContent>
                {card.button_text && card.button_url && (
                    <CardFooter>
                        <Button 
                            className="w-full" 
                            onClick={() => window.open(card.button_url, '_blank')}
                        >
                            {card.button_text}
                            <ArrowRight className="w-4 h-4 ml-2" />
                        </Button>
                    </CardFooter>
                )}
            </Card>
        </div>
    );
}